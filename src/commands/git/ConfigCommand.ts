import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";
import { unknownFlagError } from "../base/GitErrors";
import { GitRepository } from "~/models/GitRepository";

/**
 * `git config`: read and write settings, most importantly who you are (`user.name`, `user.email`)
 * and your own shortcuts (`alias.*`).
 *
 * Both spellings work: the classic one (`git config --global user.name "Ada"`, `git config --list`)
 * and the subcommands Git 2.46 introduced (`git config set`, `get`, `list`, `unset`). `--global`
 * stands in for `~/.gitconfig` and outlives the repository; without it, settings go into this
 * repository's `.git/config`.
 */
export class ConfigCommand implements Command {
    name = "git config";
    description = "Get and set repository or global options";
    usage = "git config [<file-option>] [<options>] <name> [<value>]";
    examples = [
        'git config --global user.name "Your Name"',
        'git config --global user.email "you@example.com"',
        "git config user.name",
        "git config --list",
        "git config --global alias.st status",
        "git config --unset user.email",
    ];
    includeInTabCompletion = true;
    supportsFileCompletion = false;

    flagSpec: FlagSpec = {
        boolean: [
            "global",
            "local",
            "system",
            "l",
            "list",
            "get",
            "unset",
            "unset-all",
            "show-origin",
            "show-scope",
            "name-only",
            "add",
            "replace-all",
        ],
        value: ["default"],
    };

    execute(args: CommandArgs, context: CommandContext): string[] {
        const unknown = args.unknownFlags?.[0];
        if (unknown !== undefined) return unknownFlagError(unknown, this.usage);

        const repo = context.gitRepository;
        const flags = args.flags;
        const positional = [...args.positionalArgs];

        // Git 2.46+ subcommands: `git config set|get|list|unset ...`.
        type Action = "get" | "set" | "list" | "unset";
        const SUBCOMMANDS: readonly string[] = ["get", "set", "list", "unset"];
        let action: Action | null = null;
        if (positional[0] !== undefined && SUBCOMMANDS.includes(positional[0])) {
            action = positional.shift() as Action;
        }
        if (flags.l !== undefined || flags.list !== undefined) action = "list";
        if (flags.unset !== undefined || flags["unset-all"] !== undefined) action = "unset";
        if (flags.get !== undefined) action = "get";
        if (action === null) action = positional.length >= 2 ? "set" : positional.length === 1 ? "get" : null;

        if (action === null) return [`usage: ${this.usage}`];

        if (flags.system !== undefined) {
            return ["error: could not lock config file /etc/gitconfig: Permission denied"];
        }
        const explicitScope = flags.global !== undefined ? "global" : flags.local !== undefined ? "local" : undefined;
        const inRepository = repo.isInitialized() && repo.isInRepository(context.currentDirectory);

        // Only the repository's own file needs a repository; ~/.gitconfig is always there.
        const needsRepository =
            explicitScope === "local" || ((action === "set" || action === "unset") && explicitScope === undefined);
        if (needsRepository && !inRepository) return ["fatal: not in a git directory"];

        if (action === "list") {
            const entries = repo.listConfig(explicitScope ?? (inRepository ? undefined : "global"));
            const showOrigin = flags["show-origin"] !== undefined;
            const showScope = flags["show-scope"] !== undefined;
            const globalCount = explicitScope === "local" ? 0 : repo.listConfig("global").length;
            return entries.map(([key, value], index) => {
                const isGlobal = explicitScope === "global" || (explicitScope === undefined && index < globalCount);
                const scope = showScope ? `${isGlobal ? "global" : "local"}\t` : "";
                const origin = showOrigin ? `file:${isGlobal ? "~/.gitconfig" : ".git/config"}\t` : "";
                return `${scope}${origin}${flags["name-only"] !== undefined ? key : `${key}=${value}`}`;
            });
        }

        const key = positional[0];
        if (!key) return [`usage: ${this.usage}`];
        if (GitRepository.normalizeConfigKey(key) === null) {
            return [
                key.includes(".")
                    ? `error: key does not contain variable name: ${key}`
                    : `error: key does not contain a section: ${key}`,
            ];
        }

        if (action === "get") {
            // Git prints nothing for a setting that does not exist (and exits with status 1).
            const value =
                repo.getConfig(key, explicitScope) ?? (typeof flags.default === "string" ? flags.default : undefined);
            return value === undefined ? [] : [value];
        }

        if (action === "unset") {
            // Nothing to remove is not an error message in Git either, only exit status 5.
            repo.unsetConfig(explicitScope ?? "local", key);
            return [];
        }

        // set
        const value = positional[1];
        if (value === undefined) return ["error: wrong number of arguments, should be 2", `usage: ${this.usage}`];
        repo.setConfig(explicitScope ?? "local", key, value);
        // Real Git reads a third word as a value pattern and quietly saves only the first one, which
        // is how "Ada Lovelace" without quotes becomes "Ada". Say so, since that is never intended.
        if (positional.length > 2) {
            const intended = positional.slice(1).join(" ");
            return [
                `hint: Only "${value}" was saved. A value with spaces needs quotes:`,
                `hint:   git config ${explicitScope ? `--${explicitScope} ` : ""}${key} "${intended}"`,
            ];
        }
        return [];
    }
}
