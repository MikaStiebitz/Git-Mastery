import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";
import type { Tree } from "~/models/GitRepository";
import { unknownFlagError } from "../base/GitErrors";
import { matchPathspec, requireRepository } from "../helpers/gitFormat";
import { patchCommandLine, startPatchSession } from "../helpers/patchMode";

export class RestoreCommand implements Command {
    name = "git restore";
    description = "Restore working tree files";
    usage = "git restore [<options>] [--source=<tree>] [--staged] [--worktree] [--] <pathspec>...";
    examples = [
        "git restore file.txt",
        "git restore --staged file.txt",
        "git restore --staged --worktree file.txt",
        "git restore -p",
        "git restore --source=HEAD~2 file.txt",
        "git restore .",
        "git restore --theirs conflicted.txt",
    ];
    includeInTabCompletion = true;
    supportsFileCompletion = true;

    /** Flag semantics for this command (see FlagSpec). */
    flagSpec: FlagSpec = {
        boolean: [
            "staged",
            "S",
            "worktree",
            "W",
            "p",
            "patch",
            "q",
            "quiet",
            "ours",
            "theirs",
            "merge",
            "m",
            "overlay",
            "no-overlay",
            "ignore-unmerged",
        ],
        value: ["s", "source"],
    };

    execute(args: CommandArgs, context: CommandContext): string[] {
        const notRepo = requireRepository(context);
        if (notRepo) return notRepo;
        const repo = context.gitRepository;

        const unknownFlag = args.unknownFlags?.[0];
        if (unknownFlag !== undefined) return unknownFlagError(unknownFlag, this.usage);

        const flags = args.flags;
        const staged = flags.staged !== undefined || flags.S !== undefined;
        const worktree = flags.worktree !== undefined || flags.W !== undefined || !staged;
        const side = flags.ours !== undefined ? "ours" : flags.theirs !== undefined ? "theirs" : null;

        // Source: --source, else HEAD for --staged, else the index.
        const sourceSpec =
            typeof flags.source === "string" ? flags.source : typeof flags.s === "string" ? flags.s : undefined;

        if (flags.p !== undefined || flags.patch !== undefined) {
            return this.restorePatch(context, args, staged, worktree, sourceSpec);
        }
        if (args.positionalArgs.length === 0) return ["fatal: you must specify path(s) to restore"];
        let source: Tree;
        if (sourceSpec !== undefined) {
            const id = repo.resolveCommit(sourceSpec);
            if (!id) return [`fatal: could not resolve ${sourceSpec}`];
            source = repo.treeOf(id);
        } else if (staged) {
            if (repo.getHeadCommitId() === null) return ["fatal: could not resolve HEAD"];
            source = repo.getHeadTree();
        } else {
            source = repo.getIndex();
        }

        const index = repo.getIndex();
        const unmergedPaths = repo.getUnmergedPaths();
        const candidates = new Set([...Object.keys(source), ...Object.keys(index), ...unmergedPaths]);

        const paths = new Set<string>();
        for (const spec of args.positionalArgs) {
            const matched = matchPathspec(context, spec, candidates);
            if (matched.length === 0) return [`error: pathspec '${spec}' did not match any file(s) known to git`];
            matched.forEach(p => paths.add(p));
        }

        for (const path of paths) {
            const conflict = repo.getUnmergedEntry(path);
            if (conflict && worktree && !staged && sourceSpec === undefined) {
                if (!side) {
                    if (flags["ignore-unmerged"] !== undefined) continue;
                    return [`error: path '${path}' is unmerged`];
                }
                const content = conflict[side];
                if (content === undefined)
                    return [`error: path '${path}' does not have ${side === "ours" ? "our" : "their"} version`];
                context.fileSystem.writeFile(repo.toFsPath(path), content);
                continue;
            }

            // Without the overlay mode, a path missing from the source is removed — but untracked
            // files are never touched by a worktree restore from the index.
            const tracked = path in index || path in source;
            if (!tracked) continue;

            if (staged) {
                if (sourceSpec !== undefined) {
                    const id = repo.resolveCommit(sourceSpec)!;
                    repo.unstagePath(path, id);
                } else {
                    repo.unstagePath(path);
                }
            }
            if (worktree) repo.restoreWorkingPath(path, source);
        }

        return [];
    }

    /**
     * `git restore -p`: pick hunks to throw away. From the working tree (back to the index, or to
     * HEAD with --source=HEAD), or with --staged out of the index, which asks "Unstage this hunk"
     * just like `git reset -p`.
     */
    private restorePatch(
        context: CommandContext,
        args: CommandArgs,
        staged: boolean,
        worktree: boolean,
        sourceSpec: string | undefined,
    ): string[] {
        const repo = context.gitRepository;
        const command = patchCommandLine("git restore", args.args);
        const source = sourceSpec ?? (staged ? "HEAD" : undefined);
        if (source !== undefined && !repo.resolveCommit(source)) {
            return [source === "HEAD" ? "fatal: could not resolve HEAD" : `fatal: could not resolve ${source}`];
        }
        // Git only words its questions "Unstage" / "Discard … from worktree" for HEAD and the index;
        // other sources, and both sides at once, ask different questions the simulator leaves out.
        if ((source !== undefined && source !== "HEAD") || (staged && worktree)) {
            return [`error: '${command}' is not available here; use 'git restore -p' or 'git restore -p --staged'.`];
        }
        if (staged) return startPatchSession(context, "reset", args.positionalArgs, command);
        return startPatchSession(
            context,
            "restore",
            args.positionalArgs,
            command,
            source === "HEAD" ? repo.getHeadCommitId() : undefined,
        );
    }
}
