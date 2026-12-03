import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";
import { hint, unknownFlagError } from "../base/GitErrors";
import { displayPath, requireRepository, toRepoPath } from "../helpers/gitFormat";

/**
 * `git clean`: delete untracked files — build output, logs, scratch files — that `git status`
 * keeps listing and no `git restore` will ever touch, because Git has no copy of them.
 *
 * Exactly as in Git, it refuses to run without `-n` (show what would go) or `-f` (really delete),
 * leaves untracked directories alone unless `-d` is given, and spares ignored files unless `-x`
 * (everything) or `-X` (only ignored files) asks for them. Nothing it deletes can be recovered.
 */
export class CleanCommand implements Command {
    name = "git clean";
    description = "Remove untracked files from the working tree";
    usage = "git clean [-d] [-f] [-n] [-q] [-x | -X] [--] [<pathspec>...]";
    examples = ["git clean -n", "git clean -f", "git clean -fd", "git clean -ndx", "git clean -fX"];
    includeInTabCompletion = true;
    supportsFileCompletion = true;

    flagSpec: FlagSpec = {
        boolean: ["d", "f", "force", "n", "dry-run", "q", "quiet", "x", "X", "i", "interactive"],
    };

    execute(args: CommandArgs, context: CommandContext): string[] {
        const notRepo = requireRepository(context);
        if (notRepo) return notRepo;
        const unknown = args.unknownFlags?.[0];
        if (unknown !== undefined) return unknownFlagError(unknown, this.usage);

        const repo = context.gitRepository;
        const has = (...names: string[]) => names.some(name => args.flags[name] !== undefined);
        const dryRun = has("n", "dry-run");
        const force = has("f", "force");
        const quiet = has("q", "quiet");
        const directories = has("d");
        const all = has("x");
        const onlyIgnored = has("X");

        if (has("i", "interactive")) {
            return [
                "fatal: interactive clean is not available in this terminal",
                hint("Run 'git clean -n' to see what would be removed, then 'git clean -f' to remove it."),
            ];
        }
        if (all && onlyIgnored) return ["fatal: options '-x' and '-X' cannot be used together"];
        if (!dryRun && !force) {
            return [
                "fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean",
                hint("'git clean' deletes files Git has no copy of. Preview with 'git clean -n' first."),
            ];
        }

        // What to clean: the given paths, or (like Git) the current directory and everything below it.
        const scopes: string[] = [];
        for (const arg of args.positionalArgs) {
            const path = toRepoPath(context, arg);
            if (path === null) return [`fatal: ${arg}: '${arg}' is outside repository`];
            scopes.push(path);
        }
        if (scopes.length === 0) scopes.push(repo.toRepoPath(context.currentDirectory) ?? "");
        const inside = (path: string, scope: string) => scope === "" || path === scope || path.startsWith(scope + "/");

        const working = Object.keys(repo.readWorkingTree());
        const tracked = new Set(repo.getIndexPaths());
        const trackedDirs = new Set<string>();
        for (const path of repo.getIndexPaths()) {
            const parts = path.split("/");
            for (let i = 1; i < parts.length; i++) trackedDirs.add(parts.slice(0, i).join("/"));
        }

        const wanted = (path: string) => {
            const ignored = repo.isIgnored(path);
            return onlyIgnored ? ignored : all || !ignored;
        };

        const untracked = working.filter(path => !tracked.has(path) && scopes.some(scope => inside(path, scope)));
        const targets = new Map<string, { display: string; files: string[] }>();

        for (const path of untracked) {
            if (!wanted(path)) continue;
            const scope = scopes.find(s => inside(path, s)) ?? "";

            // The outermost directory around this file that holds nothing tracked is, to Git, one
            // untracked directory: listed and removed as a whole with -d, left alone without it.
            const parts = path.split("/");
            let untrackedDir: string | null = null;
            for (let i = 1; i < parts.length; i++) {
                const dir = parts.slice(0, i).join("/");
                if (!inside(dir, scope) || dir === scope) continue;
                if (!trackedDirs.has(dir)) {
                    untrackedDir = dir;
                    break;
                }
            }

            if (untrackedDir === null) {
                targets.set(path, { display: displayPath(context, path), files: [path] });
                continue;
            }
            if (!directories) continue;

            // A directory goes as a whole only if everything in it is meant to go; otherwise (say,
            // an ignored file inside without -x) only the files that are.
            const contents = untracked.filter(p => p.startsWith(untrackedDir + "/"));
            if (contents.every(wanted)) {
                targets.set(untrackedDir + "/", {
                    display: displayPath(context, untrackedDir) + "/",
                    files: contents,
                });
            } else {
                targets.set(path, { display: displayPath(context, path), files: [path] });
            }
        }

        const entries = [...targets.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
        if (dryRun) return entries.map(([, target]) => `Would remove ${target.display}`);

        for (const [, target] of entries) {
            for (const file of target.files) repo.removeWorkingFile(file);
        }
        return quiet ? [] : entries.map(([, target]) => `Removing ${target.display}`);
    }
}
