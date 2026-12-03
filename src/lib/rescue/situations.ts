import { rescueKeys } from "./keys";
import type { SearchDoc } from "./search";
import {
    RESCUE_CATEGORIES,
    type GraphChange,
    type GraphCommit,
    type GraphLane,
    type GraphRef,
    type GraphSnapshot,
    type RescueCategory,
    type RescueSituation,
} from "./types";

/**
 * The emergency finder's catalogue.
 *
 * Every command sequence and every quoted Git message here was reproduced against real Git
 * (2.43) before it went in: the mishap was recreated in a scratch repository, the fix was run
 * step by step, and the end state was checked. Notes that qualify a fix ("only if you have not
 * pushed", "--keep instead of --hard") come from what those runs showed, not from memory.
 */

// ─── Graph shorthand ───────────────────────────────────────────────────────

const c = (
    id: string,
    lane: GraphLane,
    col: number,
    parents: string[] = [],
    extra: Pick<GraphCommit, "state" | "tint"> = {},
): GraphCommit => ({ id, lane, col, parents, ...extra });
const ref = (name: string, at: string, kind: GraphRef["kind"] = "branch"): GraphRef => ({ name, at, kind });
const snap = (commits: GraphCommit[], refs: GraphRef[], head: string): GraphSnapshot => ({ commits, refs, head });
const change = (before: GraphSnapshot, after: GraphSnapshot): GraphChange => ({ before, after });

const ABC = [c("A", 0, 0), c("B", 0, 1, ["A"]), c("C", 0, 2, ["B"])];
const onMainAtC = snap(ABC, [ref("main", "C")], "main");

/** The last commit replaced by a fixed copy: amend. */
const amendGraph = change(
    onMainAtC,
    snap([...ABC.slice(0, 2), c("C′", 0, 2, ["B"], { state: "new" })], [ref("main", "C′")], "main"),
);

/** The last commit taken off the branch; the reflog still has it. */
const dropLastGraph = change(
    onMainAtC,
    snap([...ABC.slice(0, 2), c("C", 0, 2, ["B"], { state: "gone" })], [ref("main", "B")], "main"),
);

/** A new commit on top that undoes the last one. */
const revertLastGraph = change(
    onMainAtC,
    snap([...ABC, c("−C", 0, 3, ["C"], { state: "new" })], [ref("main", "−C")], "main"),
);

/** Your commit replayed on top of the commit someone else pushed. */
const rebaseOnRemoteGraph = change(
    snap([...ABC, c("D", 1, 2, ["B"], { tint: 0 })], [ref("main", "C"), ref("origin/main", "D", "remote")], "main"),
    snap(
        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("D", 0, 2, ["B"]), c("C′", 0, 3, ["D"], { state: "new" })],
        [ref("main", "C′"), ref("origin/main", "C′", "remote")],
        "main",
    ),
);

/** The same, after a pull that only rebased: nothing is pushed yet, so origin/main stays put. */
const pullRebaseGraph = change(
    rebaseOnRemoteGraph.before,
    snap(
        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("D", 0, 2, ["B"]), c("C′", 0, 3, ["D"], { state: "new" })],
        [ref("main", "C′"), ref("origin/main", "D", "remote")],
        "main",
    ),
);

/** A feature branch that started before main moved on. */
const behindBefore = snap(
    [c("A", 0, 0), c("B", 0, 1, ["A"]), c("D", 0, 2, ["B"]), c("C", 1, 2, ["B"])],
    [ref("origin/main", "D", "remote"), ref("feature/login", "C")],
    "feature/login",
);

const rebaseBranchGraph = change(
    behindBefore,
    snap(
        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("D", 0, 2, ["B"]), c("C′", 1, 3, ["D"], { state: "new" })],
        [ref("origin/main", "D", "remote"), ref("feature/login", "C′")],
        "feature/login",
    ),
);

// ─── The catalogue ─────────────────────────────────────────────────────────

export const RESCUE_SITUATIONS: RescueSituation[] = [
    // Getting started
    {
        slug: "not-a-git-repository",
        category: "setup",
        signature: "cd my-app",
        gitSaysCommand: "git status",
        gitSays: "fatal: not a git repository (or any of the parent directories): .git",
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "cd {~/projects/my-app}" },
                    { kind: "command", run: "git status" },
                ],
            },
        ],
        practice: { stage: "Intro", level: 3 },
        terms: ["fatal", "not a git repository", "parent directories", ".git", "git init", "cd", "folder"],
        related: ["author-identity-unknown", "unrelated-histories"],
    },
    {
        slug: "author-identity-unknown",
        category: "setup",
        signature: "git config user.name",
        gitSaysCommand: 'git commit -m "Initial commit"',
        gitSays: [
            "Author identity unknown",
            "",
            "*** Please tell me who you are.",
            "",
            "Run",
            "",
            '  git config --global user.email "you@example.com"',
            '  git config --global user.name "Your Name"',
            "",
            "to set your account's default identity.",
            "Omit --global to set the identity only in this repository.",
            "",
            "fatal: unable to auto-detect email address (got 'ada@laptop.(none)')",
        ].join("\n"),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: 'git config --global user.name "{Ada Lovelace}"' },
                    { kind: "command", run: 'git config --global user.email "{ada@example.com}"' },
                    { kind: "command", run: 'git commit -m "{Initial commit}"' },
                ],
            },
        ],
        terms: [
            "please tell me who you are",
            "author identity unknown",
            "user.email",
            "user.name",
            "git config",
            "auto-detect email",
        ],
        practice: { stage: "Intro", level: 5 },
        related: ["not-a-git-repository", "stuck-in-editor"],
    },
    {
        slug: "stuck-in-editor",
        category: "setup",
        signature: ":wq",
        gitSaysCommand: "git commit",
        gitSays: [
            "",
            "# Please enter the commit message for your changes. Lines starting",
            "# with '#' will be ignored, and an empty message aborts the commit.",
            "#",
            "# On branch main",
            "# Changes to be committed:",
            "#\tmodified:   index.html",
            "#",
        ].join("\n"),
        warning: true,
        variants: [
            {
                id: "save",
                steps: [
                    { kind: "keys", keys: ["Esc"] },
                    { kind: "keys", keys: ["i"] },
                    { kind: "keys", keys: ["Esc"] },
                    { kind: "keys", keys: [":wq", "Enter"] },
                ],
            },
            {
                id: "cancel",
                steps: [
                    { kind: "keys", keys: ["Esc"] },
                    { kind: "keys", keys: [":cq", "Enter"] },
                ],
            },
        ],
        terms: [
            "vim",
            "vi",
            "exit vim",
            "quit vim",
            "wq",
            "q!",
            "cq",
            "editor",
            "core.editor",
            "nano",
            "commit message",
        ],
        related: ["typo-in-commit-message", "author-identity-unknown"],
    },

    // Commits
    {
        slug: "committed-to-wrong-branch",
        category: "commits",
        signature: "git branch -f main HEAD~1",
        warning: true,
        variants: [
            {
                id: "new-branch",
                steps: [
                    { kind: "command", run: "git switch -c {feature/login}" },
                    { kind: "command", run: "git branch -f main HEAD~1" },
                ],
                graph: change(
                    onMainAtC,
                    snap(
                        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("C", 1, 2, ["B"])],
                        [ref("main", "B"), ref("feature/login", "C")],
                        "feature/login",
                    ),
                ),
            },
            {
                id: "existing-branch",
                steps: [
                    { kind: "command", run: "git switch {feature/login}" },
                    { kind: "command", run: "git cherry-pick main" },
                    { kind: "command", run: "git switch main" },
                    { kind: "command", run: "git reset --keep HEAD~1" },
                ],
                graph: change(
                    snap([...ABC, c("F", 1, 2, ["B"])], [ref("main", "C"), ref("feature/login", "F")], "main"),
                    snap(
                        [
                            c("A", 0, 0),
                            c("B", 0, 1, ["A"]),
                            c("C", 0, 2, ["B"], { state: "gone" }),
                            c("F", 1, 2, ["B"]),
                            c("C′", 1, 3, ["F"], { state: "new" }),
                        ],
                        [ref("main", "B"), ref("feature/login", "C′")],
                        "main",
                    ),
                ),
            },
        ],
        practice: "playground",
        terms: ["wrong branch", "main", "master", "move commit", "cherry-pick", "branch -f", "reset --keep"],
        related: ["undo-last-commit", "branch-behind-main", "detached-head"],
    },
    {
        slug: "typo-in-commit-message",
        category: "commits",
        signature: "git commit --amend",
        graph: amendGraph,
        variants: [
            {
                id: "local",
                steps: [{ kind: "command", run: 'git commit --amend -m "{Fix login redirect}"' }],
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: 'git commit --amend -m "{Fix login redirect}"' },
                    { kind: "command", run: "git push --force-with-lease --force-if-includes", danger: "rewrites" },
                ],
            },
        ],
        practice: { stage: "Workflow", level: 4 },
        terms: ["amend", "commit message", "reword", "typo", "force-with-lease", "force-if-includes"],
        related: ["forgot-file-in-commit", "squash-commits", "stuck-in-editor"],
    },
    {
        slug: "forgot-file-in-commit",
        category: "commits",
        signature: "git commit --amend --no-edit",
        variants: [
            {
                id: "local",
                steps: [
                    { kind: "command", run: "git add {styles.css}" },
                    { kind: "command", run: "git commit --amend --no-edit" },
                ],
                graph: amendGraph,
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git add {styles.css}" },
                    { kind: "command", run: 'git commit -m "{Add missing styles}"' },
                    { kind: "command", run: "git push" },
                ],
                graph: change(
                    onMainAtC,
                    snap([...ABC, c("D", 0, 3, ["C"], { state: "new" })], [ref("main", "D")], "main"),
                ),
            },
        ],
        practice: { stage: "Workflow", level: 4 },
        terms: ["amend", "no-edit", "forgot file", "missing file", "add file to last commit"],
        related: ["typo-in-commit-message", "staged-wrong-file", "undo-last-commit"],
    },
    {
        slug: "squash-commits",
        category: "commits",
        signature: "git rebase -i HEAD~3",
        warning: true,
        graph: change(
            snap(
                [c("A", 0, 0), c("B", 1, 1, ["A"]), c("C", 1, 2, ["B"]), c("D", 1, 3, ["C"])],
                [ref("main", "A"), ref("feature/login", "D")],
                "feature/login",
            ),
            snap(
                [c("A", 0, 0), c("S", 1, 1, ["A"], { state: "new" })],
                [ref("main", "A"), ref("feature/login", "S")],
                "feature/login",
            ),
        ),
        variants: [
            {
                id: "default",
                steps: [{ kind: "command", run: "git rebase -i HEAD~{3}" }, { kind: "action" }, { kind: "action" }],
            },
        ],
        practice: { stage: "Rebase", level: 3 },
        terms: [
            "squash",
            "fixup",
            "interactive rebase",
            "rebase -i",
            "combine commits",
            "too many commits",
            "clean history",
        ],
        related: ["typo-in-commit-message", "branch-behind-main", "rebase-conflict"],
    },
    {
        slug: "committed-a-secret",
        category: "commits",
        signature: "git rm --cached .env",
        warning: true,
        variants: [
            {
                id: "local",
                steps: [
                    { kind: "action" },
                    { kind: "command", run: "git rm --cached {.env}" },
                    { kind: "command", run: 'printf "\\n{.env}\\n" >> .gitignore' },
                    { kind: "command", run: "git add .gitignore" },
                    { kind: "command", run: "git commit --amend --no-edit" },
                ],
            },
            {
                id: "pushed",
                steps: [
                    { kind: "action" },
                    { kind: "command", run: "git clone {https://github.com/you/my-app.git} {my-app-clean}" },
                    { kind: "command", run: "cd {my-app-clean}" },
                    { kind: "command", run: "git filter-repo --path {.env} --invert-paths" },
                    { kind: "command", run: "git remote add origin {https://github.com/you/my-app.git}" },
                    { kind: "command", run: "git push --force origin --all", danger: "rewrites" },
                    { kind: "command", run: "git push --force origin --tags", danger: "rewrites" },
                    { kind: "action" },
                ],
            },
        ],
        terms: [
            "password",
            "api key",
            "token",
            "secret",
            "credentials",
            ".env",
            "leak",
            "filter-repo",
            "bfg",
            "rm --cached",
            "gitignore",
        ],
        related: ["committed-ignored-file", "staged-wrong-file", "typo-in-commit-message"],
    },
    {
        slug: "committed-ignored-file",
        category: "commits",
        signature: "git rm -r --cached",
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: 'printf "\\n{node_modules/}\\n" >> .gitignore' },
                    { kind: "command", run: "git rm -r --cached {node_modules}" },
                    { kind: "command", run: "git add .gitignore" },
                    { kind: "command", run: 'git commit -m "{Stop tracking node_modules}"' },
                ],
            },
        ],
        terms: ["gitignore", "node_modules", "dist", "build", "ignore", "untrack", "rm --cached", "large file"],
        practice: { stage: "Files", level: 5 },
        related: ["committed-a-secret", "staged-wrong-file"],
    },

    // Undo and recover
    {
        slug: "undo-last-commit",
        category: "undo",
        signature: "git reset --soft HEAD~1",
        variants: [
            {
                id: "local",
                steps: [{ kind: "command", run: "git reset --soft HEAD~1" }],
                graph: dropLastGraph,
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git revert --no-edit HEAD" },
                    { kind: "command", run: "git push" },
                    { kind: "command", run: "git cherry-pick --no-commit {a1b2c3d}" },
                ],
                graph: revertLastGraph,
            },
        ],
        practice: { stage: "Reset", level: 1 },
        terms: ["undo commit", "uncommit", "reset soft", "keep changes", "revert", "HEAD~1", "HEAD^"],
        related: ["throw-away-last-commit", "undo-pushed-commit", "lost-commits-after-reset"],
    },
    {
        slug: "throw-away-last-commit",
        category: "undo",
        signature: "git reset --hard HEAD~1",
        variants: [
            {
                id: "local",
                steps: [{ kind: "command", run: "git reset --hard HEAD~1", danger: "discards" }],
                graph: dropLastGraph,
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git revert --no-edit HEAD" },
                    { kind: "command", run: "git push" },
                ],
                graph: revertLastGraph,
            },
        ],
        practice: { stage: "Reset", level: 2 },
        terms: ["delete commit", "remove commit", "reset hard", "discard commit", "drop commit", "revert"],
        related: ["undo-last-commit", "lost-commits-after-reset", "undo-pushed-commit"],
    },
    {
        slug: "undo-pushed-commit",
        category: "undo",
        signature: "git revert",
        graph: change(
            snap([...ABC, c("D", 0, 3, ["C"])], [ref("main", "D")], "main"),
            snap([...ABC, c("D", 0, 3, ["C"]), c("−B", 0, 4, ["D"], { state: "new" })], [ref("main", "−B")], "main"),
        ),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git log --oneline" },
                    { kind: "command", run: "git revert {a1b2c3d}" },
                    { kind: "command", run: "git push" },
                ],
            },
        ],
        practice: { stage: "Reset", level: 4 },
        terms: ["revert", "undo push", "broke production", "bad commit", "pushed", "rollback"],
        related: ["throw-away-last-commit", "find-breaking-commit", "merged-wrong-branch"],
    },
    {
        slug: "lost-commits-after-reset",
        category: "undo",
        signature: "git reflog",
        gitSaysCommand: "git reset --hard HEAD~2",
        gitSays: "HEAD is now at c4fc956 Initial commit",
        graph: change(
            snap(
                [c("A", 0, 0), c("B", 0, 1, ["A"], { state: "gone" }), c("C", 0, 2, ["B"], { state: "gone" })],
                [ref("main", "A")],
                "main",
            ),
            snap(ABC, [ref("main", "C")], "main"),
        ),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git reflog" },
                    { kind: "command", run: "git reset --hard {3fc4661}", danger: "discards" },
                ],
            },
        ],
        practice: { stage: "Archaeology", level: 3 },
        terms: ["reflog", "lost commits", "recover", "reset hard", "undo reset", "ORIG_HEAD", "HEAD@{1}", "gone"],
        related: ["deleted-a-branch", "throw-away-last-commit", "detached-head"],
    },
    {
        slug: "deleted-a-branch",
        category: "undo",
        signature: "git branch name <hash>",
        gitSaysCommand: "git branch -D feature/login",
        gitSays: "Deleted branch feature/login (was cdc3c7a).",
        graph: change(
            snap(
                [
                    c("A", 0, 0),
                    c("B", 0, 1, ["A"]),
                    c("C", 1, 2, ["B"], { state: "gone" }),
                    c("D", 1, 3, ["C"], { state: "gone" }),
                ],
                [ref("main", "B")],
                "main",
            ),
            snap(
                [c("A", 0, 0), c("B", 0, 1, ["A"]), c("C", 1, 2, ["B"]), c("D", 1, 3, ["C"])],
                [ref("main", "B"), ref("feature/login", "D")],
                "main",
            ),
        ),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git reflog" },
                    { kind: "command", run: "git branch {feature/login} {cdc3c7a}" },
                ],
            },
        ],
        practice: { stage: "Archaeology", level: 3 },
        terms: ["deleted branch", "branch -D", "restore branch", "recover branch", "reflog", "not fully merged"],
        related: ["lost-commits-after-reset", "wrong-branch-name", "detached-head"],
    },
    {
        slug: "discard-local-changes",
        category: "undo",
        signature: "git restore",
        gitSaysCommand: "git status",
        gitSays: [
            "Changes not staged for commit:",
            '  (use "git add <file>..." to update what will be committed)',
            '  (use "git restore <file>..." to discard changes in working directory)',
            "\tmodified:   index.html",
        ].join("\n"),
        variants: [
            {
                id: "default",
                steps: [{ kind: "command", run: "git restore {index.html}", danger: "discards" }],
            },
        ],
        practice: { stage: "Archaeology", level: 4 },
        terms: ["discard changes", "undo changes", "restore", "checkout --", "revert file", "reset file", "clean"],
        related: ["staged-wrong-file", "deleted-a-file", "local-changes-would-be-overwritten"],
    },
    {
        slug: "staged-wrong-file",
        category: "undo",
        signature: "git restore --staged",
        gitSaysCommand: "git status",
        gitSays: [
            "Changes to be committed:",
            '  (use "git restore --staged <file>..." to unstage)',
            "\tnew file:   secrets.txt",
        ].join("\n"),
        variants: [
            {
                id: "default",
                steps: [{ kind: "command", run: "git restore --staged {secrets.txt}" }],
            },
        ],
        practice: { stage: "Archaeology", level: 4 },
        terms: ["unstage", "restore --staged", "reset HEAD", "git add by mistake", "remove from staging", "index"],
        related: ["discard-local-changes", "committed-a-secret", "forgot-file-in-commit"],
    },
    {
        slug: "deleted-a-file",
        category: "undo",
        signature: "git restore --source",
        gitSaysCommand: "git status",
        gitSays: [
            "Changes not staged for commit:",
            '  (use "git add/rm <file>..." to update what will be committed)',
            '  (use "git restore <file>..." to discard changes in working directory)',
            "\tdeleted:    index.html",
        ].join("\n"),
        variants: [
            {
                id: "uncommitted",
                steps: [{ kind: "command", run: "git restore --staged --worktree {index.html}" }],
            },
            {
                id: "committed",
                steps: [
                    { kind: "command", run: "git log --oneline -- {index.html}" },
                    { kind: "command", run: "git restore --source={a1b2c3d}~1 {index.html}" },
                    { kind: "command", run: "git add {index.html}" },
                    { kind: "command", run: 'git commit -m "{Restore index.html}"' },
                ],
            },
        ],
        practice: { stage: "Archaeology", level: 4 },
        terms: ["deleted file", "restore file", "recover file", "git rm", "rm", "bring back file", "checkout --"],
        related: ["discard-local-changes", "undo-pushed-commit", "who-changed-this-line"],
    },
    {
        slug: "merged-wrong-branch",
        category: "undo",
        signature: "git reset --hard ORIG_HEAD",
        gitSaysCommand: "git merge feature/experiment",
        gitSays: "Merge made by the 'ort' strategy.",
        variants: [
            {
                id: "local",
                steps: [{ kind: "command", run: "git reset --hard ORIG_HEAD", danger: "discards" }],
                graph: change(
                    snap(
                        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("F", 1, 1, ["A"]), c("M", 0, 2, ["B", "F"])],
                        [ref("main", "M"), ref("feature/experiment", "F")],
                        "main",
                    ),
                    snap(
                        [
                            c("A", 0, 0),
                            c("B", 0, 1, ["A"]),
                            c("F", 1, 1, ["A"]),
                            c("M", 0, 2, ["B", "F"], { state: "gone" }),
                        ],
                        [ref("main", "B"), ref("feature/experiment", "F")],
                        "main",
                    ),
                ),
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git revert -m 1 {a1b2c3d}" },
                    { kind: "command", run: "git push" },
                ],
                graph: change(
                    snap(
                        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("F", 1, 1, ["A"]), c("M", 0, 2, ["B", "F"])],
                        [ref("main", "M"), ref("feature/experiment", "F")],
                        "main",
                    ),
                    snap(
                        [
                            c("A", 0, 0),
                            c("B", 0, 1, ["A"]),
                            c("F", 1, 1, ["A"]),
                            c("M", 0, 2, ["B", "F"]),
                            c("−M", 0, 3, ["M"], { state: "new" }),
                        ],
                        [ref("main", "−M"), ref("feature/experiment", "F")],
                        "main",
                    ),
                ),
            },
        ],
        practice: "playground",
        terms: ["undo merge", "wrong merge", "ORIG_HEAD", "revert merge", "revert -m", "merge commit"],
        related: ["merge-conflict", "undo-pushed-commit", "lost-commits-after-reset"],
    },

    // Conflicts
    {
        slug: "merge-conflict",
        category: "conflicts",
        signature: "git merge --abort",
        gitSaysCommand: "git merge feature/login",
        gitSays: [
            "Auto-merging index.html",
            "CONFLICT (content): Merge conflict in index.html",
            "Automatic merge failed; fix conflicts and then commit the result.",
        ].join("\n"),
        variants: [
            {
                id: "resolve",
                steps: [
                    { kind: "command", run: "git status" },
                    { kind: "action" },
                    { kind: "command", run: "git add {index.html}" },
                    { kind: "command", run: "git commit --no-edit" },
                ],
                graph: change(
                    snap(
                        [c("A", 0, 0), c("B", 0, 1, ["A"]), c("F", 1, 1, ["A"])],
                        [ref("main", "B"), ref("feature/login", "F")],
                        "main",
                    ),
                    snap(
                        [
                            c("A", 0, 0),
                            c("B", 0, 1, ["A"]),
                            c("F", 1, 1, ["A"]),
                            c("M", 0, 2, ["B", "F"], { state: "new" }),
                        ],
                        [ref("main", "M"), ref("feature/login", "F")],
                        "main",
                    ),
                ),
            },
            {
                id: "abort",
                steps: [{ kind: "command", run: "git merge --abort" }],
            },
        ],
        practice: { stage: "Merge", level: 4 },
        terms: [
            "conflict",
            "merge conflict",
            "<<<<<<<",
            "=======",
            ">>>>>>>",
            "both modified",
            "automatic merge failed",
            "merge --abort",
        ],
        related: ["rebase-conflict", "merged-wrong-branch", "push-rejected"],
    },
    {
        slug: "rebase-conflict",
        category: "conflicts",
        signature: "git rebase --abort",
        gitSaysCommand: "git rebase origin/main",
        gitSays: [
            "Auto-merging index.html",
            "CONFLICT (content): Merge conflict in index.html",
            "error: could not apply 94ec8cd... Login title",
            "hint: Resolve all conflicts manually, mark them as resolved with",
            'hint: "git add/rm <conflicted_files>", then run "git rebase --continue".',
            'hint: You can instead skip this commit: run "git rebase --skip".',
            'hint: To abort and get back to the state before "git rebase", run "git rebase --abort".',
            "Could not apply 94ec8cd... Login title",
        ].join("\n"),
        variants: [
            {
                id: "resolve",
                steps: [
                    { kind: "action" },
                    { kind: "command", run: "git add {index.html}" },
                    { kind: "command", run: "git rebase --continue" },
                ],
                graph: rebaseBranchGraph,
            },
            {
                id: "abort",
                steps: [{ kind: "command", run: "git rebase --abort" }],
            },
        ],
        practice: { stage: "Rebase", level: 2 },
        terms: [
            "rebase conflict",
            "could not apply",
            "rebase --continue",
            "rebase --abort",
            "rebase --skip",
            "stuck in rebase",
        ],
        related: ["merge-conflict", "branch-behind-main", "squash-commits"],
    },
    {
        slug: "local-changes-would-be-overwritten",
        category: "conflicts",
        signature: "git stash",
        gitSaysCommand: "git switch main",
        gitSays: [
            "error: Your local changes to the following files would be overwritten by checkout:",
            "\tindex.html",
            "Please commit your changes or stash them before you switch branches.",
            "Aborting",
        ].join("\n"),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git stash" },
                    { kind: "command", run: "git switch {main}" },
                    { kind: "command", run: "git switch {feature/login}" },
                    { kind: "command", run: "git stash pop" },
                ],
            },
        ],
        practice: { stage: "Stash", level: 2 },
        terms: [
            "stash",
            "would be overwritten",
            "local changes",
            "cannot switch",
            "checkout",
            "untracked working tree files",
            "stash pop",
        ],
        related: ["discard-local-changes", "merge-conflict", "detached-head"],
    },

    // Branches and HEAD
    {
        slug: "detached-head",
        category: "branches",
        signature: "git switch -c",
        gitSaysCommand: "git checkout HEAD~1",
        gitSays: [
            "Note: switching to 'HEAD~1'.",
            "",
            "You are in 'detached HEAD' state. You can look around, make experimental",
            "changes and commit them, and you can discard any commits you make in this",
            "state without impacting any branches by switching back to a branch.",
            "",
            "If you want to create a new branch to retain commits you create, you may",
            "do so (now or later) by using -c with the switch command. Example:",
            "",
            "  git switch -c <new-branch-name>",
            "",
            "Or undo this operation with:",
            "",
            "  git switch -",
            "",
            "Turn off this advice by setting config variable advice.detachedHead to false",
            "",
            "HEAD is now at 246fd15 Update header",
        ].join("\n"),
        variants: [
            {
                id: "keep",
                steps: [{ kind: "command", run: "git switch -c {experiment}" }],
                graph: change(
                    snap([...ABC, c("X", 1, 2, ["B"])], [ref("main", "C")], "X"),
                    snap([...ABC, c("X", 1, 2, ["B"])], [ref("main", "C"), ref("experiment", "X")], "experiment"),
                ),
            },
            {
                id: "leave",
                steps: [{ kind: "command", run: "git switch main" }],
                graph: change(
                    snap([...ABC, c("X", 1, 2, ["B"])], [ref("main", "C")], "X"),
                    snap([...ABC, c("X", 1, 2, ["B"], { state: "gone" })], [ref("main", "C")], "main"),
                ),
            },
        ],
        practice: "playground",
        terms: ["detached head", "detached", "HEAD", "checkout commit", "switch -c", "headless", "not on any branch"],
        related: ["lost-commits-after-reset", "deleted-a-branch", "committed-to-wrong-branch"],
    },
    {
        slug: "branch-behind-main",
        category: "branches",
        signature: "git rebase origin/main",
        variants: [
            {
                id: "rebase",
                steps: [
                    { kind: "command", run: "git switch {feature/login}" },
                    { kind: "command", run: "git fetch origin" },
                    { kind: "command", run: "git rebase origin/main" },
                    { kind: "command", run: "git push --force-with-lease --force-if-includes", danger: "rewrites" },
                ],
                graph: rebaseBranchGraph,
            },
            {
                id: "merge",
                steps: [
                    { kind: "command", run: "git switch {feature/login}" },
                    { kind: "command", run: "git fetch origin" },
                    { kind: "command", run: "git merge origin/main" },
                ],
                graph: change(
                    behindBefore,
                    snap(
                        [
                            c("A", 0, 0),
                            c("B", 0, 1, ["A"]),
                            c("D", 0, 2, ["B"]),
                            c("C", 1, 2, ["B"]),
                            c("M", 1, 3, ["C", "D"], { state: "new" }),
                        ],
                        [ref("origin/main", "D", "remote"), ref("feature/login", "M")],
                        "feature/login",
                    ),
                ),
            },
        ],
        practice: { stage: "Rebase", level: 4 },
        terms: [
            "update branch",
            "behind main",
            "rebase main",
            "merge main",
            "out of date",
            "sync with main",
            "fetch",
            "origin/main",
        ],
        related: ["rebase-conflict", "push-rejected", "pull-divergent-branches"],
    },
    {
        slug: "wrong-branch-name",
        category: "branches",
        signature: "git branch -m",
        graph: change(
            snap(
                [c("A", 0, 0), c("B", 0, 1, ["A"]), c("C", 1, 2, ["B"])],
                [ref("main", "B"), ref("feature/lgoin", "C")],
                "feature/lgoin",
            ),
            snap(
                [c("A", 0, 0), c("B", 0, 1, ["A"]), c("C", 1, 2, ["B"])],
                [ref("main", "B"), ref("feature/login", "C")],
                "feature/login",
            ),
        ),
        variants: [
            {
                id: "local",
                steps: [{ kind: "command", run: "git branch -m {feature/login}" }],
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git branch -m {feature/login}" },
                    { kind: "command", run: "git push -u origin {feature/login}" },
                    { kind: "command", run: "git push origin --delete {feature/lgoin}" },
                ],
            },
        ],
        practice: "playground",
        terms: ["rename branch", "branch -m", "move branch", "typo in branch name", "upstream branch does not match"],
        related: ["deleted-a-branch", "no-upstream-branch", "tagged-wrong-commit"],
    },
    {
        slug: "tagged-wrong-commit",
        category: "branches",
        signature: "git tag -d",
        gitSaysCommand: "git tag v1.0 a1b2c3d",
        gitSays: "fatal: tag 'v1.0' already exists",
        graph: change(
            snap(ABC, [ref("main", "C"), ref("v1.0", "B", "tag")], "main"),
            snap(ABC, [ref("main", "C"), ref("v1.0", "C", "tag")], "main"),
        ),
        variants: [
            {
                id: "local",
                steps: [
                    { kind: "command", run: "git tag -d {v1.0}" },
                    { kind: "command", run: "git tag {v1.0} {a1b2c3d}" },
                ],
            },
            {
                id: "pushed",
                steps: [
                    { kind: "command", run: "git tag -d {v1.0}" },
                    { kind: "command", run: "git tag {v1.0} {a1b2c3d}" },
                    { kind: "command", run: "git push origin --delete {v1.0}" },
                    { kind: "command", run: "git push origin {v1.0}" },
                ],
            },
        ],
        practice: "playground",
        terms: [
            "tag",
            "move tag",
            "retag",
            "release",
            "tag already exists",
            "delete tag",
            "would clobber existing tag",
        ],
        related: ["wrong-branch-name", "undo-pushed-commit"],
    },

    // Push and pull
    {
        slug: "push-rejected",
        category: "remote",
        signature: "git pull --rebase",
        gitSaysCommand: "git push",
        gitSays: [
            "To https://github.com/ada/my-app.git",
            " ! [rejected]        main -> main (fetch first)",
            "error: failed to push some refs to 'https://github.com/ada/my-app.git'",
            "hint: Updates were rejected because the remote contains work that you do not",
            "hint: have locally. This is usually caused by another repository pushing to",
            "hint: the same ref. If you want to integrate the remote changes, use",
            "hint: 'git pull' before pushing again.",
            "hint: See the 'Note about fast-forwards' in 'git push --help' for details.",
        ].join("\n"),
        warning: true,
        graph: rebaseOnRemoteGraph,
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git pull --rebase" },
                    { kind: "command", run: "git push" },
                ],
            },
        ],
        practice: { stage: "TeamWork", level: 5 },
        terms: [
            "rejected",
            "fetch first",
            "non-fast-forward",
            "failed to push some refs",
            "updates were rejected",
            "behind",
            "pull",
        ],
        related: ["pull-divergent-branches", "no-upstream-branch", "merge-conflict"],
    },
    {
        slug: "no-upstream-branch",
        category: "remote",
        signature: "git push -u origin",
        gitSaysCommand: "git push",
        gitSays: [
            "fatal: The current branch feature/login has no upstream branch.",
            "To push the current branch and set the remote as upstream, use",
            "",
            "    git push --set-upstream origin feature/login",
            "",
            "To have this happen automatically for branches without a tracking",
            "upstream, see 'push.autoSetupRemote' in 'git help config'.",
        ].join("\n"),
        variants: [
            {
                id: "default",
                steps: [{ kind: "command", run: "git push -u origin {feature/login}" }],
            },
        ],
        practice: { stage: "Remote", level: 4 },
        terms: [
            "no upstream",
            "set-upstream",
            "upstream",
            "push -u",
            "tracking",
            "autoSetupRemote",
            "no tracking information",
        ],
        related: ["push-rejected", "wrong-branch-name"],
    },
    {
        slug: "pull-divergent-branches",
        category: "remote",
        signature: "git pull --rebase",
        gitSaysCommand: "git pull",
        gitSays: [
            "hint: You have divergent branches and need to specify how to reconcile them.",
            "hint: You can do so by running one of the following commands sometime before",
            "hint: your next pull:",
            "hint:",
            "hint:   git config pull.rebase false  # merge",
            "hint:   git config pull.rebase true   # rebase",
            "hint:   git config pull.ff only       # fast-forward only",
            "hint:",
            'hint: You can replace "git config" with "git config --global" to set a default',
            "hint: preference for all repositories. You can also pass --rebase, --no-rebase,",
            "hint: or --ff-only on the command line to override the configured default per",
            "hint: invocation.",
            "fatal: Need to specify how to reconcile divergent branches.",
        ].join("\n"),
        graph: pullRebaseGraph,
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git pull --rebase" },
                    { kind: "command", run: "git config --global pull.rebase true" },
                ],
            },
        ],
        practice: { stage: "TeamWork", level: 5 },
        terms: [
            "divergent branches",
            "reconcile",
            "pull.rebase",
            "pull.ff",
            "need to specify how to reconcile",
            "have diverged",
        ],
        related: ["push-rejected", "branch-behind-main", "unrelated-histories"],
    },
    {
        slug: "unrelated-histories",
        category: "remote",
        signature: "--allow-unrelated-histories",
        gitSaysCommand: "git pull --no-rebase origin main",
        gitSays: "fatal: refusing to merge unrelated histories",
        graph: change(
            snap(
                [c("A", 0, 0), c("B", 0, 1, ["A"]), c("R", 1, 1, [], { tint: 0 })],
                [ref("main", "B"), ref("origin/main", "R", "remote")],
                "main",
            ),
            snap(
                [
                    c("A", 0, 0),
                    c("B", 0, 1, ["A"]),
                    c("R", 1, 1, [], { tint: 0 }),
                    c("M", 0, 2, ["B", "R"], { state: "new" }),
                ],
                [ref("main", "M"), ref("origin/main", "M", "remote")],
                "main",
            ),
        ),
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git pull --no-rebase origin main --allow-unrelated-histories" },
                    { kind: "command", run: "git push -u origin main" },
                ],
            },
        ],
        terms: [
            "unrelated histories",
            "allow-unrelated-histories",
            "refusing to merge",
            "new repository",
            "readme",
            "first push",
        ],
        related: ["push-rejected", "pull-divergent-branches", "not-a-git-repository"],
    },

    // Detective work
    {
        slug: "find-breaking-commit",
        category: "history",
        signature: "git bisect",
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git bisect start" },
                    { kind: "command", run: "git bisect bad" },
                    { kind: "command", run: "git bisect good {v1.0}" },
                    { kind: "action" },
                    { kind: "command", run: "git bisect reset" },
                ],
            },
        ],
        practice: { stage: "Advanced", level: 4 },
        terms: ["bisect", "which commit broke", "regression", "find bug", "binary search", "first bad commit"],
        related: ["who-changed-this-line", "undo-pushed-commit"],
    },
    {
        slug: "who-changed-this-line",
        category: "history",
        signature: "git blame",
        variants: [
            {
                id: "default",
                steps: [
                    { kind: "command", run: "git blame -L {10,20} {index.html}" },
                    { kind: "command", run: "git show {753b186}" },
                ],
            },
        ],
        practice: { stage: "Archaeology", level: 1 },
        terms: ["blame", "who changed", "author", "history of a line", "log -L", "annotate", "why"],
        related: ["find-breaking-commit", "deleted-a-file"],
    },
];

const bySlug = new Map(RESCUE_SITUATIONS.map(situation => [situation.slug, situation]));

export function getSituation(slug: string): RescueSituation | undefined {
    return bySlug.get(slug);
}

export function situationsByCategory(): Record<RescueCategory, RescueSituation[]> {
    const groups = Object.fromEntries(RESCUE_CATEGORIES.map(category => [category, [] as RescueSituation[]])) as Record<
        RescueCategory,
        RescueSituation[]
    >;
    for (const situation of RESCUE_SITUATIONS) groups[situation.category].push(situation);
    return groups;
}

/** The phrases the empty search field types out, most common panic first. */
export const HERO_EXAMPLES = [
    "committed-to-wrong-branch",
    "push-rejected",
    "detached-head",
    "typo-in-commit-message",
    "lost-commits-after-reset",
    "committed-a-secret",
];

/**
 * Search documents for one language. `fallback` adds the English wording too, so someone on the
 * German page who searches with the English words from a Stack Overflow answer still finds it.
 */
export function buildSearchDocs(t: (key: string) => string, fallback: ((key: string) => string) | null): SearchDoc[] {
    return RESCUE_SITUATIONS.map(situation => {
        const { slug } = situation;
        const commands = situation.variants
            .flatMap(variant => variant.steps)
            .flatMap(step => (step.kind === "command" ? [step.run.replace(/[{}]/g, "")] : []))
            .join(" ");
        const fields = [
            { text: t(rescueKeys.phrase(slug)), weight: 3 },
            { text: situation.signature, weight: 3 },
            { text: t(rescueKeys.terms(slug)), weight: 2.5 },
            { text: (situation.terms ?? []).join(" "), weight: 2.5 },
            { text: [situation.gitSaysCommand, situation.gitSays].filter(Boolean).join("\n"), weight: 1.5 },
            { text: t(rescueKeys.summary(slug)), weight: 1 },
            { text: commands, weight: 1.2 },
        ];
        if (fallback) {
            fields.push(
                { text: fallback(rescueKeys.phrase(slug)), weight: 2.5 },
                { text: fallback(rescueKeys.terms(slug)), weight: 2 },
            );
        }
        return { id: slug, fields };
    });
}
