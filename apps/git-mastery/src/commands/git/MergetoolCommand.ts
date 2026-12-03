import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";
import type { GitRepository } from "~/models/GitRepository";
import { hint, unknownFlagError } from "../base/GitErrors";
import { matchPathspec, requireRepository, toRepoPath } from "../helpers/gitFormat";

/** Marker line asking the terminal to open the conflict editor on a path (repository-relative). */
export const OPEN_MERGETOOL_MARKER = "__OPEN_MERGETOOL__:";

/**
 * `git mergetool`: walk the unmerged files one by one in a merge tool.
 *
 * Real Git launches vimdiff, meld or whatever `merge.tool` names; here the tool is the app's own
 * conflict editor. The terminal side is Git's: the list of files, the "Normal merge conflict"
 * block before each one, and once a file is saved resolved it is staged for you — mergetool runs
 * `git add` itself. Like `mergetool.keepBackup=false`, it leaves no `.orig` files behind.
 */
export class MergetoolCommand implements Command {
    name = "git mergetool";
    description = "Run merge conflict resolution tools to resolve merge conflicts";
    usage = "git mergetool [--tool=<tool>] [-y | --[no-]prompt] [<file>...]";
    examples = ["git mergetool", "git mergetool src/config.js"];
    includeInTabCompletion = true;
    supportsFileCompletion = true;

    flagSpec: FlagSpec = {
        boolean: ["y", "no-prompt", "prompt", "g", "gui", "no-gui"],
        value: ["t", "tool"],
    };

    execute(args: CommandArgs, context: CommandContext): string[] {
        const notRepo = requireRepository(context);
        if (notRepo) return notRepo;
        const repo = context.gitRepository;

        const unknownFlag = args.unknownFlags?.[0];
        if (unknownFlag !== undefined) return unknownFlagError(unknownFlag, this.usage);

        let paths = repo.getUnmergedPaths();
        if (args.positionalArgs.length > 0) {
            const matched = new Set<string>();
            for (const spec of args.positionalArgs) {
                if (toRepoPath(context, spec) === null) {
                    return [`fatal: ${spec}: '${spec}' is outside repository at '${repo.getRepositoryRoot()}'`];
                }
                for (const path of matchPathspec(context, spec, paths)) matched.add(path);
            }
            paths = paths.filter(path => matched.has(path));
        }
        if (paths.length === 0) return ["No files need merging"];

        repo.setMergetoolQueue(paths);
        return ["Merging:", ...paths, ...nextMergetoolFile(repo)];
    }
}

/** How mergetool describes one side of a conflict. */
function describeSide(content: string | undefined, hasBase: boolean): string {
    if (content === undefined) return "deleted";
    return hasBase ? "modified file" : "created file";
}

/**
 * Announce the next file in the queue and ask for the editor, or end the run when none is left.
 * Files that were resolved some other way in the meantime are skipped, as Git skips them. A file
 * deleted on one side has no text to merge: Git asks "(m)odified or (d)eleted", which here is
 * answered with `git add` or `git rm`.
 */
export function nextMergetoolFile(repo: GitRepository): string[] {
    const out: string[] = [];
    const queue = [...(repo.getMergetoolQueue() ?? [])];

    while (queue.length > 0) {
        const path = queue[0]!;
        const entry = repo.getUnmergedEntry(path);
        if (!entry) {
            queue.shift();
            continue;
        }

        const hasBase = entry.base !== undefined;
        const local = `  {local}: ${describeSide(entry.ours, hasBase)}`;
        const remote = `  {remote}: ${describeSide(entry.theirs, hasBase)}`;

        if (entry.ours === undefined || entry.theirs === undefined) {
            out.push(
                "",
                `Deleted merge conflict for '${path}':`,
                local,
                remote,
                hint(`Keep the file with 'git add ${path}', or delete it with 'git rm ${path}'.`),
            );
            queue.shift();
            continue;
        }

        repo.setMergetoolQueue(queue);
        out.push("", `Normal merge conflict for '${path}':`, local, remote, `${OPEN_MERGETOOL_MARKER}${path}`);
        return out;
    }

    repo.setMergetoolQueue(null);
    return out;
}

/** The path the conflict editor has open for mergetool, if a run is waiting on it. */
export function currentMergetoolPath(repo: GitRepository): string | null {
    return repo.getMergetoolQueue()?.[0] ?? null;
}

/**
 * The editor was saved with every conflict resolved: mark the file resolved (`git add`) and go on
 * with the next one.
 */
export function mergetoolResolved(repo: GitRepository): string[] {
    const queue = repo.getMergetoolQueue();
    if (!queue) return [];
    repo.stagePath(queue[0]!);
    repo.setMergetoolQueue(queue.slice(1));
    return nextMergetoolFile(repo);
}

/**
 * The editor was closed without saving. Git then asks whether the merge worked and whether to go
 * on; closing the tool is answering no to both, so the run ends and the file stays unmerged.
 */
export function mergetoolAborted(repo: GitRepository): string[] {
    const path = currentMergetoolPath(repo);
    repo.setMergetoolQueue(null);
    if (path === null) return [];
    return [`${path} seems unchanged.`, `merge of ${path} failed`];
}
