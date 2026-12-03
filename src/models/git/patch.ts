import { diffHunks, fileDiff, applyRuns, hasNoNewline, hunkHeader, lineText, type DiffHunk } from "./diff";

/**
 * Patch mode: `git add -p`, `git reset -p` and `git restore -p`.
 *
 * In a real terminal these walk the diff hunk by hunk and ask what to do with each one. Here the
 * questions are answered in a dialog instead, but everything around it is Git's own logic, ported
 * from add-patch.c (Git 2.43): how hunks are cut and split, which keys each prompt offers, what is
 * printed, and what ends up in the index or the working tree. Answering the dialog produces the
 * same keystrokes a terminal session would have taken, so the terminal can show the session as it
 * would have looked — and the simulator can be checked against the real `git` binary.
 */

/** Marker line a command returns to ask the terminal to open the hunk picker. */
export const OPEN_PATCH_MARKER = "__OPEN_PATCH__";

/** One line of a hunk, ready to show: its text, and whether it is the file's newline-less last line. */
export type PatchLine = { type: " " | "-" | "+"; text: string; noNewline: boolean; run: number };

export type PatchHunk = {
    oldStart: number;
    oldCount: number;
    newStart: number;
    newCount: number;
    funcname: string;
    lines: PatchLine[];
    /** The runs of changes this hunk carries; applying the hunk applies exactly these. */
    runs: number[];
};

export type FilePatch = {
    path: string;
    /** "added": the file only exists on the new side. "deleted": only on the old side. */
    kind: "modified" | "added" | "deleted";
    before: string | undefined;
    after: string | undefined;
    /** The diff header Git prints before the first hunk ("diff --git", "index", "---", "+++"). */
    header: string[];
    /** Empty for an empty file being added or removed: Git then asks about the file as a whole. */
    hunks: PatchHunk[];
    /** How many runs of changes the file has (the hunks cover all of them). */
    runCount: number;
};

/** The three questions Git asks, and what saying yes does. */
export type PatchModeId = "add" | "reset" | "restore";

type PatchModeSpec = {
    /** "Stage", "Unstage", "Discard … from worktree": the prompt for addition, deletion and a hunk. */
    prompts: { addition: string; deletion: string; hunk: string };
    /**
     * Reverse modes show the diff in its usual direction but undo the hunks you pick (`git apply -R`):
     * reset -p takes a staged change back out of the index, restore -p out of the working tree.
     */
    reverse: boolean;
    /** Modes that read the working tree refresh the index first, which reports unmerged paths. */
    refreshFirst: boolean;
};

export const PATCH_MODES: Record<PatchModeId, PatchModeSpec> = {
    add: {
        prompts: {
            addition: "Stage addition [y,n,q,a,d%s,?]? ",
            deletion: "Stage deletion [y,n,q,a,d%s,?]? ",
            hunk: "Stage this hunk [y,n,q,a,d%s,?]? ",
        },
        reverse: false,
        refreshFirst: true,
    },
    reset: {
        prompts: {
            addition: "Unstage addition [y,n,q,a,d%s,?]? ",
            deletion: "Unstage deletion [y,n,q,a,d%s,?]? ",
            hunk: "Unstage this hunk [y,n,q,a,d%s,?]? ",
        },
        reverse: true,
        refreshFirst: false,
    },
    restore: {
        prompts: {
            addition: "Discard addition from worktree [y,n,q,a,d%s,?]? ",
            deletion: "Discard deletion from worktree [y,n,q,a,d%s,?]? ",
            hunk: "Discard this hunk from worktree [y,n,q,a,d%s,?]? ",
        },
        reverse: true,
        refreshFirst: true,
    },
};

function toPatchHunk(hunk: DiffHunk): PatchHunk {
    const runs = [...new Set(hunk.lines.filter(l => l.run >= 0).map(l => l.run))];
    return {
        oldStart: hunk.oldStart,
        oldCount: hunk.oldCount,
        newStart: hunk.newStart,
        newCount: hunk.newCount,
        funcname: hunk.funcname,
        lines: hunk.lines.map(l => ({
            type: l.type,
            text: lineText(l.line),
            noNewline: hasNoNewline(l.line),
            run: l.run,
        })),
        runs,
    };
}

/** The patch for one path between two versions (undefined = the file does not exist), or null if equal. */
export function filePatch(path: string, before: string | undefined, after: string | undefined): FilePatch | null {
    if (before === after) return null;
    const full = fileDiff(path, before, after);
    const firstHunk = full.findIndex(line => line.startsWith("@@ "));
    const hunks = diffHunks(before ?? "", after ?? "").map(toPatchHunk);
    return {
        path,
        kind: before === undefined ? "added" : after === undefined ? "deleted" : "modified",
        before,
        after,
        header: firstHunk === -1 ? full : full.slice(0, firstHunk),
        hunks,
        runCount: hunks.reduce((count, h) => count + h.runs.length, 0),
    };
}

/** How many hunks Git's "s" would split a hunk into: one per run of changes. */
export function splittableInto(hunk: PatchHunk): number {
    return hunk.runs.length;
}

/**
 * Git's split_hunk(): one hunk per run of changes. The context between two runs is shared — the
 * earlier hunk keeps it as trailing context and the later one starts with it — and only the first
 * keeps the function name, because Git re-renders the others from bare offsets.
 */
export function splitHunk(hunk: PatchHunk): PatchHunk[] {
    if (hunk.runs.length < 2) return [hunk];
    const lines = hunk.lines;
    // Where each run starts and ends inside the hunk.
    const bounds = hunk.runs.map(run => ({
        first: lines.findIndex(l => l.run === run),
        last: lines.length - 1 - [...lines].reverse().findIndex(l => l.run === run),
    }));

    return bounds.map((bound, i) => {
        const from = i === 0 ? 0 : bounds[i - 1]!.last + 1;
        const to = i === bounds.length - 1 ? lines.length : bounds[i + 1]!.first;
        const before = lines.slice(0, from);
        const slice = lines.slice(from, to);
        return {
            oldStart: hunk.oldStart + before.filter(l => l.type !== "+").length,
            oldCount: slice.filter(l => l.type !== "+").length,
            newStart: hunk.newStart + before.filter(l => l.type !== "-").length,
            newCount: slice.filter(l => l.type !== "-").length,
            funcname: i === 0 ? hunk.funcname : "",
            lines: slice,
            runs: [hunk.runs[i]!],
        };
    });
}

/** A hunk as Git prints it in patch mode. */
export function renderPatchHunk(hunk: PatchHunk): string[] {
    const out = [hunkHeader(hunk)];
    for (const line of hunk.lines) {
        out.push(line.type + line.text);
        if (line.noNewline) out.push("\\ No newline at end of file");
    }
    return out;
}

/**
 * The content the file gets when the given runs of changes are applied to its old version.
 * All runs is the new version and none the old, exactly — so a deletion that is staged removes the
 * file instead of leaving it empty, and an addition that is not stays absent.
 */
export function applyPatchRuns(file: FilePatch, runs: ReadonlySet<number>): string | undefined {
    const all = file.runCount === 0 ? runs.has(0) : [...Array(file.runCount).keys()].every(r => runs.has(r));
    const none = file.runCount === 0 ? !runs.has(0) : runs.size === 0;
    if (all) return file.after;
    if (none) return file.before;
    return applyRuns(file.before ?? "", file.after ?? "", runs);
}

/** The keys the dialog can answer with. They mean what they mean at Git's prompt. */
export type PatchAnswer = "y" | "n" | "a" | "d" | "q" | "s";

type Use = "undecided" | "use" | "skip";

export type PatchSessionResult = {
    /** Everything the terminal shows after the command line, answers included. */
    transcript: string[];
    /** The new content of every file at least one hunk was applied to (undefined = removed). */
    results: { path: string; content: string | undefined }[];
};

/**
 * Play a patch session: Git's patch_update_file() loop over every file, fed with `answers` the way a
 * terminal feeds it keystrokes. When the answers run out it behaves like Git reading end of input.
 *
 * This follows Git 2.43 to the letter, quirks included: the current hunk is printed again before
 * every prompt, and once a file offered "s" it stays allowed, so "s" on a hunk that cannot be split
 * any further prints "Split into 1 hunks." instead of the error.
 *
 * `unmergedPaths` are what Git's index refresh reports ("<path>: needs merge") after it applies
 * hunks to a file.
 */
export function runPatchSession(
    modeId: PatchModeId,
    files: FilePatch[],
    answers: readonly PatchAnswer[],
    unmergedPaths: readonly string[] = [],
): PatchSessionResult {
    const mode = PATCH_MODES[modeId];
    const transcript: string[] = [];
    const results: PatchSessionResult["results"] = [];
    let next = 0;

    for (const file of files) {
        // A deletion is one hunk that starts at the "deleted file" line, so Git prints only the
        // "diff --git" line up front and the rest of the header with the hunk — even for an empty
        // file, which has no @@ at all. An empty added file has no hunk: Git asks about the file.
        const deleted = file.kind === "deleted";
        type Item = { hunk: PatchHunk | null; use: Use };
        let items: Item[] = file.hunks.map(hunk => ({ hunk, use: "undecided" as Use }));
        if (deleted && items.length === 0) items = [{ hunk: null, use: "undecided" }];
        const render = (item: Item) => [
            ...(deleted ? file.header.slice(1) : []),
            ...(item.hunk ? renderPatchHunk(item.hunk) : []),
        ];
        const runsOf = (item: Item) => (item.hunk ? item.hunk.runs : [0]);

        transcript.push(...(deleted ? file.header.slice(0, 1) : file.header));

        const head: Item = { hunk: null, use: "undecided" };
        let hunkIndex = 0;
        let mayPromptSplit = false; // Git 2.43 never clears its "permitted" flags within a file.
        let quit = false;
        let endOfInput = false;

        for (;;) {
            if (hunkIndex >= items.length) hunkIndex = 0;
            const current = items.length > 0 ? items[hunkIndex]! : head;
            let undecidedPrevious = -1;
            let undecidedNext = -1;
            if (items.length > 0) {
                for (let i = hunkIndex - 1; i >= 0; i--) {
                    if (items[i]!.use === "undecided") {
                        undecidedPrevious = i;
                        break;
                    }
                }
                for (let i = hunkIndex + 1; i < items.length; i++) {
                    if (items[i]!.use === "undecided") {
                        undecidedNext = i;
                        break;
                    }
                }
            }

            // Everything decided?
            if (undecidedPrevious < 0 && undecidedNext < 0 && current.use !== "undecided") break;

            let options = "";
            if (items.length > 0) {
                transcript.push(...render(current));
                if (undecidedPrevious >= 0) options += ",k";
                if (hunkIndex > 0) options += ",K";
                if (undecidedNext >= 0) options += ",j";
                if (hunkIndex + 1 < items.length) options += ",J";
                if (items.length > 1) options += ",g,/";
                if (current.hunk && splittableInto(current.hunk) > 1) {
                    options += ",s";
                    mayPromptSplit = true;
                }
                if (!deleted) options += ",e";
            }

            const prompt = deleted
                ? mode.prompts.deletion
                : file.kind === "added"
                  ? mode.prompts.addition
                  : mode.prompts.hunk;
            const promptLine = `(${hunkIndex + 1}/${Math.max(items.length, 1)}) ${prompt.replace("%s", options)}`;

            const answer = answers[next];
            if (answer === undefined) {
                // End of input: Git stops asking about this file but still applies what was decided,
                // and the newline it prints next ends the unanswered prompt's line.
                transcript.push(promptLine.trimEnd());
                endOfInput = true;
                break;
            }
            next++;
            transcript.push(promptLine + answer);

            if (answer === "y" || answer === "n") {
                current.use = answer === "y" ? "use" : "skip";
                hunkIndex = undecidedNext < 0 ? items.length : undecidedNext;
            } else if (answer === "a" || answer === "d" || answer === "q") {
                const use: Use = answer === "a" ? "use" : "skip";
                if (items.length > 0) {
                    for (; hunkIndex < items.length; hunkIndex++) {
                        if (items[hunkIndex]!.use === "undecided") items[hunkIndex]!.use = use;
                    }
                } else if (head.use === "undecided") {
                    head.use = use;
                }
                if (answer === "q") {
                    quit = true;
                    break;
                }
            } else if (answer === "s") {
                if (!mayPromptSplit) {
                    transcript.push("Sorry, cannot split this hunk");
                } else {
                    const parts = current.hunk ? splitHunk(current.hunk) : [];
                    if (parts.length > 1) {
                        const split = parts.map(hunk => ({ hunk, use: current.use }));
                        items = [...items.slice(0, hunkIndex), ...split, ...items.slice(hunkIndex + 1)];
                    }
                    transcript.push(`Split into ${Math.max(parts.length, 1)} hunks.`);
                }
            }
        }

        // Any hunk to be used? Then apply them, and the index refresh reports unmerged paths.
        const picked = new Set<number>(
            (items.length > 0 ? items : [head]).filter(item => item.use === "use").flatMap(runsOf),
        );
        if (picked.size > 0) {
            // Reverse modes undo the picked hunks: the result keeps every run that was not picked.
            const runs = mode.reverse
                ? new Set([...Array(Math.max(file.runCount, 1)).keys()].filter(r => !picked.has(r)))
                : picked;
            results.push({ path: file.path, content: applyPatchRuns(file, runs) });
            transcript.push(...unmergedPaths.map(path => `${path}: needs merge`));
        }
        if (!endOfInput) transcript.push("");

        if (quit) break;
    }

    return { transcript, results };
}

/**
 * The answers a terminal session would have typed for a set of decisions made in the dialog.
 *
 * `decisions` lists, per file and in order, the hunks as the dialog shows them: a hunk the player
 * split is a list of its parts. Each leaf is "use", "skip" or "undecided". Undecided hunks are
 * skipped; once nothing that follows has been decided, the session quits there instead, which is
 * what someone typing `q` would have done.
 */
export type HunkDecision = "use" | "skip" | "undecided";
export type DialogHunk = HunkDecision | HunkDecision[];

export function answersFor(decisions: DialogHunk[][]): PatchAnswer[] {
    const flat: { decision: HunkDecision; split: "first" | "rest" | null }[] = [];
    for (const file of decisions) {
        for (const hunk of file) {
            if (Array.isArray(hunk)) {
                hunk.forEach((decision, i) => flat.push({ decision, split: i === 0 ? "first" : "rest" }));
            } else {
                flat.push({ decision: hunk, split: null });
            }
        }
    }

    const answers: PatchAnswer[] = [];
    for (let i = 0; i < flat.length; i++) {
        const item = flat[i]!;
        // Nothing decided from here on: quit, the way a player stops early.
        if (flat.slice(i).every(rest => rest.decision === "undecided")) {
            answers.push("q");
            break;
        }
        if (item.split === "first") answers.push("s");
        answers.push(item.decision === "use" ? "y" : "n");
    }
    return answers;
}
