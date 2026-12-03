import { beforeEach, describe, expect, it } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { takeSnapshot } from "~/lib/graph/snapshot";
import {
    MAX_FILE_ACTIONS,
    cloneDirectory,
    hasWork,
    inspectActions,
    isValidFileName,
    pathFrom,
    quotePath,
    startActions,
    unstagedPaths,
    workspaceActions,
} from "~/lib/graph/workActions";
import { fillName } from "~/lib/graph/gestures";
import { isMistake } from "~/models/commandOutcome";
import type { GraphAction } from "~/lib/graph/types";
import en from "~/translations/en/graph";
import de from "~/translations/de/graph";

let fs: FileSystem;
let repo: GitRepository;
let cp: CommandProcessor;

const run = (command: string) => cp.processCommand(command);
const snap = () => takeSnapshot(repo);
const ids = (actions: GraphAction[]) => actions.map(action => action.id);
const byId = (actions: GraphAction[], id: string) => {
    const found = actions.find(action => action.id === id);
    if (!found) throw new Error(`no action ${id} in ${ids(actions).join(", ")}`);
    return found;
};

beforeEach(() => {
    fs = new FileSystem();
    repo = new GitRepository(fs);
    cp = new CommandProcessor(fs, repo, new ProgressManager());
});

describe("startActions", () => {
    it("offers git init before there is a repository, but not git status, which fails there", () => {
        const actions = startActions({ snapshot: snap() });
        expect(actions.map(a => a.command)).toEqual(["git init"]);
        expect(isMistake(run("git status"), "git status")).toBe(true);
        run(byId(actions, "init").command);
        expect(snap().initialized).toBe(true);
    });

    it("offers cloning only in a level that deals the clone card", () => {
        const url = "https://github.com/octocat/Hello-World.git";
        expect(ids(startActions({ snapshot: snap(), cloneUrl: url }))).not.toContain("clone");
        const actions = startActions({ snapshot: snap(), cloneUrl: url, levelCards: new Set(["clone", "cd"]) });
        const clone = byId(actions, "clone");
        expect(clone.command).toBe(`git clone ${url}`);
        expect(clone.params.name).toBe("Hello-World");
        run(clone.command);
        expect(Object.keys(snap().commits).length).toBeGreaterThan(0);
    });

    it("offers a first file in an empty repository, and the file shows up as work", () => {
        run("git init");
        const actions = startActions({ snapshot: snap() });
        expect(ids(actions)).toEqual(["touch", "status"]);
        const touch = byId(actions, "touch");
        expect(touch.needs).toBe("fileName");
        run(fillName(touch, "notes.txt"));
        expect(snap().work.untracked).toEqual(["notes.txt"]);
        expect(hasWork(snap())).toBe(true);
    });
});

describe("workspaceActions", () => {
    beforeEach(() => run("git init"));

    it("stages one file or all of them with real commands", () => {
        run("touch a.txt b.txt");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).toEqual(["add-all", "add:a.txt", "add:b.txt", "status"]);
        expect(byId(actions, "add-all").params.count).toBe("2");

        run(byId(actions, "add:a.txt").command);
        expect(snap().work.staged).toEqual(["a.txt"]);
        run(byId(workspaceActions({ snapshot: snap() }), "add:b.txt").command);
        expect(snap().work.staged).toEqual(["a.txt", "b.txt"]);
    });

    it("commits what is staged, with a hint for the very first commit", () => {
        run("touch a.txt");
        run("git add a.txt");
        const commit = byId(workspaceActions({ snapshot: snap() }), "commit");
        expect(commit.command).toBe("git commit");
        expect(commit.hintKey).toBe("graph.work.commit.hintFirst");
        expect(commit.params.branch).toBe("main");

        run('git commit -m "first"');
        run("touch b.txt");
        run("git add b.txt");
        expect(byId(workspaceActions({ snapshot: snap() }), "commit").hintKey).toBe("graph.work.commit.hint");
    });

    it("unstages with git rm --cached before the first commit, and git restore --staged after", () => {
        run("touch a.txt");
        run("git add a.txt");
        const before = byId(workspaceActions({ snapshot: snap() }), "unstage:a.txt");
        expect(before.command).toBe("git rm --cached a.txt");
        run(before.command);
        expect(snap().work).toMatchObject({ staged: [], untracked: ["a.txt"] });

        run("git add a.txt");
        run('git commit -m "first"');
        fs.writeFile("/a.txt", "edited");
        run("git add a.txt");
        const after = byId(workspaceActions({ snapshot: snap() }), "unstage:a.txt");
        expect(after.command).toBe("git restore --staged a.txt");
        run(after.command);
        expect(snap().work).toMatchObject({ staged: [], modified: ["a.txt"] });
        expect(fs.getFileContents("/a.txt")).toBe("edited");
    });

    it("unstages with -f before the first commit when the file was edited after staging, keeping the edits", () => {
        fs.writeFile("/a.txt", "one");
        run("git add a.txt");
        fs.writeFile("/a.txt", "two");
        // Without -f, Git refuses: the staged version exists nowhere else.
        expect(isMistake(run("git rm --cached a.txt"), "git rm --cached a.txt")).toBe(true);
        const unstage = byId(workspaceActions({ snapshot: snap() }), "unstage:a.txt");
        expect(unstage).toMatchObject({ command: "git rm --cached -f a.txt", hintKey: "graph.work.unstage.hint" });
        expect(isMistake(run(unstage.command), unstage.command)).toBe(false);
        expect(snap().work).toMatchObject({ staged: [], untracked: ["a.txt"] });
        expect(fs.getFileContents("/a.txt")).toBe("two");
    });

    it("says that unstaging a deletion keeps the file in the next commit, deleted on disk", () => {
        fs.writeFile("/a.txt", "keep");
        run("git add a.txt");
        run('git commit -m "first"');
        run("git rm a.txt");
        expect(snap().work).toMatchObject({ staged: ["a.txt"], removed: ["a.txt"] });
        const unstage = byId(workspaceActions({ snapshot: snap() }), "unstage:a.txt");
        expect(unstage).toMatchObject({
            command: "git restore --staged a.txt",
            hintKey: "graph.work.unstage.hintRemoved",
        });
        expect(isMistake(run(unstage.command), unstage.command)).toBe(false);
        expect(snap().work).toMatchObject({ staged: [], removed: [], modified: ["a.txt"] });
        expect(fs.getFileContents("/a.txt")).toBeNull();
    });

    it("says that unstaging a deletion git rm --cached staged keeps the file, which is still on disk", () => {
        fs.writeFile("/a.txt", "keep");
        run("git add a.txt");
        run('git commit -m "first"');
        run("git rm --cached a.txt");
        expect(snap().work).toMatchObject({ staged: ["a.txt"], removed: ["a.txt"], untracked: ["a.txt"] });
        const unstage = byId(workspaceActions({ snapshot: snap() }), "unstage:a.txt");
        expect(unstage).toMatchObject({
            command: "git restore --staged a.txt",
            hintKey: "graph.work.unstage.hintTracked",
        });
        expect(isMistake(run(unstage.command), unstage.command)).toBe(false);
        expect(hasWork(snap())).toBe(false);
        expect(fs.getFileContents("/a.txt")).toBe("keep");
    });

    it("shows edits with git diff and discards them only after a warning", () => {
        run("touch a.txt");
        run("git add a.txt");
        run('git commit -m "first"');
        fs.writeFile("/a.txt", "edited");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).toEqual(["add:a.txt", "add-patch", "diff", "discard:a.txt", "status"]);
        expect(byId(actions, "add-patch").command).toBe("git add -p");
        expect(run(byId(actions, "diff").command).join("\n")).toContain("+edited");

        const discard = byId(actions, "discard:a.txt");
        expect(discard.danger).toBe(true);
        run(discard.command);
        expect(hasWork(snap())).toBe(false);
        expect(fs.getFileContents("/a.txt")).toBe("");
    });

    it("lists a file that is staged and edited again under both", () => {
        run("touch a.txt");
        run("git add a.txt");
        run('git commit -m "first"');
        fs.writeFile("/a.txt", "one");
        run("git add a.txt");
        fs.writeFile("/a.txt", "two");
        expect(unstagedPaths(snap())).toEqual(["a.txt"]);
        expect(ids(workspaceActions({ snapshot: snap() }))).toEqual([
            "commit",
            "add:a.txt",
            "add-patch",
            "diff",
            "diff-staged",
            "unstage:a.txt",
            "discard:a.txt",
            "status",
        ]);
    });

    it("caps the per-file rows and keeps git add -A for the rest", () => {
        run("touch a.txt b.txt c.txt d.txt e.txt f.txt");
        const actions = workspaceActions({ snapshot: snap() });
        expect(actions.filter(a => a.id.startsWith("add:"))).toHaveLength(MAX_FILE_ACTIONS);
        const addAll = byId(actions, "add-all");
        expect(addAll).toMatchObject({ command: "git add -A", params: { count: "6" } });
        run(addAll.command);
        expect(snap().work.staged).toHaveLength(6);
    });

    it("quotes paths the terminal would split", () => {
        run("touch 'my notes.txt'");
        const add = byId(workspaceActions({ snapshot: snap() }), "add:my notes.txt");
        expect(add.command).toBe('git add "my notes.txt"');
        run(add.command);
        expect(snap().work.staged).toEqual(["my notes.txt"]);
    });

    describe("from a subfolder", () => {
        /** a.txt and src/b.txt committed, then edited; src/x.txt new; the terminal in src. */
        const inSrc = () => {
            run("mkdir src");
            fs.writeFile("/a.txt", "a");
            fs.writeFile("/src/b.txt", "b");
            run("git add -A");
            run('git commit -m "first"');
            fs.writeFile("/a.txt", "a2");
            fs.writeFile("/src/b.txt", "b2");
            run("cd src");
            run("touch x.txt");
            expect(cp.getCurrentDirectory()).toBe("/src");
            return { snapshot: snap(), cwd: "src" };
        };

        it("names every file from the terminal's folder, and each row works there", () => {
            const actions = workspaceActions(inSrc());
            expect(actions.map(a => [a.id, a.command])).toEqual([
                ["add-all", "git add -A"],
                ["add:a.txt", "git add ../a.txt"],
                ["add:src/b.txt", "git add b.txt"],
                ["add:src/x.txt", "git add x.txt"],
                ["add-patch", "git add -p"],
                ["diff", "git diff"],
                ["discard:a.txt", "git restore ../a.txt"],
                ["discard:src/b.txt", "git restore b.txt"],
                ["status", "git status"],
            ]);
            for (const action of actions) {
                expect(isMistake(run(action.command), action.command), action.command).toBe(false);
            }
        });

        it("stages the whole repository with git add -A, as many files as the row says", () => {
            const addAll = byId(workspaceActions(inSrc()), "add-all");
            expect(addAll.params.count).toBe("3");
            run(addAll.command);
            expect(snap().work).toMatchObject({ staged: ["a.txt", "src/b.txt", "src/x.txt"], modified: [] });
        });

        it("unstages from there too", () => {
            const ctx = inSrc();
            run("git add -A");
            const staged = workspaceActions({ ...ctx, snapshot: snap() });
            expect(byId(staged, "unstage:a.txt").command).toBe("git restore --staged ../a.txt");
            for (const path of ["a.txt", "src/b.txt", "src/x.txt"]) {
                const unstage = byId(staged, `unstage:${path}`);
                expect(isMistake(run(unstage.command), unstage.command)).toBe(false);
            }
            expect(snap().work.staged).toEqual([]);
        });

        it("unstages from there before the first commit", () => {
            run("mkdir src");
            fs.writeFile("/a.txt", "a");
            run("cd src");
            run("git add ../a.txt");
            const unstage = byId(workspaceActions({ snapshot: snap(), cwd: "src" }), "unstage:a.txt");
            expect(unstage.command).toBe("git rm --cached ../a.txt");
            expect(isMistake(run(unstage.command), unstage.command)).toBe(false);
            expect(snap().work).toMatchObject({ staged: [], untracked: ["a.txt"] });
        });
    });

    /** main and topic both change a.txt; `git <command> topic` (or its commit) stops on a conflict. */
    const conflictWith = (command: string) => {
        fs.writeFile("/a.txt", "base");
        run("git add a.txt");
        run('git commit -m "base"');
        run("git switch -c topic");
        fs.writeFile("/a.txt", "topic");
        run('git commit -am "topic"');
        const topic = repo.getHeadCommitId()!;
        run("git switch main");
        fs.writeFile("/a.txt", "main");
        run('git commit -am "main"');
        run(command.replace("<topic>", topic.slice(0, 7)));
        expect(snap().work.conflicted).toEqual(["a.txt"]);
    };

    it("offers the conflict editor and a way out, but no commit, over a conflict", () => {
        conflictWith("git merge topic");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).toEqual(["mergetool", "abort", "status"]);
        expect(byId(actions, "mergetool").command).toBe("git mergetool");
        expect(run("git mergetool").join("\n")).toContain("__OPEN_MERGETOOL__");

        const abort = byId(actions, "abort");
        expect(abort).toMatchObject({ command: "git merge --abort", labelKey: "graph.work.abortMerge.label" });
        run(abort.command);
        expect(snap().operation).toBeNull();
        expect(hasWork(snap())).toBe(false);
    });

    it("never stages a file that still has conflict markers, and leaves out add-all while conflicts last", () => {
        conflictWith("git merge topic");
        run("touch n1.txt n2.txt");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).toEqual(["mergetool", "add:n1.txt", "add:n2.txt", "abort", "status"]);
        for (const add of actions.filter(action => action.id.startsWith("add:"))) run(add.command);
        expect(snap().work).toMatchObject({ staged: ["n1.txt", "n2.txt"], conflicted: ["a.txt"] });
    });

    it("finishes a resolved merge with a merge commit", () => {
        conflictWith("git merge topic");
        fs.writeFile("/a.txt", "both");
        run("git add a.txt");
        const commit = byId(workspaceActions({ snapshot: snap() }), "commit");
        expect(commit).toMatchObject({
            labelKey: "graph.work.commit.labelMerge",
            hintKey: "graph.work.commit.hintMerge",
        });
        run('git commit -m "merge"');
        expect(snap().commits[repo.getHeadCommitId()!]?.isMerge).toBe(true);
    });

    /** a.txt goes 1, 2, 3 on main; reverting the middle commit stops on a conflict. */
    const revertConflict = () => {
        for (const content of ["1", "2", "3"]) {
            fs.writeFile("/a.txt", content);
            run("git add a.txt");
            run(`git commit -m "${content}"`);
        }
        run("git revert HEAD~1");
        expect(snap()).toMatchObject({ operation: "revert", work: { conflicted: ["a.txt"] } });
    };

    it.each([
        ["merge", () => conflictWith("git merge topic"), "main", "git commit", "graph.work.commit.hintMerge"],
        [
            "rebase",
            () => conflictWith("git rebase topic"),
            "topic",
            "git rebase --continue",
            "graph.work.continueRebase.hintNothing",
        ],
        [
            "cherry-pick",
            () => conflictWith("git cherry-pick <topic>"),
            "main",
            "git cherry-pick --skip",
            "graph.work.skipCherryPick.hint",
        ],
        ["revert", revertConflict, "3", "git revert --skip", "graph.work.skipRevert.hint"],
    ])("finishes a stopped %s whose resolution left nothing to stage", (operation, stop, ours, command, hintKey) => {
        stop();
        // Resolved to HEAD's own version: nothing staged, nothing changed, but still stopped.
        fs.writeFile("/a.txt", ours);
        run("git add a.txt");
        const snapshot = snap();
        expect(snapshot).toMatchObject({
            operation,
            work: { staged: [], modified: [], untracked: [], conflicted: [] },
        });
        expect(hasWork(snapshot)).toBe(true);

        const actions = workspaceActions({ snapshot });
        expect(actions[0]).toMatchObject({ command, hintKey });
        expect(ids(actions).slice(1)).toEqual(["abort", "status"]);
        expect(isMistake(run(command), command)).toBe(false);
        // A plain `git commit` opens the message box; the message finishes it.
        if (operation === "merge") run('git commit -m "merge"');
        expect(snap().operation).toBeNull();
        expect(hasWork(snap())).toBe(false);
    });

    it("offers no rebase --continue while tracked files have unstaged edits, which Git refuses", () => {
        fs.writeFile("/b.txt", "b");
        run("git add b.txt");
        conflictWith("git rebase topic");
        fs.writeFile("/a.txt", "both");
        run("git add a.txt");
        fs.writeFile("/b.txt", "edited");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).not.toContain("continue");
        run("git rebase --continue");
        expect(snap().operation).toBe("rebase");

        run(byId(actions, "add:b.txt").command);
        const next = byId(workspaceActions({ snapshot: snap() }), "continue");
        expect(next.hintKey).toBe("graph.work.continueRebase.hint");
        run(next.command);
        expect(snap().operation).toBeNull();
    });

    it.each([
        ["rebase", "git rebase topic", "continueRebase"],
        ["cherry-pick", "git cherry-pick <topic>", "continueCherryPick"],
    ])("carries a resolved %s on with --continue instead of a plain commit", (operation, command, kind) => {
        conflictWith(command);
        expect(byId(workspaceActions({ snapshot: snap() }), "abort").command).toBe(`git ${operation} --abort`);
        fs.writeFile("/a.txt", "both");
        run("git add a.txt");
        const actions = workspaceActions({ snapshot: snap() });
        expect(ids(actions)).not.toContain("commit");
        const next = byId(actions, "continue");
        expect(next).toMatchObject({ command: `git ${operation} --continue`, labelKey: `graph.work.${kind}.label` });
        run(next.command);
        expect(snap().operation).toBeNull();
    });

    it("says that no branch moves when HEAD is detached", () => {
        fs.writeFile("/a.txt", "1");
        run("git add a.txt");
        run('git commit -m "one"');
        run(`git switch --detach ${repo.getHeadCommitId()}`);
        fs.writeFile("/a.txt", "2");
        run("git add a.txt");
        expect(byId(workspaceActions({ snapshot: snap() }), "commit").hintKey).toBe("graph.work.commit.hintDetached");
    });
});

describe("inspectActions", () => {
    it("offers git log only once there is history", () => {
        run("git init");
        expect(ids(inspectActions({ snapshot: snap() }))).toEqual(["touch", "status"]);
        run("touch a.txt");
        run("git add a.txt");
        run('git commit -m "first"');
        expect(ids(inspectActions({ snapshot: snap() }))).toEqual(["touch", "status", "log"]);
    });

    it("offers only stepping into a freshly cloned repository while the terminal is outside it", () => {
        run("git clone https://github.com/octocat/Hello-World.git");
        fs.writeFile("/Hello-World/notes.txt", "new");
        const ctx = { snapshot: snap(), enterPath: "Hello-World" };
        expect(hasWork(ctx.snapshot)).toBe(true);
        // Git commands fail out here, and a new file would land outside the repository.
        for (const command of ["git status", "git log --oneline", "git add notes.txt"]) {
            expect(isMistake(run(command), command), command).toBe(true);
        }
        expect(workspaceActions(ctx)).toEqual([]);
        expect(ids(startActions(ctx))).toEqual(["cd"]);
        const actions = inspectActions(ctx);
        expect(ids(actions)).toEqual(["cd"]);
        run(actions[0]!.command);
        expect(cp.getCurrentDirectory()).toBe("/Hello-World");
        expect(repo.isInRepository(cp.getCurrentDirectory())).toBe(true);
        expect(ids(inspectActions({ snapshot: snap() }))).toEqual(["touch", "status", "log"]);
        expect(ids(workspaceActions({ snapshot: snap() }))).toEqual(["add:notes.txt", "status"]);
    });
});

describe("helpers", () => {
    it("quotes only what needs quoting", () => {
        expect(quotePath("src/app.js")).toBe("src/app.js");
        expect(quotePath("my file.txt")).toBe('"my file.txt"');
        expect(quotePath('say "hi".txt')).toBe('"say \\"hi\\".txt"');
    });

    it("writes a repository path from the terminal's folder", () => {
        expect(pathFrom("", "a.txt")).toBe("a.txt");
        expect(pathFrom("src", "a.txt")).toBe("../a.txt");
        expect(pathFrom("src", "src/x.txt")).toBe("x.txt");
        expect(pathFrom("src/deep", "src/x.txt")).toBe("../x.txt");
        expect(pathFrom("src", "srcx/y.txt")).toBe("../srcx/y.txt");
        expect(pathFrom("a/b", "a/b/c/d.txt")).toBe("c/d.txt");
    });

    it("names the folder a clone creates", () => {
        expect(cloneDirectory("https://github.com/octocat/Hello-World.git")).toBe("Hello-World");
        expect(cloneDirectory("git@github.com:me/tool.git")).toBe("tool");
        expect(cloneDirectory("https://example.com/repo/")).toBe("repo");
    });

    it("accepts plain file names and folders, and nothing the shell or Git would trip over", () => {
        for (const ok of ["notes.txt", "README.md", "src/app.js", ".gitignore", "a-b_c.1"]) {
            expect(isValidFileName(ok)).toBe(true);
        }
        for (const bad of [
            "",
            "my file",
            "../x",
            "a/../b",
            ".git/config",
            "-rf",
            "a/",
            "x;rm",
            "$(x)",
            "a".repeat(61),
        ]) {
            expect(isValidFileName(bad)).toBe(false);
        }
    });
});

describe("translations", () => {
    const kinds = new Set<string>();
    beforeEach(() => {
        fs = new FileSystem();
        repo = new GitRepository(fs);
        cp = new CommandProcessor(fs, repo, new ProgressManager());
    });

    it("has a label and a hint for every action, in English and German", () => {
        const all: GraphAction[] = [
            ...startActions({ snapshot: snap(), cloneUrl: "x/y.git", levelCards: new Set(["clone"]) }),
        ];
        run("git init");
        all.push(...startActions({ snapshot: snap() }), ...inspectActions({ snapshot: snap(), enterPath: "y" }));
        run("touch a.txt b.txt");
        run("git add a.txt");
        all.push(...workspaceActions({ snapshot: snap() }));
        run('git commit -m "x"');
        fs.writeFile("/a.txt", "edit");
        run("git add b.txt");
        all.push(...workspaceActions({ snapshot: snap() }), ...inspectActions({ snapshot: snap() }));
        // Every operation that can stop: its abort, and its way on, with something staged or not.
        for (const operation of ["merge", "rebase", "cherry-pick", "revert"] as const) {
            for (const staged of [["b.txt"], []]) {
                const work = { staged, modified: [], untracked: [], conflicted: [] };
                all.push(...workspaceActions({ snapshot: { ...snap(), operation, work } }));
            }
        }
        run("git rm -f a.txt");
        all.push(...workspaceActions({ snapshot: snap() }));
        run("git restore --staged a.txt");
        run("git restore a.txt");
        run("git rm --cached a.txt");
        all.push(...workspaceActions({ snapshot: snap() }));
        for (const action of all) {
            kinds.add(action.labelKey);
            for (const table of [en, de] as Record<string, string>[]) {
                expect(table[action.labelKey], action.labelKey).toBeTruthy();
                expect(table[action.hintKey], action.hintKey).toBeTruthy();
            }
        }
        for (const key of [
            "graph.work.commit.labelMerge",
            "graph.work.continueRebase.hintNothing",
            "graph.work.skipCherryPick.hint",
            "graph.work.skipRevert.hint",
            "graph.work.unstage.hintRemoved",
            "graph.work.unstage.hintTracked",
        ]) {
            expect(
                all.some(action => action.labelKey === key || action.hintKey === key),
                key,
            ).toBe(true);
        }
        for (const variant of ["hintFirst", "hintDetached"]) {
            expect((en as Record<string, string>)[`graph.work.commit.${variant}`]).toBeTruthy();
            expect((de as Record<string, string>)[`graph.work.commit.${variant}`]).toBeTruthy();
        }
        expect(kinds.size).toBeGreaterThanOrEqual(12);
    });
});
