import {
    normalizeCommandLine,
    splitChainedCommands,
    splitCommandRespectingQuotes,
} from "~/commands/base/CommandParser";
import { unionAncestry, type Ancestry } from "./diff";
import type {
    ExplainChip,
    ExplainKind,
    ExplainTone,
    ExplainToken,
    Explanation,
    GraphDiff,
    RefMove,
    RefMoveKind,
    RepoOperation,
    RepoSnapshot,
} from "./types";

/**
 * "Was ist passiert?": the one-sentence story of what a command did to the repository.
 *
 * The story is read off the diff, never off the command text alone: an alias, a chained line or a
 * drag on the graph is told by what it really changed. The command only breaks ties the diff cannot
 * (a cherry-pick and a commit look alike, so do a reset and a rebase that dropped every commit).
 * Every sentence is a translation key; its `{placeholders}` are filled from `params`.
 */

/** The label the graph gives a commit. It never changes while the commit exists. */
export const commitLabel = (info: { seq: number }): string => `C${info.seq}`;

export interface ExplainInput {
    before: RepoSnapshot;
    after: RepoSnapshot;
    diff: GraphDiff;
    /** The command line the player ran (or the one a gesture produced). */
    command: string;
    /** The command reported an error. */
    failed: boolean;
}

// ── The command line ─────────────────────────────────────────────────────────────────────────

/** One command of a (possibly chained) line, split the way the shell does. */
interface CommandWords {
    program: string;
    /** The Git subcommand, lower-cased; "" for other programs. */
    sub: string;
    /** Flag names without dashes: `-am` gives `a` and `m`, `--onto=x` gives `onto`. */
    flags: Set<string>;
    positional: string[];
}

interface ParsedCommand {
    commands: CommandWords[];
    /** How the sentence names the command: `git status`, `ls`, `git add && git commit`. */
    display: string;
}

function parseLine(line: string): CommandWords | null {
    const words = splitCommandRespectingQuotes(normalizeCommandLine(line.trim()));
    const program = words[0];
    if (program === undefined) return null;
    const isGit = program === "git";
    const sub = isGit ? (words[1] ?? "") : "";
    const flags = new Set<string>();
    const positional: string[] = [];
    let flagsEnded = false;
    for (const word of words.slice(isGit ? 2 : 1)) {
        if (flagsEnded || word === "-" || !word.startsWith("-")) positional.push(word);
        else if (word === "--") flagsEnded = true;
        else if (word.startsWith("--")) flags.add(word.slice(2).split("=")[0]!);
        else for (const char of word.slice(1)) flags.add(char);
    }
    return { program, sub, flags, positional };
}

/**
 * Splits a line into its commands. A chained line is named by every command in it, joined the way
 * it was typed, because a sentence about the whole step cannot tell which one did the work.
 */
function parseCommandLine(command: string): ParsedCommand {
    const commands: CommandWords[] = [];
    let display = "";
    let rest = command;
    for (const part of splitChainedCommands(command)) {
        // Every part is a verbatim slice of the line, so what comes before it is its separator.
        const at = rest.indexOf(part);
        const separator = rest.slice(0, at).trim();
        rest = rest.slice(at + part.length);
        const words = parseLine(part);
        if (words === null) continue;
        commands.push(words);
        const name = words.sub ? `${words.program} ${words.sub}` : words.program;
        display = display === "" ? name : `${display}${separator.endsWith(";") ? ";" : " &&"} ${name}`;
    }
    return { commands, display: display || command.trim() };
}

/**
 * Programs that only show something. Anything else that changed nothing still may have edited a
 * file; `cd` moves the terminal, which gets a story of its own.
 */
const LOOKING_PROGRAMS = new Set(["ls", "ll", "la", "cat", "pwd", "clear", "help", "next", "less", "more"]);
const LOOKING_GIT = new Set([
    "status",
    "log",
    "diff",
    "show",
    "reflog",
    "blame",
    "shortlog",
    "help",
    "grep",
    "ls-files",
    "ls-tree",
    "rev-parse",
    "rev-list",
    "cat-file",
    "describe",
    "show-branch",
    "version",
]);

/**
 * Whether a command only shows something. `git branch`, `git tag` and friends list things when they
 * get no names, and change things when they do; `git remote add` is not a look even if the graph
 * shows nothing new.
 */
function isLooking(command: CommandWords): boolean {
    if (command.program !== "git") return LOOKING_PROGRAMS.has(command.program);
    const [first] = command.positional;
    switch (command.sub) {
        case "branch":
        case "tag":
            return first === undefined || command.flags.has("l") || command.flags.has("list");
        case "remote":
            return first === undefined || first === "show" || first === "get-url";
        case "stash":
            return first === "list" || first === "show";
        case "bisect":
            return first === "log" || first === "view" || first === "visualize";
        case "clean":
            return command.flags.has("n") || command.flags.has("dry-run");
        case "config":
            return (
                command.flags.has("l") ||
                command.flags.has("list") ||
                command.flags.has("get") ||
                command.positional.length === 1
            );
        default:
            return LOOKING_GIT.has(command.sub);
    }
}

// ── Reading the snapshots ────────────────────────────────────────────────────────────────────

interface Context {
    before: RepoSnapshot;
    after: RepoSnapshot;
    diff: GraphDiff;
    cmd: ParsedCommand;
    ancestry: Ancestry;
}

/** Any command of the line is this Git subcommand. */
const ran = (ctx: Context, sub: string): boolean => ctx.cmd.commands.some(c => c.program === "git" && c.sub === sub);

/** A command of the line is this Git subcommand and carries one of these flags. */
const ranWith = (ctx: Context, sub: string, ...flags: string[]): boolean =>
    ctx.cmd.commands.some(c => c.program === "git" && c.sub === sub && flags.some(flag => c.flags.has(flag)));

/** Any Git command of the line carries one of these flags. */
const anyFlag = (ctx: Context, ...flags: string[]): boolean =>
    ctx.cmd.commands.some(c => c.program === "git" && flags.some(flag => c.flags.has(flag)));

const commitToken = (id: string): ExplainToken => ({ type: "commit", id });
const branchToken = (name: string): ExplainToken => ({ type: "branch", name });
const remoteToken = (name: string): ExplainToken => ({ type: "remote", name });
const codeToken = (value: string): ExplainToken => ({ type: "code", value });
const countToken = (value: number): ExplainToken => ({ type: "count", value });
const HEAD_TOKEN = codeToken("HEAD");

/** The branch HEAD is on after the step, or `HEAD` itself when it is detached. */
function headToken(ctx: Context): ExplainToken {
    return ctx.after.head.kind === "branch" ? branchToken(ctx.after.head.name) : HEAD_TOKEN;
}

/** The friendliest name for a commit: a branch on it, else a remote-tracking branch, a tag, its label. */
function refToken(snapshot: RepoSnapshot, id: string, skipBranch?: string): ExplainToken {
    const pick = (refs: Record<string, string>, skip?: string): string | undefined =>
        Object.keys(refs).find(name => refs[name] === id && name !== skip);
    const branch = pick(snapshot.branches, skipBranch);
    if (branch !== undefined) return branchToken(branch);
    const remote = pick(snapshot.remoteBranches);
    if (remote !== undefined) return remoteToken(remote);
    const tag = pick(snapshot.tags);
    if (tag !== undefined) return { type: "tag", name: tag };
    return commitToken(id);
}

/**
 * Whether a remote-tracking branch is `branch` on some remote. Compares the whole name after the
 * remote, not its end: `origin/feature/login` is not the remote's copy of `login`.
 */
const tracks = (remoteBranch: string, branch: string | null): boolean =>
    branch !== null && remoteBranch.slice(remoteBranch.indexOf("/") + 1) === branch;

/** A remote-tracking branch at `id`: one that moved in this step first, then the branch's own upstream. */
function remoteAt(ctx: Context, id: string, branch: string | null): string | null {
    const moved = ctx.diff.remoteBranches.filter(move => move.to === id).map(move => move.name);
    const all = Object.keys(ctx.after.remoteBranches).filter(name => ctx.after.remoteBranches[name] === id);
    const candidates = [...moved, ...all];
    return candidates.find(name => tracks(name, branch)) ?? candidates[0] ?? null;
}

/** Commits reachable from `to` but not from `from`, oldest first. */
function commitsBetween(ctx: Context, from: string | null, to: string): string[] {
    const known = from === null ? new Set<string>() : ctx.ancestry.reachable(from);
    const seqOf = (id: string): number => ctx.after.commits[id]?.seq ?? ctx.before.commits[id]?.seq ?? 0;
    return [...ctx.ancestry.reachable(to)].filter(id => !known.has(id)).sort((a, b) => seqOf(a) - seqOf(b));
}

/**
 * The commits a rebase replayed, newest first, and the commit they now sit on. Walking down from the
 * new tip, a commit belongs to the rebased line until it is one that something else already reaches:
 * another branch, a remote-tracking branch, a tag, or the branch's old tip (`rebase -i HEAD~3`).
 */
function replayedLine(ctx: Context, move: RefMove, branch: string | null): { replayed: string[]; onto: string | null } {
    const others = [
        ...Object.entries(ctx.after.branches)
            .filter(([name]) => name !== branch)
            .map(([, id]) => id),
        ...Object.values(ctx.after.remoteBranches),
        ...Object.values(ctx.after.tags),
        ...(move.from === null ? [] : [move.from]),
    ];
    const settled = new Set<string>();
    for (const id of others) for (const reached of ctx.ancestry.reachable(id)) settled.add(reached);

    const replayed: string[] = [];
    let current: string | null = move.to;
    while (current !== null && !settled.has(current)) {
        replayed.push(current);
        current = ctx.after.commits[current]?.parents[0] ?? null;
    }
    return { replayed, onto: current };
}

/**
 * Resolves a revision as the player typed it (`main`, `HEAD~2`, `a1b2c3d`, `v1.0^`) against the
 * snapshot before the step, which is what Git resolved it against.
 */
function resolveRevision(snapshot: RepoSnapshot, spec: string): string | null {
    const match = /^(.*?)((?:[~^]\d*)*)$/.exec(spec);
    const base = match?.[1] ?? spec;
    const suffix = match?.[2] ?? "";
    let id: string | null = null;
    if (base === "HEAD" || base === "@") id = snapshot.head.id;
    else if (base in snapshot.branches) id = snapshot.branches[base]!;
    else if (base in snapshot.tags) id = snapshot.tags[base]!;
    else if (base in snapshot.remoteBranches) id = snapshot.remoteBranches[base]!;
    else if (/^[0-9a-f]{4,}$/i.test(base)) {
        const hits = Object.keys(snapshot.commits).filter(commit => commit.startsWith(base.toLowerCase()));
        if (hits.length === 1) id = hits[0]!;
    }
    for (const step of suffix.match(/[~^]\d*/g) ?? []) {
        if (id === null) return null;
        const n = step.length > 1 ? Number(step.slice(1)) : 1;
        const parents: string[] = snapshot.commits[id]?.parents ?? [];
        if (step[0] === "~") {
            for (let i = 0; i < n && id !== null; i++) id = snapshot.commits[id]?.parents[0] ?? null;
        } else if (n > 0) {
            id = parents[n - 1] ?? null;
        }
    }
    return id !== null && id in snapshot.commits ? id : null;
}

/** The first positional argument of this subcommand that names a commit. */
function positionalCommit(ctx: Context, sub: string): string | null {
    for (const command of ctx.cmd.commands) {
        if (command.program !== "git" || command.sub !== sub) continue;
        for (const word of command.positional) {
            const id = resolveRevision(ctx.before, word);
            if (id !== null) return id;
        }
    }
    return null;
}

/** The commit a revert undoes, read from the subject Git gives it (`Revert "x"`, or `Reapply "x"`). */
function revertedCommit(ctx: Context, revertId: string): string | null {
    const revert = ctx.after.commits[revertId];
    if (!revert) return null;
    const subject = revert.message;
    let original: string | null = null;
    if (subject.startsWith('Reapply "')) original = `Revert "${subject.slice('Reapply "'.length)}`;
    else if (subject.startsWith('Revert "') && subject.endsWith('"')) original = subject.slice('Revert "'.length, -1);
    if (original === null || revert.parents[0] === undefined) return null;
    const history = ctx.ancestry.reachable(revert.parents[0]);
    const matches = Object.values(ctx.after.commits)
        .filter(commit => commit.message === original && history.has(commit.id))
        .sort((a, b) => b.seq - a.seq);
    return matches[0]?.id ?? null;
}

const isRevertSubject = (subject: string): boolean => subject.startsWith('Revert "') || subject.startsWith('Reapply "');

// ── Stories ──────────────────────────────────────────────────────────────────────────────────

interface Story {
    kind: ExplainKind;
    key: string;
    params: Record<string, ExplainToken>;
    tone: ExplainTone;
}

const story = (
    kind: ExplainKind,
    key: string,
    tone: ExplainTone,
    params: Record<string, ExplainToken> = {},
): Story => ({
    kind,
    key: `graph.explain.${key}`,
    params,
    tone,
});

/** `.one` for exactly one, `.other` for every other count. */
const plural = (count: number): "one" | "other" => (count === 1 ? "one" : "other");

/** Translation-key spelling of an operation. */
const OPERATION_KEYS: Record<RepoOperation, string> = {
    merge: "merge",
    rebase: "rebase",
    "cherry-pick": "cherryPick",
    revert: "revert",
    bisect: "bisect",
};

/** The command that carries on after a conflict is resolved. */
const CONTINUE_COMMANDS: Partial<Record<RepoOperation, string>> = {
    merge: "git commit",
    rebase: "git rebase --continue",
    "cherry-pick": "git cherry-pick --continue",
    revert: "git revert --continue",
};

function initStory(ctx: Context): Story | null {
    const { after } = ctx;
    const branch = after.head.kind === "branch" ? after.head.name : null;
    const remote = Object.keys(after.remoteBranches).length > 0 ? remoteAt(ctx, after.head.id ?? "", branch) : null;
    const anyRemote = remote ?? Object.keys(after.remoteBranches)[0] ?? null;
    if (anyRemote !== null && branch !== null) {
        const count = Object.keys(after.commits).length;
        return story("clone", `clone.${plural(count)}`, "success", {
            count: countToken(count),
            branch: branchToken(branch),
            remote: remoteToken(anyRemote),
        });
    }
    // `git init && git add . && git commit` in one line: the commit is the bigger news.
    if (after.head.id !== null) return null;
    return story("init", "init", "success", { branch: branch !== null ? branchToken(branch) : HEAD_TOKEN });
}

/** A step that ended with Git waiting for conflicts to be resolved. */
function conflictStory(ctx: Context): Story | null {
    const { before, after, diff } = ctx;
    const paths = diff.conflicts;
    if (paths.length === 0) return null;
    // Old conflicts are only news again when this step ran into them anew: an operation started or
    // went on to its next commit (`--continue`, `--skip`). Creating a branch while a conflict from
    // `git stash pop` is still open is a branch story.
    const fresh = paths.some(path => !before.work.conflicted.includes(path));
    const appliedAgain = diff.operation !== null || diff.head?.moved === true || anyFlag(ctx, "continue", "skip");
    if (!fresh && !appliedAgain) return null;

    const count = paths.length;
    const params: Record<string, ExplainToken> = { count: countToken(count), file: { type: "file", path: paths[0]! } };
    const operation = after.operation;
    const next = operation ? CONTINUE_COMMANDS[operation] : undefined;
    if (operation && next) {
        params.command = codeToken(next);
        return story("conflict", `conflict.${OPERATION_KEYS[operation]}.${plural(count)}`, "danger", params);
    }
    if (ran(ctx, "stash")) return story("conflict", `conflict.stash.${plural(count)}`, "danger", params);
    return story("conflict", `conflict.${plural(count)}`, "danger", params);
}

/**
 * A cherry-pick or revert that stopped without a conflict: the change is already there, so the new
 * commit would be empty and Git waits for a decision. Staging a resolution that matches HEAD leaves
 * the same state behind, so only the step that ran (or started) the operation is told this way.
 */
function emptyStopStory(ctx: Context): Story | null {
    const { after, diff } = ctx;
    const operation = after.operation;
    if (operation !== "cherry-pick" && operation !== "revert") return null;
    if (after.work.staged.length > 0 || after.work.conflicted.length > 0) return null;
    if (!ran(ctx, operation) && diff.operation?.before !== null) return null;
    return story(operation === "revert" ? "revert" : "cherryPick", `${OPERATION_KEYS[operation]}.empty`, "info", {
        branch: headToken(ctx),
        first: codeToken(`git ${operation} --skip`),
        second: codeToken("git commit --allow-empty"),
    });
}

/** `git rebase -i` has not touched anything yet: it waits for the todo list. */
function rebaseTodoStory(ctx: Context): Story | null {
    const { before, after, diff } = ctx;
    const started = before.operation !== "rebase" && after.operation === "rebase";
    return started && !diff.graphChanged ? story("rebaseTodo", "rebaseTodo", "info") : null;
}

/**
 * The operation that ended in this step. A bisect stays open underneath a merge, rebase, cherry-pick
 * or revert started while bisecting, so that one ending leaves the bisect showing again.
 */
function endedOperation(ctx: Context): RepoOperation | null {
    const { before, after } = ctx;
    if (before.operation === null || before.operation === after.operation) return null;
    if (after.operation === null || (after.operation === "bisect" && before.operation !== "bisect")) {
        return before.operation;
    }
    return null;
}

/** A merge, rebase, cherry-pick, revert or bisect that ended without creating anything. */
function abortStory(ctx: Context): Story | null {
    const { after, diff } = ctx;
    const operation = endedOperation(ctx);
    // `git stash` in the middle of a merge resets it away: putting the changes aside is the news.
    if (operation === null || diff.added.length > 0 || diff.stash > 0) return null;
    const commit = after.head.id;
    if (operation === "bisect")
        return commit !== null ? story("abort", "abort.bisect", "info", { commit: commitToken(commit) }) : null;
    if (anyFlag(ctx, "quit")) return story("abort", "abort.quit", "info");

    const aborted = anyFlag(ctx, "abort");
    const headBranch = after.head.kind === "branch" ? after.head.name : null;
    const branchMoved = diff.branches.some(move => move.name === headBranch);
    // `--skip` on the last commit finishes the operation.
    if (!aborted && anyFlag(ctx, "skip") && !branchMoved) return story("abort", "abort.skip", "info");
    // `git rebase --continue` after a todo list that kept every pick, or after an `edit` stop that
    // changed nothing: the rebase finished, nothing was rolled back.
    if (!aborted && operation === "rebase" && !branchMoved && ran(ctx, "rebase") && commit !== null) {
        return story("rebase", "rebase.unchanged", "info", { branch: headToken(ctx), commit: commitToken(commit) });
    }
    // A rebase's branch move is told as a rebase, a switch as a switch.
    if (!aborted && (anyFlag(ctx, "skip") || diff.head?.switched || branchMoved)) return null;
    if (commit === null) return null;
    return story("abort", `abort.${OPERATION_KEYS[operation]}`, "info", {
        branch: headToken(ctx),
        commit: commitToken(commit),
    });
}

/**
 * How far the place you work on moved in this step: the checked-out branch, or a detached HEAD. A
 * HEAD that leaves its branch only counts during a rebase, which works on a detached HEAD until it
 * is done; anywhere else that is a checkout, told by the HEAD story.
 */
function tipMove(ctx: Context): RefMove | null {
    const { before, after, diff } = ctx;
    if (after.head.kind === "branch") {
        const name = after.head.name;
        const move = diff.branches.find(move => move.name === name) ?? null;
        return move?.kind === "created" ? bornWithCommits(ctx, move) : move;
    }
    const rebasing = ran(ctx, "rebase") || after.operation === "rebase";
    if (before.head.kind !== "detached" && !rebasing) return null;
    const from = before.head.id;
    const to = after.head.id;
    if (from === null || from === to) return null;
    const kind: RefMoveKind = ctx.ancestry.isAncestor(from, to)
        ? "forward"
        : ctx.ancestry.isAncestor(to, from)
          ? "backward"
          : "rewritten";
    return { name: "HEAD", from, to, kind };
}

/**
 * A branch created in a line that also committed on it (`git switch -c topic && git commit`). It
 * was born on the commit its new line grows from, so the step is told as a move from there. A
 * branch with no new commit on top stays created, and so does one born from an unborn HEAD: the
 * first commit and the pull into an empty branch have their own stories. So does one created after
 * the commits (`git commit && git switch -c topic`): they moved the branch HEAD was on before.
 */
function bornWithCommits(ctx: Context, move: RefMove): RefMove {
    const { before, after, diff } = ctx;
    if (move.to === null || before.head.id === null) return move;
    const added = new Set(diff.added);
    const previous = before.head.kind === "branch" ? before.head.name : null;
    if (diff.branches.some(other => other.name === previous && other.to !== null && added.has(other.to))) return move;
    let start: string | null = move.to;
    while (start !== null && added.has(start)) start = after.commits[start]?.parents[0] ?? null;
    if (start === null || start === move.to) return move;
    return { ...move, from: start, kind: "forward" };
}

function resetStory(ctx: Context, move: RefMove & { from: string; to: string }): Story {
    const resetLine = [...ctx.cmd.commands].reverse().find(c => c.program === "git" && c.sub === "reset");
    const flags = resetLine?.flags ?? new Set<string>();
    const mode = flags.has("hard")
        ? "hard"
        : flags.has("soft")
          ? "soft"
          : flags.has("mixed") || (resetLine && !flags.has("keep") && !flags.has("merge"))
            ? "mixed"
            : null;
    const lost = ctx.diff.lost.length;
    const variant = lost === 0 ? "none" : plural(lost);
    return story("reset", mode ? `reset.${mode}.${variant}` : `reset.${variant}`, mode === "hard" ? "danger" : "info", {
        branch: headToken(ctx),
        from: commitToken(move.from),
        to: commitToken(move.to),
        count: countToken(lost),
    });
}

function rebaseStory(ctx: Context, move: RefMove & { to: string }): Story {
    if (ctx.after.operation === "rebase") {
        return story("rebase", "rebase.paused", "info", {
            commit: commitToken(move.to),
            command: codeToken("git rebase --continue"),
        });
    }
    const branch = ctx.after.head.kind === "branch" ? ctx.after.head.name : null;
    const { replayed, onto } = replayedLine(ctx, move, branch);
    if (replayed.length === 0) {
        return story("rebase", "rebase.none", "danger", { branch: headToken(ctx), to: commitToken(move.to) });
    }
    if (onto === null) {
        // Even the root commit was replayed (`git rebase -i --root`): there is no base to name.
        return story("rebase", `rebase.root.${plural(replayed.length)}`, "danger", {
            branch: headToken(ctx),
            count: countToken(replayed.length),
        });
    }
    return story("rebase", `rebase.${plural(replayed.length)}`, "danger", {
        branch: headToken(ctx),
        onto: refToken(ctx.after, onto, branch ?? undefined),
        count: countToken(replayed.length),
    });
}

/** `git pull` (or fetch + merge in one line): the remote-tracking branch and the local one both moved. */
function pullStory(ctx: Context, move: RefMove & { to: string }, newOnTip: string[]): Story | null {
    const { after, diff } = ctx;
    if (after.head.kind !== "branch") return null;
    const branch = after.head.name;
    const tip = after.commits[move.to];
    const added = new Set(diff.added);

    if (move.kind === "created") {
        const remote = remoteAt(ctx, move.to, branch);
        if (remote === null) return null;
        return story("pull", `pull.unborn.${plural(newOnTip.length)}`, "success", {
            count: countToken(newOnTip.length),
            remote: remoteToken(remote),
            branch: branchToken(branch),
            to: commitToken(move.to),
        });
    }
    if (move.from === null) return null;

    if (tip && tip.parents.length > 1 && added.has(tip.id)) {
        const remote = remoteAt(ctx, tip.parents[1]!, branch);
        if (remote === null) return null;
        return story("pull", "pull.merge", "success", {
            remote: remoteToken(remote),
            branch: branchToken(branch),
            commit: commitToken(tip.id),
        });
    }
    if (move.kind === "forward") {
        const remote = remoteAt(ctx, move.to, branch);
        if (remote === null) return null;
        return story("pull", `pull.ff.${plural(newOnTip.length)}`, "success", {
            count: countToken(newOnTip.length),
            remote: remoteToken(remote),
            branch: branchToken(branch),
            from: commitToken(move.from),
            to: commitToken(move.to),
        });
    }
    const { replayed, onto } = replayedLine(ctx, move, branch);
    const base = onto ?? move.to;
    const remote = remoteAt(ctx, base, branch);
    if (remote === null) return null;
    if (replayed.length === 0) {
        return story("pull", "pull.rebase.none", "danger", {
            remote: remoteToken(remote),
            branch: branchToken(branch),
            to: commitToken(move.to),
        });
    }
    return story("pull", `pull.rebase.${plural(replayed.length)}`, "danger", {
        count: countToken(replayed.length),
        remote: remoteToken(remote),
        branch: branchToken(branch),
    });
}

/**
 * Everything that moved the place you work on: the checked-out branch, or a detached HEAD that
 * stayed detached. Commits, merges, amends, cherry-picks, reverts, rebases, resets, fast-forwards.
 */
function tipStory(ctx: Context): Story | null {
    const { before, after, diff } = ctx;
    const move = tipMove(ctx);
    if (move === null || move.to === null) return null;
    const to = move.to;
    const added = new Set(diff.added);
    const newOnTip = commitsBetween(ctx, move.from, to);
    const remoteMoved = diff.remoteBranches.some(remote => remote.to !== null);
    const pushed = ran(ctx, "push");
    // Commits that came in through a remote-tracking branch were fetched, not made here.
    const fetched = new Set<string>();
    if (!pushed) {
        for (const remote of diff.remoteBranches) {
            if (remote.to === null) continue;
            for (const id of ctx.ancestry.reachable(remote.to)) if (added.has(id)) fetched.add(id);
        }
    }
    const newAdded = newOnTip.filter(id => added.has(id) && !fetched.has(id));
    // Fetch and integrate in one line is a pull; fetch and reset, or commit and push, are not.
    const pulling = ran(ctx, "pull") || (remoteMoved && !pushed && !ran(ctx, "reset"));

    if (move.kind === "created") {
        // Before `git init` HEAD's name means nothing: `git init -b trunk && … && git commit` is a
        // first commit on trunk too.
        const unborn =
            before.head.kind === "branch" &&
            before.head.id === null &&
            (before.head.name === move.name || !before.initialized);
        if (!unborn) return null;
        if (pulling) {
            const pulled = pullStory(ctx, { ...move, to }, newOnTip);
            if (pulled) return pulled;
        }
        // An unborn branch that was born onto history that already existed (`git switch main` after
        // a fetch) got no commit of its own: the HEAD story tells that.
        if (!newAdded.includes(to)) return null;
        return story("initialCommit", "initialCommit", "success", {
            commit: commitToken(to),
            branch: branchToken(move.name),
        });
    }
    if (move.from === null) return null;
    const from = move.from;

    const rebasing = ran(ctx, "rebase");
    const inRebase = before.operation === "rebase" || after.operation === "rebase";
    // Switching to another branch is the switch story, unless the step also built on that branch
    // (`git rebase main feature`, or a rebase finishing on its branch after a detached HEAD).
    if (diff.head?.switched && !rebasing && !inRebase && newAdded.length === 0) return null;

    if (pulling && move.name !== "HEAD") {
        const pulled = pullStory(ctx, { ...move, to }, newOnTip);
        if (pulled) return pulled;
    }

    const branch = headToken(ctx);
    const tip = after.commits[to];

    if (newAdded.length > 0) {
        if (rebasing) return rebaseStory(ctx, { ...move, to });

        // An amend replaces the tip with a commit on the same parents. This comes before the merge
        // check: amending a merge commit makes another merge commit, but nothing was merged.
        const old = before.commits[from];
        const sameParents =
            old !== undefined &&
            tip !== undefined &&
            old.parents.length === tip.parents.length &&
            old.parents.every((parent, i) => tip.parents[i] === parent);
        if (move.kind === "rewritten" && newAdded.length === 1 && newAdded[0] === to && sameParents) {
            return story("amend", "amend", "danger", { new: commitToken(to), old: commitToken(from), branch });
        }

        if (tip && tip.parents.length > 1 && added.has(to)) {
            const second = tip.parents[1]!;
            const ownBranch = after.head.kind === "branch" ? after.head.name : undefined;
            if (tip.parents.length > 2) {
                return story("merge", "merge.octopus", "success", {
                    commit: commitToken(to),
                    count: countToken(tip.parents.length),
                    branch,
                });
            }
            return story("merge", "merge", "success", {
                commit: commitToken(to),
                source: refToken(after, second, ownBranch),
                branch,
                first: commitToken(tip.parents[0]!),
                second: commitToken(second),
            });
        }

        const lost = new Set(diff.lost);
        const picking =
            ran(ctx, "cherry-pick") || before.operation === "cherry-pick" || after.operation === "cherry-pick";
        // Copies of commits that are still there look like a cherry-pick by an alias, but a commit
        // the player typed by hand only happens to repeat another one, and so does a second revert
        // of the same commit (same subject, same patch as the first revert).
        const copiesOfLiving =
            !ran(ctx, "commit") &&
            !ran(ctx, "revert") &&
            move.kind === "forward" &&
            newAdded.every(id => diff.copies[id] !== undefined && !lost.has(diff.copies[id]!));
        if (picking || copiesOfLiving) {
            if (newAdded.length > 1) {
                return story("cherryPick", "cherryPick.other", "success", {
                    count: countToken(newAdded.length),
                    branch,
                });
            }
            const source = diff.copies[to] ?? positionalCommit(ctx, "cherry-pick");
            if (source === null)
                return story("cherryPick", "cherryPick.unknown", "success", { commit: commitToken(to), branch });
            return story("cherryPick", "cherryPick.one", "success", {
                source: commitToken(source),
                commit: commitToken(to),
                branch,
            });
        }

        const reverting =
            ran(ctx, "revert") ||
            before.operation === "revert" ||
            after.operation === "revert" ||
            newAdded.every(id => isRevertSubject(after.commits[id]?.message ?? ""));
        if (reverting) {
            if (newAdded.length > 1) {
                return story("revert", "revert.other", "success", { count: countToken(newAdded.length), branch });
            }
            const source = revertedCommit(ctx, to) ?? positionalCommit(ctx, "revert");
            if (source === null)
                return story("revert", "revert.unknown", "success", { commit: commitToken(to), branch });
            return story("revert", "revert.one", "success", { source: commitToken(source), commit: commitToken(to) });
        }

        if (inRebase && after.head.kind === "detached") {
            return story("detachedCommit", "detachedCommit.rebase", "success", {
                commit: commitToken(to),
                command: codeToken("git rebase --continue"),
            });
        }
        if (move.kind === "rewritten" && newAdded.some(id => diff.copies[id] !== undefined)) {
            return rebaseStory(ctx, { ...move, to });
        }
        if (move.kind === "forward") {
            if (after.head.kind === "detached") {
                return story("detachedCommit", `detachedCommit.${plural(newAdded.length)}`, "success", {
                    commit: commitToken(to),
                    count: countToken(newAdded.length),
                    command: codeToken("git switch -c <name>"),
                });
            }
            return story("commit", `commit.${plural(newAdded.length)}`, "success", {
                commit: commitToken(to),
                count: countToken(newAdded.length),
                branch,
                from: commitToken(from),
                to: commitToken(to),
            });
        }
        return story("commit", "commit.rewritten", "success", {
            commit: commitToken(to),
            branch,
            from: commitToken(from),
        });
    }

    // No new commits. A rebase that finishes here moves its branch onto copies made in earlier steps
    // (after a conflict or an edit stop), or onto nothing at all when every commit was dropped.
    if (rebasing || (before.operation === "rebase" && !ran(ctx, "reset"))) {
        const ownBranch = after.head.kind === "branch" ? after.head.name : null;
        const { replayed } = replayedLine(ctx, move, ownBranch);
        // A branch with no commits of its own just catches up: that is a fast-forward, not a rewrite.
        if (move.kind === "forward" && replayed.length === 0 && after.operation === null && move.name !== "HEAD") {
            return story("fastForward", "fastForward", "success", {
                branch,
                from: commitToken(from),
                to: commitToken(to),
            });
        }
        return rebaseStory(ctx, { ...move, to });
    }
    if (ran(ctx, "reset")) return resetStory(ctx, { ...move, from, to });
    // A detached HEAD that went somewhere else without new commits is a checkout, told by the HEAD story.
    if (move.name === "HEAD") return null;
    if (move.kind === "forward") {
        return story("fastForward", "fastForward", "success", { branch, from: commitToken(from), to: commitToken(to) });
    }
    return resetStory(ctx, { ...move, from, to });
}

/** `git branch -m`: a label changed its name. HEAD follows a renamed checked-out branch, so this comes first. */
function renameStory(ctx: Context): Story | null {
    const rename = ctx.diff.renamed[0];
    if (!rename) return null;
    return story("branchRename", "branchRename", "info", {
        old: branchToken(rename.from),
        new: branchToken(rename.to),
        commit: commitToken(rename.id),
    });
}

/** HEAD went to another branch, or onto a bare commit. */
function headStory(ctx: Context): Story | null {
    const { before, after, diff } = ctx;
    const head = diff.head;
    if (head === null) return null;
    const bisecting = ran(ctx, "bisect") || after.operation === "bisect";
    // Commits only the old HEAD reached are left behind when a detached HEAD goes elsewhere. Git
    // warns about exactly these: no branch leads to them any more, only the reflog does.
    const startedAt = before.head.id;
    const leftBehind = startedAt === null ? [] : diff.lost.filter(id => ctx.ancestry.reachable(startedAt).has(id));
    const lostParams = (): Record<string, ExplainToken> => ({
        count: countToken(leftBehind.length),
        commit: commitToken(leftBehind[leftBehind.length - 1]!),
    });

    if (after.head.kind === "detached") {
        const commit = commitToken(after.head.id);
        if (bisecting) {
            return story("detach", "detach.bisect", "info", {
                commit,
                first: codeToken("git bisect good"),
                second: codeToken("git bisect bad"),
            });
        }
        // `git rebase -i` stopped for an `edit` right on the commit HEAD was already on.
        if (after.operation === "rebase") {
            return story("rebase", "rebase.paused", "info", {
                commit,
                command: codeToken("git rebase --continue"),
            });
        }
        if (before.head.kind === "detached") {
            const params = { from: commitToken(before.head.id), to: commit };
            if (leftBehind.length === 0) return story("detach", "detach.move", "info", params);
            return story("detach", `detach.move.lost.${plural(leftBehind.length)}`, "danger", {
                ...params,
                ...lostParams(),
            });
        }
        return story("detach", "detach", "info", { commit });
    }
    // An unborn branch that was born onto history that already existed (`git switch main` after a
    // fetch) did not switch, but it is a new label all the same.
    const born = before.head.kind === "branch" && before.head.id === null && after.head.id !== null;
    if (!head.switched && !born) return null;

    const name = after.head.name;
    const branch = branchToken(name);
    if (after.head.id === null) return story("switch", "switch.unborn", "info", { branch });
    const commit = commitToken(after.head.id);
    const own = diff.branches.find(move => move.name === name);
    if (own?.kind === "created") return story("createSwitch", "createSwitch", "info", { branch, commit });
    if (own && own.from !== null) {
        return story("switch", "switch.forced", "info", { branch, from: commitToken(own.from), to: commit });
    }
    if (leftBehind.length > 0) {
        return story("switch", `switch.lost.${plural(leftBehind.length)}`, "danger", { branch, ...lostParams() });
    }
    if (before.head.id === after.head.id) return story("switch", "switch.same", "info", { branch, commit });
    return story("switch", "switch", "info", { branch, commit });
}

function pushStory(ctx: Context, moves: RefMove[]): Story {
    const living = moves.filter(move => move.to !== null);
    if (living.length > 1) return story("push", "push.many", "success", { count: countToken(living.length) });
    const move = living[0] ?? moves[0]!;
    const remote = remoteToken(move.name);
    if (move.to === null) return story("push", "push.delete", "info", { remote });
    const suffix = move.name.slice(move.name.indexOf("/") + 1);
    const branch =
        ctx.after.branches[suffix] === move.to
            ? branchToken(suffix)
            : ctx.after.head.id === move.to
              ? headToken(ctx)
              : refToken(ctx.after, move.to);
    const to = commitToken(move.to);
    if (move.from === null) return story("push", "push.new", "success", { branch, remote, to });
    const from = commitToken(move.from);
    if (move.kind === "forward") return story("push", "push", "success", { branch, remote, from, to });
    return story("push", "push.force", "danger", { branch, remote, from, to });
}

function fetchStory(ctx: Context, moves: RefMove[]): Story {
    const living = moves.filter(move => move.to !== null);
    if (living.length === 0) return story("fetch", "fetch.pruned", "info", { remote: remoteToken(moves[0]!.name) });
    const headBranch = ctx.after.head.kind === "branch" ? ctx.after.head.name : null;
    const move = living.find(m => tracks(m.name, headBranch)) ?? living[0]!;
    const count = ctx.diff.added.length;
    return story("fetch", count === 0 ? "fetch.none" : `fetch.${plural(count)}`, "info", {
        count: countToken(count),
        remote: remoteToken(move.name),
        to: commitToken(move.to!),
    });
}

/** Refs that are not where you work: other branches, remote-tracking branches, tags. */
function refStory(ctx: Context): Story | null {
    const { after, diff } = ctx;
    const lost = diff.lost.length;

    const created = diff.branches.find(move => move.kind === "created");
    if (created?.to) {
        return story("branchCreate", "branchCreate", "info", {
            branch: branchToken(created.name),
            commit: commitToken(created.to),
        });
    }
    const deleted = diff.branches.find(move => move.kind === "deleted");
    if (deleted?.from) {
        const branch = branchToken(deleted.name);
        if (lost === 0)
            return story("branchDelete", "branchDelete", "info", { branch, commit: commitToken(deleted.from) });
        return story("branchDelete", `branchDelete.lost.${plural(lost)}`, "danger", {
            branch,
            count: countToken(lost),
            commit: commitToken(diff.lost[diff.lost.length - 1]!),
        });
    }
    const moved = diff.branches.find(move => move.from !== null && move.to !== null);
    if (moved?.from && moved.to) {
        const params = {
            branch: branchToken(moved.name),
            from: commitToken(moved.from),
            to: commitToken(moved.to),
            count: countToken(lost),
        };
        if (lost === 0) return story("branchForce", "branchForce", "info", params);
        return story("branchForce", `branchForce.lost.${plural(lost)}`, "danger", params);
    }

    const remotes = diff.remoteBranches;
    if (remotes.length > 0) {
        // `git remote rename` / `remove` rewrite remote-tracking branches without talking to the remote.
        if (ran(ctx, "remote")) return story("other", "other.remoteConfig", "info");
        if (ran(ctx, "push")) return pushStory(ctx, remotes);
        const fetching = ran(ctx, "fetch") || ran(ctx, "pull");
        const living = remotes.filter(move => move.to !== null);
        if (living.length === 0 && !fetching) {
            // `git branch -dr origin/x`: only the local copy of the label goes.
            return story("branchDelete", "branchDelete.remote", "info", { remote: remoteToken(remotes[0]!.name) });
        }
        const tips = new Set([...Object.values(after.branches), ...(after.head.id === null ? [] : [after.head.id])]);
        const pushing =
            !fetching && diff.added.length === 0 && living.length > 0 && living.every(move => tips.has(move.to!));
        return pushing ? pushStory(ctx, remotes) : fetchStory(ctx, remotes);
    }

    const tag = diff.tags[0];
    if (tag) {
        const name: ExplainToken = { type: "tag", name: tag.name };
        if (tag.from === null)
            return story("tagCreate", "tagCreate", "info", { tag: name, commit: commitToken(tag.to!) });
        if (tag.to === null) {
            if (lost === 0)
                return story("tagDelete", "tagDelete", "info", { tag: name, commit: commitToken(tag.from) });
            return story("tagDelete", `tagDelete.lost.${plural(lost)}`, "danger", {
                tag: name,
                count: countToken(lost),
                commit: commitToken(diff.lost[diff.lost.length - 1]!),
            });
        }
        return story("tagCreate", "tagCreate.moved", "info", {
            tag: name,
            from: commitToken(tag.from),
            to: commitToken(tag.to),
        });
    }

    return null;
}

function stashStory(ctx: Context): Story | null {
    const { diff } = ctx;
    if (diff.stash > 0) return story("stashPush", "stashPush", "info", { command: codeToken("git stash pop") });
    if (diff.stash < 0) {
        if (diff.workChanged) return story("stashPop", "stashPop", "info");
        const count = -diff.stash;
        return story("other", `stashDrop.${plural(count)}`, "danger", { count: countToken(count) });
    }
    if (diff.workChanged && ran(ctx, "stash")) return story("stashPop", "stashPop.apply", "info");
    return null;
}

/** An operation that started without moving anything yet. */
function operationStory(ctx: Context): Story | null {
    const { diff, after } = ctx;
    if (diff.operation === null || after.operation === null) return null;
    // Only a bisect that was not running before has started; it also shows again when another
    // operation on top of it ends.
    if (after.operation === "bisect") {
        return diff.operation.before === null ? story("other", "other.bisectStart", "info") : null;
    }
    if (after.operation === "merge")
        return story("merge", "merge.pending", "info", { command: codeToken("git commit") });
    // `git revert --no-commit`: the undo is staged, the commit is up to you.
    if (after.operation === "revert" && after.work.staged.length > 0)
        return story("revert", "revert.pending", "info", { command: codeToken("git commit") });
    return null;
}

/**
 * Conflicts that ended in this step while the operation went on (or there was none, as after a
 * conflicting `git stash pop`). `git add` marks a conflict resolved, which stages the path even when
 * the resolution matches HEAD and the path shows up in no other list; `git reset`, `git restore` or
 * `git checkout` throw the conflicted version away instead.
 */
function resolvedConflicts(ctx: Context): { staged: string[]; discarded: string[] } {
    const { before, after, diff } = ctx;
    if (diff.operation !== null || onlyOtherPrograms(ctx)) return { staged: [], discarded: [] };
    const conflictedNow = new Set(after.work.conflicted);
    const dirtyNow = new Set([...after.work.modified, ...after.work.untracked]);
    const resolved = before.work.conflicted.filter(path => !conflictedNow.has(path) && !dirtyNow.has(path));
    return resetsIndex(ctx) ? { staged: [], discarded: resolved } : { staged: resolved, discarded: [] };
}

/** The line ran commands, and none of them was Git: the staging area cannot have changed. */
const onlyOtherPrograms = (ctx: Context): boolean =>
    ctx.cmd.commands.length > 0 && ctx.cmd.commands.every(command => command.program !== "git");

/** Commands that put a committed version back into the index, throwing a conflicted version away. */
const resetsIndex = (ctx: Context): boolean => ["reset", "restore", "checkout"].some(sub => ran(ctx, sub));

/**
 * Commands that write a committed or staged version over files in the working tree. `git reset`
 * without `--hard`, `--merge` or `--keep`, and `git restore --staged`, only touch the index.
 */
const overwritesFiles = (ctx: Context): boolean =>
    ctx.cmd.commands.some(command => {
        if (command.program !== "git") return false;
        const has = (...flags: string[]): boolean => flags.some(flag => command.flags.has(flag));
        if (command.sub === "reset") return has("hard", "merge", "keep");
        if (command.sub === "restore") return !has("staged", "S") || has("worktree", "W");
        return command.sub === "checkout";
    });

/**
 * Untracked files the step left on disk as they were. The copy of a staged removal
 * (`git rm --cached`) loses nothing when `git add` or `git restore --staged` tracks it again.
 */
const keptOnDisk = (ctx: Context): Set<string> => new Set(overwritesFiles(ctx) ? [] : ctx.before.work.untracked);

/**
 * What the hunk picker did, when the line ran it: `git add -p` stages, `git reset -p` and
 * `git restore -p --staged` unstage, `git restore -p` discards from the working tree.
 */
function patchMode(ctx: Context): "stage" | "unstage" | "discard" | null {
    for (const command of ctx.cmd.commands) {
        if (command.program !== "git" || !(command.flags.has("p") || command.flags.has("patch"))) continue;
        if (command.sub === "add") return "stage";
        if (command.sub === "reset") return "unstage";
        if (command.sub === "restore") {
            return command.flags.has("staged") || command.flags.has("S") ? "unstage" : "discard";
        }
    }
    return null;
}

/**
 * Untracked files that `git clean` or `rm` deleted: untracked before, and in no list afterwards.
 * Editing `.gitignore` takes paths off the untracked list too, but leaves the files where they are.
 * The untracked copy of a staged removal is no such file: the commit before still has it.
 */
function deletedUntracked(ctx: Context): string[] {
    const { before, after } = ctx;
    if (!ran(ctx, "clean") && !ctx.cmd.commands.some(command => command.program === "rm")) return [];
    const stagedBefore = new Set(before.work.staged);
    const listed = new Set([
        ...after.work.staged,
        ...after.work.modified,
        ...after.work.untracked,
        ...after.work.conflicted,
    ]);
    return before.work.untracked.filter(path => !stagedBefore.has(path) && !listed.has(path));
}

/**
 * Paths staged in this step: newly staged, staged again after another edit, resolved, or whose
 * staged change became a removal (`git rm --cached` of a path that already had a staged edit).
 */
function stagedInStep(ctx: Context): string[] {
    const { before, after, diff } = ctx;
    // Only Git changes the staging area: `rm` of the untracked copy of a path whose removal is
    // staged cleans the working tree, but stages nothing.
    if (onlyOtherPrograms(ctx)) return diff.work.staged;
    const stagedNow = new Set(after.work.staged);
    // A path already staged once and now staged again moves from the "changed" column into the
    // index. Restoring the staged version over the file (`git restore`, `git checkout --`) or
    // deleting the file (`git clean`) clears that column too, but stages nothing.
    const writesFiles = overwritesFiles(ctx) || ran(ctx, "clean");
    const restaged = writesFiles ? [] : diff.work.cleaned.filter(path => stagedNow.has(path));
    // Staged and untracked at once is a staged removal whose file is still on disk.
    const removalBefore = new Set(before.work.staged.filter(path => before.work.untracked.includes(path)));
    const removals = after.work.staged.filter(path => after.work.untracked.includes(path) && !removalBefore.has(path));
    return [...new Set([...diff.work.staged, ...restaged, ...removals, ...resolvedConflicts(ctx).staged])].sort();
}

/**
 * Paths that appeared in the working directory in this step: untracked now, unknown to Git and to
 * the working tree before, and not left behind by a command that moved HEAD. A file that only
 * became untracked (`git rm --cached`, unstaging a new file, a mixed reset) was there all along.
 */
function createdPaths(ctx: Context, paths: string[]): string[] {
    const { before, after } = ctx;
    if (before.head.id !== after.head.id) return [];
    const untracked = new Set(after.work.untracked);
    const stagedNow = new Set(after.work.staged);
    const known = new Set([
        ...before.work.staged,
        ...before.work.modified,
        ...before.work.untracked,
        ...before.work.conflicted,
    ]);
    return paths.filter(path => untracked.has(path) && !stagedNow.has(path) && !known.has(path));
}

/**
 * The hunk picker can stage, unstage or discard part of a file, which the path lists cannot show:
 * a file that stays partly staged, or stays changed, looks the same before and after. Told by what
 * the picker does, when some file is left where such a change hides.
 */
function patchStory(ctx: Context): Story | null {
    const mode = patchMode(ctx);
    if (mode === null) return null;
    const { staged, modified } = ctx.after.work;
    const changedNow = new Set(modified);
    // Staging or unstaging part of a file leaves no trace on a file with changes on both sides.
    const hidden = mode === "discard" ? modified : staged.filter(path => changedNow.has(path));
    if (hidden.length === 0) return null;
    return story(mode, `patch.${mode}`, mode === "discard" ? "danger" : "info", {
        command: codeToken(ctx.cmd.display),
    });
}

function workStory(ctx: Context): Story | null {
    const { before, after, diff } = ctx;
    const { unstaged, changed, cleaned } = diff.work;
    const stagedNow = new Set(after.work.staged);
    const newlyStaged = stagedInStep(ctx);
    const isGit = ctx.cmd.commands.some(c => c.program === "git");

    const files = (paths: string[]): Record<string, ExplainToken> => ({
        count: countToken(paths.length),
        file: { type: "file", path: paths[0]! },
    });

    if (newlyStaged.length > 0) {
        // `git rm` stages a removal, not the file: the next commit no longer has it. After
        // `git rm --cached` the path is staged and untracked at once, which only a removal can be.
        const removedNow = new Set([...(after.work.removed ?? []), ...after.work.untracked]);
        const removal =
            newlyStaged.every(path => removedNow.has(path)) || (ctx.cmd.commands.length === 1 && ran(ctx, "rm"));
        const key = removal ? `stage.removed.${plural(newlyStaged.length)}` : `stage.${plural(newlyStaged.length)}`;
        return story("stage", key, "info", files(newlyStaged));
    }

    // Unstaging keeps the change in the file; a path that leaves the index and is clean afterwards
    // lost its change (`git reset --hard`, `git restore --staged --worktree`), and so did one whose
    // staged version was written back over the file (`git restore`, `git checkout --`). A staged
    // removal whose file was still on disk (`git rm --cached`) loses nothing when it is tracked again.
    const dirtyNow = new Set([...after.work.modified, ...after.work.untracked]);
    const kept = keptOnDisk(ctx);
    const overwrites = overwritesFiles(ctx);
    const deleted = deletedUntracked(ctx);
    const thrownAway = [
        ...new Set([
            ...cleaned.filter(
                path =>
                    (overwrites || !stagedNow.has(path)) &&
                    !deleted.includes(path) &&
                    !(kept.has(path) && unstaged.includes(path)),
            ),
            ...unstaged.filter(path => !dirtyNow.has(path) && !kept.has(path)),
            ...resolvedConflicts(ctx).discarded,
        ]),
    ].sort();
    if (thrownAway.length > 0 && isGit)
        return story("discard", `discard.${plural(thrownAway.length)}`, "danger", files(thrownAway));
    // Git never had a copy of an untracked file, so nothing brings a deleted one back.
    if (deleted.length > 0)
        return story(isGit ? "discard" : "worktree", `deleted.${plural(deleted.length)}`, "danger", files(deleted));

    if (unstaged.length > 0) {
        // Unstaging a removal puts the file back into the next commit, but not back on disk. A
        // path that was staged and untracked at once was a removal whose file stayed on disk.
        const removedBefore = new Set(before.work.removed ?? []);
        const onDiskBefore = new Set(before.work.untracked);
        const count = plural(unstaged.length);
        if (unstaged.every(path => removedBefore.has(path) && !onDiskBefore.has(path)))
            return story("unstage", `unstage.removed.${count}`, "info", files(unstaged));
        if (unstaged.every(path => onDiskBefore.has(path)))
            return story("unstage", `unstage.tracked.${count}`, "info", files(unstaged));
        return story("unstage", `unstage.${count}`, "info", files(unstaged));
    }
    const patched = patchStory(ctx);
    if (patched) return patched;
    const touched = [...new Set([...changed, ...cleaned])].sort();
    // Only new files: Git sees them, but does not track them until they are staged.
    if (touched.length > 0 && createdPaths(ctx, touched).length === touched.length)
        return story("worktree", `worktree.new.${plural(touched.length)}`, "info", files(touched));
    if (touched.length > 0) return story("worktree", `worktree.${plural(touched.length)}`, "info", files(touched));
    return null;
}

/**
 * `cd` moved the terminal: Git commands now work on whatever repository holds the new folder. A
 * folder below the current one is inside the repository the terminal was in, or is the one a
 * clone just made; `..`, `~` and absolute paths can lead anywhere.
 */
function cdStory(ctx: Context, cd: CommandWords): Story {
    const target = cd.positional[0] ?? "~";
    const folder: ExplainToken = { type: "file", path: target.replace(/(.)\/+$/, "$1") };
    if (!ctx.after.initialized) return story("other", "cd.noRepo", "info", { folder, command: codeToken("git init") });
    const parts = target.split("/").filter(part => part !== "" && part !== ".");
    const below = !/^[~/]/.test(target) && parts.length > 0 && !parts.includes("..");
    return story("other", below ? "cd" : "cd.moved", "info", { folder });
}

/** Nothing changed: a command that only looks, a no-op, or a file edit Git's summary cannot see. */
function quietStory(ctx: Context): Story {
    const command = codeToken(ctx.cmd.display);
    const commands = ctx.cmd.commands;
    // Where the terminal is matters more than a look or a new folder in the same line.
    const cd = [...commands].reverse().find(c => c.program === "cd");
    if (cd && commands.every(c => c.program !== "git" || isLooking(c))) return cdStory(ctx, cd);
    const looking = commands.length > 0 && commands.every(isLooking);
    if (looking) return story("readOnly", "readOnly", "neutral", { command });
    if (commands.some(c => c.program !== "git" && c.program !== "cd" && !LOOKING_PROGRAMS.has(c.program))) {
        return story("worktree", "worktree.unchanged", "neutral", { command });
    }
    return story("readOnly", "readOnly.noop", "neutral", { command });
}

function classify(ctx: Context, failed: boolean): Story {
    const { diff } = ctx;
    const nothingChanged = !diff.graphChanged && !diff.workChanged && diff.stash === 0 && diff.operation === null;
    // No command to name (an empty line, or a caller that only has the two snapshots).
    if (nothingChanged && ctx.cmd.commands.length === 0) return story("readOnly", "readOnly.nothing", "neutral");
    if (failed && nothingChanged) return story("failed", "failed", "danger", { command: codeToken(ctx.cmd.display) });

    if (diff.initialized) {
        const created = initStory(ctx);
        if (created) return created;
    }

    const stories: ((ctx: Context) => Story | null)[] = [
        conflictStory,
        emptyStopStory,
        rebaseTodoStory,
        abortStory,
        tipStory,
        renameStory,
        headStory,
        refStory,
        stashStory,
        operationStory,
        workStory,
    ];
    for (const tell of stories) {
        const told = tell(ctx);
        if (told) return told;
    }
    if (nothingChanged) return quietStory(ctx);
    return story("other", "other", "info");
}

// ── Chips ────────────────────────────────────────────────────────────────────────────────────

/** Every structural change, in the order the graph animates them: commits, refs, HEAD, files. */
function buildChips(ctx: Context, kind: ExplainKind): ExplainChip[] {
    const { before, diff } = ctx;
    const chips: ExplainChip[] = [];
    for (const id of diff.added) {
        const copyOf = diff.copies[id];
        chips.push(copyOf !== undefined ? { type: "newCommit", id, copyOf } : { type: "newCommit", id });
    }
    for (const id of diff.lost) chips.push({ type: "lostCommit", id });
    for (const move of diff.branches) chips.push({ type: "branch", move });
    for (const rename of diff.renamed) chips.push({ type: "renamed", ...rename });
    for (const move of diff.remoteBranches) chips.push({ type: "remote", move });
    for (const move of diff.tags) chips.push({ type: "tag", move });
    if (diff.head) chips.push({ type: "head", from: diff.head.before, to: diff.head.after });
    const staged = stagedInStep(ctx);
    if (staged.length > 0) chips.push({ type: "staged", paths: staged });
    // Files a new commit took along left the staging area by being committed, not unstaged. A file
    // that went from the working tree into the staging area, or back out of it, did not change on
    // disk, and neither did one `git rm --cached` only stopped tracking, nor any file the hunk
    // picker staged or unstaged parts of.
    const committed = diff.added.length > 0;
    const { unstaged } = diff.work;
    if (unstaged.length > 0 && !committed) chips.push({ type: "unstaged", paths: unstaged });
    const mode = patchMode(ctx);
    const indexOnly = mode === "stage" || mode === "unstage";
    const stagedHere = new Set(staged);
    const kept = keptOnDisk(ctx);
    const cleaned = committed
        ? []
        : [
              ...diff.work.cleaned.filter(
                  path => !stagedHere.has(path) && !(kept.has(path) && unstaged.includes(path)),
              ),
              ...resolvedConflicts(ctx).discarded,
          ];
    const untrackedNow = new Set(ctx.after.work.untracked);
    const changed = diff.work.changed.filter(
        path => !unstaged.includes(path) && !(stagedHere.has(path) && untrackedNow.has(path)),
    );
    const touched = indexOnly ? [] : [...new Set([...changed, ...cleaned])].sort();
    const created = createdPaths(ctx, touched);
    const worktree = touched.filter(path => !created.includes(path));
    if (created.length > 0) chips.push({ type: "created", paths: created });
    if (worktree.length > 0) chips.push({ type: "worktree", paths: worktree });
    if (diff.stash !== 0) chips.push({ type: "stash", delta: diff.stash });
    const conflictsChanged =
        diff.conflicts.length !== before.work.conflicted.length ||
        diff.conflicts.some(path => !before.work.conflicted.includes(path));
    if (diff.conflicts.length > 0 && (conflictsChanged || kind === "conflict")) {
        chips.push({ type: "conflict", paths: diff.conflicts });
    }
    return chips;
}

/** The one-sentence story of a step, plus every change it made, for the graph's explain mode. */
export function explainStep(input: ExplainInput): Explanation {
    const ctx: Context = {
        before: input.before,
        after: input.after,
        diff: input.diff,
        cmd: parseCommandLine(input.command),
        ancestry: unionAncestry(input.before, input.after),
    };
    const told = classify(ctx, input.failed);
    return { ...told, chips: buildChips(ctx, told.kind) };
}
