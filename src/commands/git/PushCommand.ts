import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";
import type { GitRepository } from "~/models/GitRepository";
import { hint, refSuggestionHints, unknownFlagError } from "../base/GitErrors";
import { requireRepository } from "../helpers/gitFormat";

type RefUpdate = {
    line: string;
    ok: boolean;
    /** Lines the remote printed about this ref ("remote: error: …"), shown before the table. */
    remoteLines?: string[];
    rejected?: "fetch first" | "non-fast-forward" | "stale info" | "already exists" | "protected branch hook declined";
};

/** What GitHub's pre-receive hook prints when a protected branch declines a push. */
function protectedBranchLines(branch: string): string[] {
    return [
        `remote: error: GH006: Protected branch update failed for refs/heads/${branch}.`,
        "remote: error: Changes must be made through a pull request.",
    ];
}

/** The table row for `git push --delete` / `git push origin :branch`. */
function deletionUpdate(result: ReturnType<GitRepository["pushRef"]>, name: string): RefUpdate {
    if (result.kind === "rejected") {
        const branch = name.replace(/^refs\/heads\//, "");
        return {
            line: ` ! [remote rejected] ${name} (${result.reason})`,
            ok: false,
            rejected: result.reason,
            remoteLines: result.reason === "protected branch hook declined" ? protectedBranchLines(branch) : undefined,
        };
    }
    return { line: ` - [deleted]         ${name}`, ok: true };
}

export class PushCommand implements Command {
    name = "git push";
    description = "Update remote refs along with associated objects";
    usage = "git push [<options>] [<repository> [<refspec>...]]";
    examples = [
        "git push",
        "git push origin main",
        "git push -u origin feature",
        "git push --force-with-lease",
        "git push origin --delete old-branch",
        "git push origin v1.0.0",
        "git push --tags",
        "git push origin HEAD:refs/heads/review",
    ];
    includeInTabCompletion = true;
    supportsFileCompletion = false;

    /** Flag semantics for this command (see FlagSpec). */
    flagSpec: FlagSpec = {
        boolean: [
            "u",
            "set-upstream",
            "f",
            "force",
            "force-with-lease",
            "all",
            "branches",
            "tags",
            "follow-tags",
            "delete",
            "d",
            "n",
            "dry-run",
            "q",
            "quiet",
            "v",
            "verbose",
            "atomic",
            "prune",
            "mirror",
            "porcelain",
            "no-verify",
        ],
        value: ["repo", "o", "push-option"],
    };

    execute(args: CommandArgs, context: CommandContext): string[] {
        const notRepo = requireRepository(context);
        if (notRepo) return notRepo;
        const repo = context.gitRepository;

        const unknownFlag = args.unknownFlags?.[0];
        if (unknownFlag !== undefined) return unknownFlagError(unknownFlag, this.usage);

        const flags = args.flags;
        const setUpstream = flags.u !== undefined || flags["set-upstream"] !== undefined;
        const force = flags.f !== undefined || flags.force !== undefined;
        const forceWithLease = flags["force-with-lease"] !== undefined;
        const deleteMode = flags.d !== undefined || flags.delete !== undefined;
        const dryRun = flags.n !== undefined || flags["dry-run"] !== undefined;
        const quiet = flags.q !== undefined || flags.quiet !== undefined;

        const remotes = repo.getRemotes();
        const branch = repo.getBranchName();
        const upstream = branch ? repo.getUpstream(branch) : null;

        let remote = args.positionalArgs[0];
        const refspecs = args.positionalArgs.slice(1);

        if (remote === undefined) {
            remote =
                upstream?.remote ??
                (Object.keys(remotes).length === 1 ? Object.keys(remotes)[0] : remotes.origin ? "origin" : undefined);
            if (remote === undefined) {
                return [
                    "fatal: No configured push destination.",
                    "Either specify the URL from the command-line or configure a remote repository using",
                    "",
                    "    git remote add <name> <url>",
                    "",
                    "and then push using the remote name",
                    "",
                    "    git push <name>",
                    "",
                    hint("A remote is a saved nickname for a repository URL."),
                ];
            }
        }

        // Git treats an unknown remote name as a URL and fails to reach it, so that is the error it
        // prints; the hints explain what a remote is and how to add one.
        if (!remotes[remote]) {
            const configured = Object.keys(remotes);
            return [
                `fatal: '${remote}' does not appear to be a git repository`,
                "fatal: Could not read from remote repository.",
                "",
                "Please make sure you have the correct access rights",
                "and the repository exists.",
                ...refSuggestionHints(remote, configured),
                hint("A remote is a saved nickname for a repository URL."),
                hint(`Add one with: git remote add ${remote} https://github.com/user/repo.git`),
                ...(configured.length > 0 ? [hint(`Configured remotes: ${configured.join(", ")}`)] : []),
            ];
        }
        const url = remotes[remote]!;

        const updates: RefUpdate[] = [];
        const tracked: string[] = [];
        let objects = 0;
        /** The local commits this push names, whether the server took them or not (for `--follow-tags`). */
        const pushedTips: string[] = [];

        const noSuchSource = (src: string): string[] => [
            `error: src refspec ${src} does not match any`,
            `error: failed to push some refs to '${url}'`,
            ...refSuggestionHints(src, repo.getBornBranches()),
        ];

        const pushBranch = (src: string, dst: string, forced: boolean): string[] | null => {
            const localId = repo.resolveCommit(src);
            if (!localId) return noSuchSource(src);
            pushedTips.push(localId);
            if (dryRun) {
                updates.push({ line: ` * [new branch]      ${src} -> ${dst}`, ok: true });
                return null;
            }
            const result = repo.pushRef(remote!, localId, dst, { force: forced || force, forceWithLease });
            const label = `${src} -> ${dst}`;
            switch (result.kind) {
                case "up-to-date":
                    break;
                case "new":
                    objects += result.objects;
                    updates.push({ line: ` * [new branch]      ${label}`, ok: true });
                    break;
                case "updated":
                    objects += result.objects;
                    updates.push({
                        line: result.forced
                            ? ` + ${repo.abbrev(result.from)}...${repo.abbrev(result.to)} ${label} (forced update)`
                            : `   ${repo.abbrev(result.from)}..${repo.abbrev(result.to)}  ${label}`,
                        ok: true,
                    });
                    break;
                case "deleted":
                    updates.push({ line: ` - [deleted]         ${dst}`, ok: true });
                    break;
                case "rejected":
                    updates.push({
                        // The server itself said no, after receiving the push: Git reports that as
                        // "remote rejected", unlike a rejection it can already make locally.
                        line:
                            result.reason === "protected branch hook declined"
                                ? ` ! [remote rejected] ${label} (${result.reason})`
                                : ` ! [rejected]        ${label} (${result.reason})`,
                        ok: false,
                        rejected: result.reason,
                        remoteLines:
                            result.reason === "protected branch hook declined" ? protectedBranchLines(dst) : undefined,
                    });
                    break;
                case "error":
                    return result.lines;
            }
            if (result.kind !== "rejected" && setUpstream && repo.getBornBranches().includes(src)) {
                repo.setUpstream(src, remote!, dst);
                tracked.push(`branch '${src}' set up to track '${remote}/${dst}'.`);
            }
            return null;
        };

        // A bare `git push` (no refspec) sends the current branch to its upstream. Checked before
        // anything is sent, `--follow-tags` included: real Git refuses the whole push, tags too.
        const barePushProblem = (): string[] | null => {
            if (!branch) {
                return [
                    "fatal: You are not currently on a branch.",
                    "To push the history leading to the current (detached HEAD)",
                    "state now, use",
                    "",
                    `    git push ${remote} HEAD:<name-of-remote-branch>`,
                    "",
                ];
            }
            if (!upstream && !setUpstream) {
                return [
                    `fatal: The current branch ${branch} has no upstream branch.`,
                    "To push the current branch and set the remote as upstream, use",
                    "",
                    `    git push --set-upstream ${remote} ${branch}`,
                    "",
                    hint("An upstream is the remote branch this local branch is paired with."),
                    hint("Without it, a bare 'git push' does not know where to send your commits."),
                    hint("-u (short for --set-upstream) saves that pairing once, so every later"),
                    hint("'git push' and 'git pull' on this branch needs no arguments at all."),
                ];
            }
            if (repo.getHeadCommitId() === null) {
                return [
                    `error: src refspec ${branch} does not match any`,
                    `error: failed to push some refs to '${url}'`,
                ];
            }
            // push.default=simple: a bare push only goes to an upstream of the same name. A branch
            // renamed from main still tracks origin/main, and Git will not guess which one you mean.
            if (upstream && upstream.remote === remote && upstream.branch !== branch) {
                return [
                    "fatal: The upstream branch of your current branch does not match",
                    "the name of your current branch.  To push to the upstream branch",
                    "on the remote, use",
                    "",
                    `    git push ${remote} HEAD:${upstream.branch}`,
                    "",
                    "To push to the branch of the same name on the remote, use",
                    "",
                    `    git push ${remote} HEAD`,
                    "",
                ];
            }
            return null;
        };
        const barePush =
            refspecs.length === 0 &&
            !deleteMode &&
            flags.tags === undefined &&
            flags.all === undefined &&
            flags.branches === undefined;
        if (barePush) {
            const problem = barePushProblem();
            if (problem) return problem;
        }

        // Tags go out with the branches, so they are sent only once every branch ref got through
        // without an error: when Git aborts the push (a refspec that matches nothing), no tag leaves
        // either. `--tags` sends every tag; `--follow-tags` only the annotated ones that point into
        // the history this push names.
        const pushTags = (): void => {
            if (flags.tags === undefined && flags["follow-tags"] === undefined) return;
            const followed = flags.tags === undefined ? new Set(repo.revList(pushedTips)) : null;
            for (const tag of repo.getTagsList()) {
                if (followed) {
                    const object = repo.getTagObject(tag);
                    if (!object?.annotation || !followed.has(object.target)) continue;
                }
                const result = dryRun ? "new" : repo.pushTag(remote, tag, force);
                if (result === "new") updates.push({ line: ` * [new tag]         ${tag} -> ${tag}`, ok: true });
                if (result === "rejected")
                    updates.push({
                        line: ` ! [rejected]        ${tag} -> ${tag} (already exists)`,
                        ok: false,
                        rejected: "already exists",
                    });
            }
        };

        if (flags.tags !== undefined && refspecs.length === 0) {
            pushTags();
            return this.report(repo, url, updates, tracked, objects, quiet);
        }

        if (deleteMode) {
            if (refspecs.length === 0) return ["fatal: --delete doesn't make sense without any refs"];
            for (const name of refspecs) {
                if (repo.hasTag(name) && !(name in repo.getRemoteBranches(remote))) {
                    if (repo.deleteRemoteTag(remote, name))
                        updates.push({ line: ` - [deleted]         ${name}`, ok: true });
                    else
                        return [
                            `error: unable to delete '${name}': remote ref does not exist`,
                            `error: failed to push some refs to '${url}'`,
                        ];
                    continue;
                }
                const result = repo.pushRef(remote, null, name);
                if (result.kind === "error") return [...result.lines, `error: failed to push some refs to '${url}'`];
                updates.push(deletionUpdate(result, name));
            }
            return this.report(repo, url, updates, tracked, objects, quiet);
        }

        if (flags.all !== undefined || flags.branches !== undefined) {
            for (const name of repo.getBornBranches()) {
                const error = pushBranch(name, name, false);
                if (error) return error;
            }
            pushTags();
            return this.report(repo, url, updates, tracked, objects, quiet);
        }

        if (refspecs.length === 0) {
            // Only a bare push gets here, and barePushProblem() already refused one without a branch.
            if (!branch) return barePushProblem() ?? [];
            const error = pushBranch(branch, branch, false);
            if (error) return error;
            pushTags();
            return this.report(repo, url, updates, tracked, objects, quiet);
        }

        // Git matches every refspec before it sends anything: one that names nothing aborts the push.
        for (const spec of refspecs) {
            const src = spec.replace(/^\+/, "").split(":")[0] ?? "";
            const resolved = src === "HEAD" ? (branch ?? "HEAD") : src;
            if (src !== "" && !repo.resolveCommit(resolved)) return noSuchSource(resolved);
        }

        for (const spec of refspecs) {
            const forced = spec.startsWith("+");
            const body = forced ? spec.substring(1) : spec;
            const [srcRaw, dstRaw] = body.includes(":") ? body.split(":") : [body, undefined];
            const src = srcRaw ?? "";
            if (src === "") {
                // ":branch" deletes it.
                const result = repo.pushRef(remote, null, (dstRaw ?? "").replace(/^refs\/heads\//, ""));
                if (result.kind === "error") return [...result.lines, `error: failed to push some refs to '${url}'`];
                updates.push(deletionUpdate(result, dstRaw ?? ""));
                continue;
            }
            // A tag name pushes the tag.
            if (repo.hasTag(src) && !repo.getBornBranches().includes(src) && dstRaw === undefined) {
                const result = repo.pushTag(remote, src, forced || force);
                if (result === "new") updates.push({ line: ` * [new tag]         ${src} -> ${src}`, ok: true });
                if (result === "rejected")
                    updates.push({
                        line: ` ! [rejected]        ${src} -> ${src} (already exists)`,
                        ok: false,
                        rejected: "already exists",
                    });
                continue;
            }
            const resolvedSrc = src === "HEAD" ? (branch ?? "HEAD") : src;
            // `git push origin HEAD` is "this branch, under the same name there" — never the upstream's.
            const dst = (dstRaw ?? (src === "HEAD" ? (branch ?? "HEAD") : src)).replace(/^refs\/heads\//, "");
            const error = pushBranch(resolvedSrc, dst, forced);
            if (error) return error;
        }
        pushTags();
        return this.report(repo, url, updates, tracked, objects, quiet);
    }

    /** Git's transfer progress, the ref update table, then any errors and hints. */
    private report(
        repo: GitRepository,
        url: string,
        updates: RefUpdate[],
        tracked: string[],
        objects: number,
        quiet: boolean,
    ): string[] {
        if (updates.length === 0) return quiet ? [] : ["Everything up-to-date", ...tracked];

        const lines: string[] = [];
        const sentRefs = updates.some(u => u.ok && !u.line.includes("[deleted]") && !u.line.includes("[new tag]"));
        if (objects === 0 && sentRefs && !quiet) lines.push("Total 0 (delta 0), reused 0 (delta 0), pack-reused 0");
        if (objects > 0 && !quiet) {
            const total = objects * 3;
            const written = Math.max(1, objects * 2);
            const bytes = 180 + objects * 140;
            lines.push(
                `Enumerating objects: ${total}, done.`,
                `Counting objects: 100% (${total}/${total}), done.`,
                "Delta compression using up to 8 threads",
                `Compressing objects: 100% (${written}/${written}), done.`,
                `Writing objects: 100% (${written}/${written}), ${bytes} bytes | ${bytes}.00 KiB/s, done.`,
                `Total ${written} (delta 0), reused 0 (delta 0), pack-reused 0`,
            );
        }

        // GitHub suggests opening a pull request for a newly pushed branch.
        const github = /github\.com[/:]([^/]+\/[^/.]+)/.exec(url);
        const newBranch = updates.find(u => u.line.includes("[new branch]"));
        const newBranchName = newBranch ? (/-> (\S+)/.exec(newBranch.line)?.[1] ?? "") : "";
        if (github && newBranch && !quiet && !["main", "master"].includes(newBranchName)) {
            const name = newBranchName;
            lines.push(
                "remote: ",
                `remote: Create a pull request for '${name}' on GitHub by visiting:`,
                `remote:      https://github.com/${github[1]}/pull/new/${name}`,
                "remote: ",
            );
        }

        lines.push(...updates.flatMap(u => u.remoteLines ?? []));
        lines.push(`To ${url}`, ...updates.map(u => u.line));
        if (!quiet) lines.push(...tracked);

        const rejected = updates.filter(u => !u.ok);
        if (rejected.length > 0) {
            lines.push(`error: failed to push some refs to '${url}'`);
            const reason = rejected[0]!.rejected;
            if (reason === "fetch first") {
                lines.push(
                    "hint: Updates were rejected because the remote contains work that you do not",
                    "hint: have locally. This is usually caused by another repository pushing to",
                    "hint: the same ref. If you want to integrate the remote changes, use",
                    "hint: 'git pull' before pushing again.",
                    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
                );
            } else if (reason === "non-fast-forward") {
                lines.push(
                    "hint: Updates were rejected because the tip of your current branch is behind",
                    "hint: its remote counterpart. If you want to integrate the remote changes,",
                    "hint: use 'git pull' before pushing again.",
                    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
                );
            } else if (reason === "already exists") {
                lines.push("hint: Updates were rejected because the tag already exists in the remote.");
            } else if (reason === "stale info") {
                lines.push(
                    "hint: The remote branch changed since you last fetched it; run 'git fetch' and check before forcing.",
                );
            }
        }
        return lines;
    }
}
