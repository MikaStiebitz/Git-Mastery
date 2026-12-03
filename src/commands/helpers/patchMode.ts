import type { CommandContext } from "../base/Command";
import { OPEN_PATCH_MARKER, PATCH_MODES, type PatchModeId } from "~/models/git/patch";
import { matchPathspec, toRepoPath } from "./gitFormat";

/**
 * The command line as the player could have typed it, quoting any argument a shell would split, so
 * that reading it back (for the level check) gives the same arguments.
 */
export function patchCommandLine(base: string, args: readonly string[]): string {
    const quoted = args.map(arg => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, "'\\''")}'`));
    return [base, ...quoted].join(" ");
}

/**
 * Start `git add -p`, `git reset -p` or `git restore -p`.
 *
 * Returns what the terminal prints before the first hunk, followed by OPEN_PATCH_MARKER when there
 * is something to ask about; the hunk picker takes it from there and answers the session through
 * GitRepository.finishPatchSession(). With nothing to ask about it prints what Git prints and stops.
 */
export function startPatchSession(
    context: CommandContext,
    mode: PatchModeId,
    pathspecs: string[],
    command: string,
    sourceId?: string | null,
): string[] {
    const repo = context.gitRepository;

    let paths: Set<string> | undefined;
    if (pathspecs.length > 0) {
        const headId = repo.getHeadCommitId();
        const candidates = new Set([
            ...Object.keys(repo.getIndex()),
            ...repo.getUnmergedPaths(),
            ...Object.keys(repo.readWorkingTree()),
            ...Object.keys(headId ? repo.treeOf(headId) : {}),
        ]);
        paths = new Set();
        for (const spec of pathspecs) {
            if (toRepoPath(context, spec) === null) {
                return [`fatal: ${spec}: '${spec}' is outside repository at '${repo.getRepositoryRoot()}'`];
            }
            for (const path of matchPathspec(context, spec, candidates)) paths.add(path);
        }
    }

    const unmerged = repo.getUnmergedPaths();
    // Reading the working tree starts with an index refresh, which names every unmerged path.
    const preface = PATCH_MODES[mode].refreshFirst ? unmerged.map(path => `${path}: needs merge`) : [];

    const files = repo.patchFiles(mode, paths, sourceId);
    if (files.length === 0) {
        // An unmerged path the pathspec reaches counts as a file for Git, so it stays quiet then.
        const reachedUnmerged = unmerged.some(path => !paths || paths.has(path));
        return reachedUnmerged ? preface : [...preface, "No changes."];
    }

    repo.beginPatchSession({ mode, command, files });
    return [...preface, OPEN_PATCH_MARKER];
}
