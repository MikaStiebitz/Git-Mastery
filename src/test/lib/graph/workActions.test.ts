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
    quotePath,
    startActions,
    unstagedPaths,
    workspaceActions,
} from "~/lib/graph/workActions";
import { fillName } from "~/lib/graph/gestures";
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
    it("offers git init and git status before there is a repository, and both work", () => {
        const actions = startActions({ snapshot: snap() });
        expect(actions.map(a => a.command)).toEqual(["git init", "git status"]);
        expect(run("git status").join("\n")).toContain("not a git repository");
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

    it("caps the per-file rows and keeps git add . for the rest", () => {
        run("touch a.txt b.txt c.txt d.txt e.txt f.txt");
        const actions = workspaceActions({ snapshot: snap() });
        expect(actions.filter(a => a.id.startsWith("add:"))).toHaveLength(MAX_FILE_ACTIONS);
        expect(byId(actions, "add-all").command).toBe("git add .");
        run("git add .");
        expect(snap().work.staged).toHaveLength(6);
    });

    it("quotes paths the terminal would split", () => {
        run("touch 'my notes.txt'");
        const add = byId(workspaceActions({ snapshot: snap() }), "add:my notes.txt");
        expect(add.command).toBe('git add "my notes.txt"');
        run(add.command);
        expect(snap().work.staged).toEqual(["my notes.txt"]);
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

    it("finishes a resolved merge with a merge commit", () => {
        conflictWith("git merge topic");
        fs.writeFile("/a.txt", "both");
        run("git add a.txt");
        const commit = byId(workspaceActions({ snapshot: snap() }), "commit");
        expect(commit.hintKey).toBe("graph.work.commit.hintMerge");
        run('git commit -m "merge"');
        expect(snap().commits[repo.getHeadCommitId()!]?.isMerge).toBe(true);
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
    it("offers git log only once there is history, and cd only outside the repository", () => {
        run("git init");
        expect(ids(inspectActions({ snapshot: snap() }))).toEqual(["touch", "status"]);
        run("touch a.txt");
        run("git add a.txt");
        run('git commit -m "first"');
        expect(ids(inspectActions({ snapshot: snap() }))).toEqual(["touch", "status", "log"]);
        expect(ids(inspectActions({ snapshot: snap(), enterPath: "Hello-World" }))[0]).toBe("cd");
    });

    it("steps into a freshly cloned repository", () => {
        run("git clone https://github.com/octocat/Hello-World.git");
        const cd = byId(inspectActions({ snapshot: snap(), enterPath: "Hello-World" }), "cd");
        run(cd.command);
        expect(cp.getCurrentDirectory()).toBe("/Hello-World");
        expect(repo.isInRepository(cp.getCurrentDirectory())).toBe(true);
    });
});

describe("helpers", () => {
    it("quotes only what needs quoting", () => {
        expect(quotePath("src/app.js")).toBe("src/app.js");
        expect(quotePath("my file.txt")).toBe('"my file.txt"');
        expect(quotePath('say "hi".txt')).toBe('"say \\"hi\\".txt"');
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
        // Every operation that can stop: its abort, and its way on.
        for (const operation of ["merge", "rebase", "cherry-pick", "revert"] as const) {
            const stopped = { ...snap(), operation, work: { ...snap().work, conflicted: [] } };
            all.push(...workspaceActions({ snapshot: stopped }));
        }
        for (const action of all) {
            kinds.add(action.labelKey);
            for (const table of [en, de] as Record<string, string>[]) {
                expect(table[action.labelKey], action.labelKey).toBeTruthy();
                expect(table[action.hintKey], action.hintKey).toBeTruthy();
            }
        }
        for (const variant of ["hintFirst", "hintDetached"]) {
            expect((en as Record<string, string>)[`graph.work.commit.${variant}`]).toBeTruthy();
            expect((de as Record<string, string>)[`graph.work.commit.${variant}`]).toBeTruthy();
        }
        expect(kinds.size).toBeGreaterThanOrEqual(12);
    });
});
