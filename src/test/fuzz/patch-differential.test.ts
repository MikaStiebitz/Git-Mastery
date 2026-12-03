import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { RealGit, SimGit, rng } from "./differential";
import { OPEN_PATCH_MARKER, type PatchAnswer } from "~/models/git/patch";

/**
 * Patch mode against the real `git` binary: random files, random edits and random keystrokes are
 * fed to `git add -p` (and `git reset -p` / `git restore -p`) in both, and both must print the same
 * session and leave the same index and working tree behind. Git reads the answers from stdin, just
 * as it would from a terminal.
 */
const gitVersion = (() => {
    try {
        const match = /(\d+)\.(\d+)/.exec(execFileSync("git", ["--version"], { encoding: "utf8" }));
        return match ? { major: Number(match[1]), minor: Number(match[2]) } : null;
    } catch {
        return null;
    }
})();
// Patch-mode prompts and output are compared against the exact version the simulator follows.
const sameGit = gitVersion?.major === 2 && gitVersion.minor === 43;

const SEEDS = Number(process.env.PATCH_SEEDS ?? 150);

const VOCABULARY = [
    "alpha",
    "beta",
    "gamma",
    "delta",
    "  indented();",
    "{",
    "}",
    "function go() {",
    "  return 1;",
    "// comment",
    "$dollar",
    "_under",
    "",
    "    deeper",
    "export const x = 1;",
];
const PATHS = ["a.txt", "b.js", "src/c.txt"];

type Mode = "add" | "reset" | "restore";

type Scenario = {
    mode: Mode;
    initial: Record<string, string>;
    /** Content staged with `git add -A` before the session (reset mode stages everything). */
    staged: Record<string, string | null>;
    worktree: Record<string, string | null>;
    answers: PatchAnswer[];
    pathspec: string[];
    /** Extra options: `HEAD` for reset, `--source=HEAD` or `--staged` for restore. */
    options: string[];
};

function scenario(seed: number, modes: readonly Mode[]): Scenario {
    const next = rng(seed);
    const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)]!;
    const makeLines = (count: number) => Array.from({ length: count }, () => pick(VOCABULARY));
    const join = (lines: string[], eol: boolean) => (lines.length === 0 ? "" : lines.join("\n") + (eol ? "\n" : ""));

    const edit = (content: string): string | null => {
        const roll = next();
        if (roll < 0.12) return null; // delete the file
        if (roll < 0.2) return content; // leave it alone
        let eol = content === "" || content.endsWith("\n");
        const lines = content === "" ? [] : (eol ? content.slice(0, -1) : content).split("\n");
        const edits = 1 + Math.floor(next() * 5);
        for (let i = 0; i < edits; i++) {
            const at = Math.floor(next() * (lines.length + 1));
            const kind = next();
            if (kind < 0.35 && lines.length > 0) lines[Math.min(at, lines.length - 1)] = pick(VOCABULARY) + "!";
            else if (kind < 0.65) lines.splice(at, 0, ...makeLines(1 + Math.floor(next() * 3)));
            else if (kind < 0.9 && lines.length > 0) lines.splice(Math.min(at, lines.length - 1), 1);
            else eol = !eol;
        }
        return join(lines, eol);
    };

    const initial: Record<string, string> = {};
    for (const path of PATHS) {
        if (next() < 0.8) initial[path] = join(makeLines(Math.floor(next() * 22)), next() < 0.85);
    }
    if (Object.keys(initial).length === 0) initial["a.txt"] = "alpha\n";

    const mode = pick(modes);
    const staged: Record<string, string | null> = {};
    const worktree: Record<string, string | null> = {};
    for (const path of PATHS) {
        const base = initial[path];
        if (base === undefined) {
            // A brand-new file: untracked for add/restore, an addition to unstage for reset.
            if (next() < 0.35) {
                const content = join(makeLines(Math.floor(next() * 6)), true);
                if (mode === "reset") staged[path] = content;
                else worktree[path] = content;
            }
            continue;
        }
        if (mode === "reset" || next() < 0.3) staged[path] = edit(base);
        const indexed = path in staged ? staged[path] : base;
        if (indexed !== null && indexed !== undefined)
            worktree[path] = mode === "reset" && next() < 0.6 ? indexed : edit(indexed);
    }

    const answers = Array.from({ length: 60 }, () => pick(["y", "y", "n", "n", "s", "s", "s", "a", "d", "q"] as const));
    const pathspec = next() < 0.2 ? [pick(PATHS)] : [];
    const options =
        mode === "reset"
            ? pick([[], [], ["HEAD"]])
            : mode === "restore"
              ? pick([[], [], ["--source=HEAD"], ["--staged"]])
              : [];
    return { mode, initial, staged, worktree, answers, pathspec, options };
}

function commandFor(s: Scenario): string[] {
    const base = s.mode === "add" ? ["add", "-p"] : s.mode === "reset" ? ["reset", "-p"] : ["restore", "-p"];
    return [...base, ...s.options, ...(s.pathspec.length > 0 ? ["--", ...s.pathspec] : [])];
}

/** Put the answers the way a terminal echoes them: after each prompt, then a newline. */
function withEchoedAnswers(output: string, answers: readonly string[]): string {
    let k = 0;
    return output.replace(/\(\d+\/\d+\) [A-Z][^\n[]*\[[^\]\n]*\]\? /g, prompt => `${prompt}${answers[k++] ?? ""}\n`);
}

type Outcome = { output: string; index: Record<string, string>; worktree: Record<string, string>; diff: string };

/** The plain diff the session walks through, to tell an alignment difference from a patch-mode one. */
function diffArgs(s: Scenario): string[] {
    const against =
        s.mode === "reset" || s.options.includes("--staged")
            ? ["--cached"]
            : s.options.includes("--source=HEAD")
              ? ["HEAD"]
              : [];
    return ["diff", ...against, ...(s.pathspec.length > 0 ? ["--", ...s.pathspec] : [])];
}

function runReal(s: Scenario): Outcome {
    const real = new RealGit();
    try {
        for (const [path, content] of Object.entries(s.initial)) real.write(path, content);
        real.git(["add", "-A"]);
        real.git(["commit", "-q", "-m", "initial"]);
        for (const [path, content] of Object.entries(s.staged)) {
            if (content === null) real.delete(path);
            else real.write(path, content);
        }
        real.git(["add", "-A"]);
        for (const path of Object.keys(s.initial)) if (!(path in s.worktree)) real.delete(path);
        for (const [path, content] of Object.entries(s.worktree)) {
            if (content === null) real.delete(path);
            else real.write(path, content);
        }
        for (const path of Object.keys(s.staged)) if (!(path in s.worktree)) real.delete(path);

        const diff = real.git(["-c", "color.ui=never", ...diffArgs(s)]).out;
        const raw = real.gitWithInput(["-c", "color.ui=never", ...commandFor(s)], s.answers.join("\n") + "\n");
        const index: Record<string, string> = {};
        for (const path of real.git(["ls-files"]).out.split("\n").filter(Boolean)) {
            index[path] = real.git(["cat-file", "blob", `:${path}`]).out;
        }
        return { output: withEchoedAnswers(raw, s.answers), index, worktree: readWorktree(real), diff };
    } finally {
        real.cleanup();
    }
}

function readWorktree(real: RealGit): Record<string, string> {
    const out: Record<string, string> = {};
    const listed = real.git(["ls-files", "--others", "--cached", "--exclude-standard"]).out.split("\n").filter(Boolean);
    for (const path of listed) {
        try {
            out[path] = execFileSync("cat", [path], {
                cwd: real.dir,
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            });
        } catch {
            // listed in the index but gone from the working tree
        }
    }
    return out;
}

function runSim(s: Scenario): Outcome {
    const sim = new SimGit();
    const run = (command: string) => sim.cp.processCommand(command);
    const write = (path: string, content: string | null) => {
        if (content === null) sim.fs.delete(`/${path}`);
        else sim.fs.writeFile(`/${path}`, content);
    };
    for (const [path, content] of Object.entries(s.initial)) write(path, content);
    run("git add -A");
    run('git commit -m "initial"');
    for (const [path, content] of Object.entries(s.staged)) write(path, content);
    run("git add -A");
    for (const path of Object.keys(s.initial)) if (!(path in s.worktree)) write(path, null);
    for (const [path, content] of Object.entries(s.worktree)) write(path, content);
    for (const path of Object.keys(s.staged)) if (!(path in s.worktree)) write(path, null);

    // The simulator's `git diff` adds teaching hints when there is nothing to show; Git prints nothing.
    const diffLines = run(`git ${diffArgs(s).join(" ")}`).filter(line => !line.startsWith("hint: "));
    const diff = diffLines.every(line => line === "") ? "" : diffLines.map(line => `${line}\n`).join("");
    const lines = run(`git ${commandFor(s).join(" ")}`);
    const opened = lines[lines.length - 1] === OPEN_PATCH_MARKER;
    const preface = opened ? lines.slice(0, -1) : lines;
    const transcript = opened ? sim.repo.finishPatchSession(s.answers).transcript : [];
    const all = [...preface, ...transcript];
    return {
        output: all.map(line => `${line}\n`).join(""),
        index: { ...sim.repo.getIndex() },
        worktree: sim.repo.readWorkingTree(),
        diff,
    };
}

/** JSON with object keys sorted, so key order never counts as a difference. */
function stable(value: unknown): string {
    if (typeof value !== "object" || value === null) return JSON.stringify(value);
    return JSON.stringify(Object.fromEntries(Object.entries(value).sort(([x], [y]) => (x < y ? -1 : 1))));
}

function divergences(seeds: number, modes: readonly Mode[]): string[] {
    const failures: string[] = [];
    const skipped: string[] = [];
    for (let seed = 1; seed <= seeds; seed++) {
        const s = scenario(seed, modes);
        const real = runReal(s);
        const sim = runSim(s);
        // These cases are out of scope here. The line diff itself can align differently from xdiff's
        // (an equally short diff, matched to a different copy of a repeated line) — that is the diff
        // engine's business, not patch mode's. And Git 2.43 itself sometimes fails to reassemble
        // overlapping split hunks ("error: 'git apply' failed"), a Git bug the dialog should not copy.
        if (real.diff !== sim.diff) {
            skipped.push(`seed ${seed}: diff aligns differently`);
            if (process.env.PATCH_VERBOSE === "diff")
                process.stdout.write(`\n--- seed ${seed} real\n${real.diff}\n--- sim\n${sim.diff}\n`);
            continue;
        }
        if (real.output.includes("'git apply' failed")) {
            skipped.push(`seed ${seed}: git apply failed in Git itself`);
            continue;
        }
        // `git apply` also warns about whitespace (a blank line added at the end of a file, trailing
        // spaces); the simulator leaves those warnings out of patch mode.
        if (real.output.includes("adds whitespace error")) {
            skipped.push(`seed ${seed}: whitespace warning`);
            continue;
        }
        for (const field of ["output", "index", "worktree"] as const) {
            const a = stable(real[field]);
            const b = stable(sim[field]);
            if (a !== b) {
                failures.push(
                    `seed ${seed} (${s.mode}) ${field} differs\n  scenario: ${JSON.stringify(s)}\n  real: ${a}\n  sim:  ${b}`,
                );
                break;
            }
        }
    }
    if (failures.length > 0) process.stdout.write(`\n${failures.slice(0, 3).join("\n\n")}\n`);
    if (process.env.PATCH_VERBOSE) process.stdout.write(`\nskipped ${skipped.length}: ${skipped.join("; ")}\n`);
    // Skips are rare; a flood of them would mean the comparison stopped testing anything.
    if (skipped.length > seeds / 10)
        failures.push(`${skipped.length} of ${seeds} seeds skipped: ${skipped.join("; ")}`);
    return failures;
}

describe.skipIf(!sameGit)("patch mode against real git", () => {
    it(`git add -p agrees with real git on ${SEEDS} random sessions`, () => {
        expect(divergences(SEEDS, ["add"])).toEqual([]);
    }, 300_000);

    it(`git reset -p and git restore -p agree with real git on ${SEEDS} random sessions`, () => {
        expect(divergences(SEEDS, ["reset", "restore"])).toEqual([]);
    }, 300_000);
});
