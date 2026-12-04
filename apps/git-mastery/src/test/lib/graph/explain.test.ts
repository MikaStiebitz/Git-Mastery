import { describe, it, expect } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { OPEN_PATCH_MARKER, type PatchAnswer } from "~/models/git/patch";
import { splitChainedCommands } from "~/commands/base/CommandParser";
import { takeSnapshot, EMPTY_SNAPSHOT } from "~/lib/graph/snapshot";
import { diffSnapshots } from "~/lib/graph/diff";
import { commitLabel, explainStep } from "~/lib/graph/explain";
import type { CommitInfo, ExplainChip, ExplainToken, Explanation, RepoSnapshot } from "~/lib/graph/types";
import en from "~/translations/en/graphExplain";
import de from "~/translations/de/graphExplain";

/** Every explanation any test produced, so the translation check covers every key/params pair. */
const produced: Explanation[] = [];

function remember(explanation: Explanation): Explanation {
    produced.push(explanation);
    return explanation;
}

/** What the terminal treats as a failed command. */
const isError = (line: string): boolean => /^(fatal|error):|is not a git command|command not found/.test(line);

/** A terminal session on the real engine. */
class Session {
    readonly fs = new FileSystem();
    readonly repo = new GitRepository(this.fs);
    readonly cp = new CommandProcessor(this.fs, this.repo, new ProgressManager());
    private labels = new Map<string, string>();

    /** Runs commands as setup and fails the test if one of them errors. */
    run(...commands: string[]): void {
        for (const command of commands) {
            const out = this.cp.processCommand(command);
            if (out.some(isError)) throw new Error(`${command}\n${out.join("\n")}`);
        }
    }

    write(path: string, content: string): void {
        this.fs.writeFile(path, content);
    }

    /** Writes a file, stages it and commits it. */
    commit(path: string, content: string, message: string): string {
        this.write(path, content);
        this.run(`git add ${path.replace(/^\//, "")}`, `git commit -m "${message}"`);
        return this.repo.getHeadCommitId()!;
    }

    /** Runs one command (or an action standing in for it) and explains it. */
    step(command: string, action?: () => void): Explanation {
        const before = takeSnapshot(this.repo);
        let failed = false;
        if (action) action();
        else failed = this.cp.processCommand(command).some(isError);
        return this.explain(command, before, failed);
    }

    /** Runs a chained line one command at a time, the way the terminal does, as one step. */
    chain(line: string): Explanation {
        const before = takeSnapshot(this.repo);
        const outputs = splitChainedCommands(line).map(part => this.cp.processCommand(part));
        return this.explain(
            line,
            before,
            outputs.some(out => out.some(isError)),
        );
    }

    /** Opens the hunk picker with `command` and answers it: one step, as the terminal records it. */
    patch(command: string, answers: PatchAnswer[]): Explanation {
        return this.step(command, () => {
            expect(this.cp.processCommand(command)).toEqual([OPEN_PATCH_MARKER]);
            this.repo.finishPatchSession(answers);
        });
    }

    private explain(command: string, before: RepoSnapshot, failed: boolean): Explanation {
        const after = takeSnapshot(this.repo);
        for (const commit of Object.values({ ...before.commits, ...after.commits })) {
            this.labels.set(commit.id, commitLabel(commit));
        }
        return remember(explainStep({ before, after, diff: diffSnapshots(before, after), command, failed }));
    }

    id(rev: string): string {
        const id = this.repo.resolveCommit(rev);
        if (!id) throw new Error(`no commit ${rev}`);
        return id;
    }

    label(id: string): string {
        const known = this.labels.get(id);
        if (known) return known;
        const commit = this.repo.getCommit(id);
        if (!commit) throw new Error(`unknown commit ${id}`);
        return commitLabel(commit);
    }

    /** Params as readable strings: `C3`, `main`, `origin/main`, `v1`, `a.txt`, `2`, `git commit`. */
    params(explanation: Explanation): Record<string, string> {
        return Object.fromEntries(Object.entries(explanation.params).map(([name, token]) => [name, this.token(token)]));
    }

    token(token: ExplainToken): string {
        switch (token.type) {
            case "commit":
                return this.label(token.id);
            case "branch":
            case "remote":
            case "tag":
                return token.name;
            case "file":
                return token.path;
            case "count":
                return String(token.value);
            case "code":
                return token.value;
        }
    }

    /** Chips as short strings, so a whole list can be compared at once. */
    chips(explanation: Explanation): string[] {
        const ref = (id: string | null) => (id === null ? "-" : this.label(id));
        return explanation.chips.map((chip: ExplainChip) => {
            switch (chip.type) {
                case "newCommit":
                    return `+${this.label(chip.id)}${chip.copyOf ? `=${this.label(chip.copyOf)}` : ""}`;
                case "lostCommit":
                    return `-${this.label(chip.id)}`;
                case "branch":
                case "remote":
                case "tag":
                    return `${chip.type} ${chip.move.name} ${ref(chip.move.from)}>${ref(chip.move.to)} ${chip.move.kind}`;
                case "renamed":
                    return `renamed ${chip.from}>${chip.to}`;
                case "head":
                    return `head ${chip.from.kind === "branch" ? chip.from.name : ref(chip.from.id)}>${chip.to.kind === "branch" ? chip.to.name : ref(chip.to.id)}`;
                case "staged":
                case "unstaged":
                case "worktree":
                case "created":
                case "conflict":
                    return `${chip.type} ${chip.paths.join(",")}`;
                case "stash":
                    return `stash ${chip.delta}`;
            }
        });
    }
}

/** A repository with two commits on main. */
function twoCommits(): Session {
    const s = new Session();
    s.run("git init");
    s.commit("/a.txt", "a\n", "first");
    s.commit("/a.txt", "a\nb\n", "second");
    return s;
}

/**
 * main: C1 - C2 - C4, feature: C1 - C2 - C3 (C3 changes b.txt, C4 changes c.txt), HEAD on main.
 */
function diverged(): Session {
    const s = twoCommits();
    s.run("git switch -c feature");
    s.commit("/b.txt", "b\n", "feature work");
    s.run("git switch main");
    s.commit("/c.txt", "c\n", "main work");
    return s;
}

describe("explainStep on the real engine", () => {
    describe("starting out", () => {
        it("git init: an empty repository with an unborn branch", () => {
            const s = new Session();
            const e = s.step("git init");
            expect(e.kind).toBe("init");
            expect(e.key).toBe("graph.explain.init");
            expect(s.params(e)).toEqual({ branch: "main" });
            expect(e.tone).toBe("success");
            expect(e.chips).toEqual([]);
        });

        it("the first commit creates the branch", () => {
            const s = new Session();
            s.run("git init");
            s.write("/a.txt", "a\n");
            s.run("git add a.txt");
            const e = s.step('git commit -m "first"');
            const c1 = s.id("HEAD");
            expect(e.kind).toBe("initialCommit");
            expect(e.key).toBe("graph.explain.initialCommit");
            expect(s.params(e)).toEqual({ commit: "C1", branch: "main" });
            expect(s.label(c1)).toBe("C1");
            expect(s.chips(e)).toEqual(["+C1", "branch main ->C1 created", "head main>main"]);
        });

        it("git init, add and commit chained in one line tell the commit", () => {
            const s = new Session();
            s.write("/a.txt", "a\n");
            const e = s.step('git init && git add a.txt && git commit -m "first"', () =>
                s.run("git init", "git add a.txt", 'git commit -m "first"'),
            );
            expect(e.kind).toBe("initialCommit");
        });

        it("git clone: every commit, the branch and its remote-tracking branch", () => {
            const s = new Session();
            const e = s.step("git clone https://github.com/user/repo.git");
            expect(e.kind).toBe("clone");
            expect(e.key).toBe("graph.explain.clone.other");
            expect(s.params(e)).toEqual({ count: "3", branch: "main", remote: "origin/main" });
            expect(s.chips(e)).toContain("remote origin/main ->C3 created");
        });
    });

    describe("commits", () => {
        it("a commit moves the branch and HEAD", () => {
            const s = twoCommits();
            s.write("/a.txt", "a\nb\nc\n");
            s.run("git add a.txt");
            const e = s.step('git commit -m "third"');
            expect(e.kind).toBe("commit");
            expect(e.key).toBe("graph.explain.commit.one");
            expect(s.params(e)).toEqual({ commit: "C3", count: "1", branch: "main", from: "C2", to: "C3" });
            expect(e.tone).toBe("success");
            expect(s.chips(e)).toEqual(["+C3", "branch main C2>C3 forward", "head main>main"]);
        });

        it("git commit -a takes the change straight from the working tree", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            const e = s.step('git commit -am "all"');
            expect(e.key).toBe("graph.explain.commit.one");
            // The change went into the commit; the file on disk did not change.
            expect(s.chips(e)).not.toContain("worktree a.txt");
            expect(s.chips(e)).toContain("+C3");
        });

        it("a commit on a detached HEAD belongs to no branch", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD~1")}`);
            s.write("/x.txt", "x\n");
            s.run("git add x.txt");
            const e = s.step('git commit -m "floating"');
            expect(e.kind).toBe("detachedCommit");
            expect(e.key).toBe("graph.explain.detachedCommit.one");
            expect(s.params(e)).toEqual({ commit: "C3", count: "1", command: "git switch -c <name>" });
            expect(s.chips(e)).toEqual(["+C3", "head C1>C3"]);
        });

        it("--amend with a new message makes a new commit and leaves the old one behind", () => {
            const s = twoCommits();
            const e = s.step('git commit --amend -m "second, better"');
            expect(e.kind).toBe("amend");
            expect(e.key).toBe("graph.explain.amend");
            expect(s.params(e)).toEqual({ new: "C3", old: "C2", branch: "main" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["+C3", "-C2", "branch main C2>C3 rewritten", "head main>main"]);
        });

        it("--amend --no-edit with an extra file is still an amend", () => {
            const s = twoCommits();
            s.write("/extra.txt", "x\n");
            s.run("git add extra.txt");
            const e = s.step("git commit --amend --no-edit");
            expect(e.kind).toBe("amend");
            expect(s.params(e)).toEqual({ new: "C3", old: "C2", branch: "main" });
        });

        it("--amend without changes is a copy of the old commit", () => {
            const s = twoCommits();
            const e = s.step("git commit --amend --no-edit");
            expect(e.kind).toBe("amend");
            expect(s.chips(e)).toEqual(["+C3=C2", "-C2", "branch main C2>C3 rewritten", "head main>main"]);
        });

        it("amending a merge commit is an amend, not a merge", () => {
            const s = diverged();
            s.run('git merge feature -m "merge feature"');
            const e = s.step('git commit --amend -m "merge feature, reworded"');
            expect(e.kind).toBe("amend");
            expect(s.params(e)).toEqual({ new: "C6", old: "C5", branch: "main" });
        });

        it("an amend on a detached HEAD names HEAD", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD")}`);
            const e = s.step('git commit --amend -m "detached fix"');
            expect(e.kind).toBe("amend");
            expect(s.params(e)).toEqual({ new: "C3", old: "C2", branch: "HEAD" });
        });
    });

    describe("branches and HEAD", () => {
        it("git branch creates a label and leaves HEAD alone", () => {
            const s = twoCommits();
            const e = s.step("git branch feature");
            expect(e.kind).toBe("branchCreate");
            expect(e.key).toBe("graph.explain.branchCreate");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C2" });
            expect(e.tone).toBe("info");
            expect(s.chips(e)).toEqual(["branch feature ->C2 created"]);
        });

        it("git branch at an older commit", () => {
            const s = twoCommits();
            const e = s.step("git branch old HEAD~1");
            expect(s.params(e)).toEqual({ branch: "old", commit: "C1" });
        });

        it.each(["git switch -c feature", "git checkout -b feature"])("%s creates a branch and switches to it", cmd => {
            const s = twoCommits();
            const e = s.step(cmd);
            expect(e.kind).toBe("createSwitch");
            expect(e.key).toBe("graph.explain.createSwitch");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C2" });
            expect(s.chips(e)).toEqual(["branch feature ->C2 created", "head main>feature"]);
        });

        it("switching to a branch on the same commit changes only HEAD", () => {
            const s = twoCommits();
            s.run("git branch feature");
            const e = s.step("git switch feature");
            expect(e.kind).toBe("switch");
            expect(e.key).toBe("graph.explain.switch.same");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C2" });
            expect(s.chips(e)).toEqual(["head main>feature"]);
        });

        it("switching to a branch on another commit", () => {
            const s = diverged();
            const e = s.step("git switch feature");
            expect(e.key).toBe("graph.explain.switch");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C3" });
        });

        it("git switch -C moves an existing branch and switches to it", () => {
            const s = diverged();
            const e = s.step("git switch -C feature HEAD~1");
            expect(e.kind).toBe("switch");
            expect(e.key).toBe("graph.explain.switch.forced");
            expect(s.params(e)).toEqual({ branch: "feature", from: "C3", to: "C2" });
        });

        it("checking out a commit detaches HEAD", () => {
            const s = twoCommits();
            const e = s.step(`git checkout ${s.id("HEAD~1").slice(0, 7)}`);
            expect(e.kind).toBe("detach");
            expect(e.key).toBe("graph.explain.detach");
            expect(s.params(e)).toEqual({ commit: "C1" });
            expect(s.chips(e)).toEqual(["head main>C1"]);
        });

        it("moving a detached HEAD keeps it detached", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD~1")}`);
            const e = s.step(`git checkout ${s.id("main")}`);
            expect(e.key).toBe("graph.explain.detach.move");
            expect(s.params(e)).toEqual({ from: "C1", to: "C2" });
        });

        it("switching to a branch that has no commits yet", () => {
            const s = new Session();
            s.run("git init");
            const e = s.step("git switch -c feature");
            expect(e.kind).toBe("switch");
            expect(e.key).toBe("graph.explain.switch.unborn");
            expect(s.params(e)).toEqual({ branch: "feature" });
        });

        it("git branch -d of a merged branch only removes the label", () => {
            const s = twoCommits();
            s.run("git branch feature");
            const e = s.step("git branch -d feature");
            expect(e.kind).toBe("branchDelete");
            expect(e.key).toBe("graph.explain.branchDelete");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C2" });
            expect(e.tone).toBe("info");
            expect(s.chips(e)).toEqual(["branch feature C2>- deleted"]);
        });

        it("git branch -D of unmerged work makes its commits unreachable", () => {
            const s = diverged();
            const e = s.step("git branch -D feature");
            expect(e.key).toBe("graph.explain.branchDelete.lost.one");
            expect(s.params(e)).toEqual({ branch: "feature", count: "1", commit: "C3" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["-C3", "branch feature C3>- deleted"]);
        });

        it("git branch -D losing several commits", () => {
            const s = diverged();
            s.run("git switch feature");
            s.commit("/b.txt", "b2\n", "more feature work");
            s.run("git switch main");
            const e = s.step("git branch -D feature");
            expect(e.key).toBe("graph.explain.branchDelete.lost.other");
            expect(s.params(e)).toMatchObject({ branch: "feature", count: "2" });
        });

        it("git branch -m renames without touching any commit", () => {
            const s = twoCommits();
            const e = s.step("git branch -m main trunk");
            expect(e.kind).toBe("branchRename");
            expect(e.key).toBe("graph.explain.branchRename");
            expect(s.params(e)).toEqual({ old: "main", new: "trunk", commit: "C2" });
            expect(s.chips(e)).toEqual(["renamed main>trunk", "head main>trunk"]);
        });

        it("git branch -f moves a branch that is not checked out", () => {
            const s = diverged();
            const e = s.step("git branch -f feature main");
            expect(e.kind).toBe("branchForce");
            expect(e.key).toBe("graph.explain.branchForce.lost.one");
            expect(s.params(e)).toEqual({ branch: "feature", from: "C3", to: "C4", count: "1" });
            expect(e.tone).toBe("danger");
        });

        it("git branch -f that loses nothing", () => {
            const s = twoCommits();
            s.run("git branch feature HEAD~1");
            const e = s.step("git branch -f feature main");
            expect(e.key).toBe("graph.explain.branchForce");
            expect(s.params(e)).toMatchObject({ branch: "feature", from: "C1", to: "C2" });
            expect(e.tone).toBe("info");
        });
    });

    describe("merging", () => {
        it("a fast-forward merge moves the branch without a new commit", () => {
            const s = twoCommits();
            s.run("git switch -c feature");
            s.commit("/b.txt", "b\n", "feature work");
            s.run("git switch main");
            const e = s.step("git merge feature");
            expect(e.kind).toBe("fastForward");
            expect(e.key).toBe("graph.explain.fastForward");
            expect(s.params(e)).toEqual({ branch: "main", from: "C2", to: "C3" });
            expect(e.tone).toBe("success");
            // b.txt is new in the working tree and in HEAD alike, so Git sees no working tree change.
            expect(s.chips(e)).toEqual(["branch main C2>C3 forward", "head main>main"]);
        });

        it("a merge commit has two parents", () => {
            const s = diverged();
            const e = s.step('git merge feature -m "merge feature"');
            expect(e.kind).toBe("merge");
            expect(e.key).toBe("graph.explain.merge");
            expect(s.params(e)).toEqual({ commit: "C5", source: "feature", branch: "main", first: "C4", second: "C3" });
            expect(s.chips(e)).toEqual(["+C5", "branch main C4>C5 forward", "head main>main"]);
        });

        it("--no-ff creates a merge commit even when a fast-forward was possible", () => {
            const s = twoCommits();
            s.run("git switch -c feature");
            s.commit("/b.txt", "b\n", "feature work");
            s.run("git switch main");
            const e = s.step('git merge --no-ff feature -m "merge"');
            expect(e.kind).toBe("merge");
        });

        it("a merge that conflicts stops and waits", () => {
            const s = conflicting();
            const e = s.step("git merge feature");
            expect(e.kind).toBe("conflict");
            expect(e.key).toBe("graph.explain.conflict.merge.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt", command: "git commit" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["conflict a.txt"]);
        });

        it("git merge --abort puts everything back", () => {
            const s = conflicting();
            s.cp.processCommand("git merge feature");
            const e = s.step("git merge --abort");
            expect(e.kind).toBe("abort");
            expect(e.key).toBe("graph.explain.abort.merge");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C4" });
        });

        it("staging a resolved file during a merge is staging, not a new conflict", () => {
            const s = conflicting();
            s.cp.processCommand("git merge feature");
            s.write("/a.txt", "resolved\n");
            const e = s.step("git add a.txt");
            expect(e.kind).toBe("stage");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
        });

        it("committing the resolution creates the merge commit", () => {
            const s = conflicting();
            s.cp.processCommand("git merge feature");
            s.write("/a.txt", "resolved\n");
            s.run("git add a.txt");
            const e = s.step('git commit -m "merge"');
            expect(e.kind).toBe("merge");
            expect(s.params(e)).toMatchObject({ commit: "C5", source: "feature", branch: "main" });
        });

        it("git status during a conflict changes nothing", () => {
            const s = conflicting();
            s.cp.processCommand("git merge feature");
            const e = s.step("git status");
            expect(e.kind).toBe("readOnly");
            expect(e.chips).toEqual([]);
        });

        it("--no-commit prepares the merge without committing", () => {
            const s = diverged();
            const e = s.step("git merge --no-commit --no-ff feature");
            expect(e.kind).toBe("merge");
            expect(e.key).toBe("graph.explain.merge.pending");
        });
    });

    describe("rebase", () => {
        it("rebase replays the commits as copies and leaves the originals behind", () => {
            const s = diverged();
            s.run("git switch feature");
            const e = s.step("git rebase main");
            expect(e.kind).toBe("rebase");
            expect(e.key).toBe("graph.explain.rebase.one");
            expect(s.params(e)).toEqual({ branch: "feature", onto: "main", count: "1" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["+C5=C3", "-C3", "branch feature C3>C5 rewritten", "head feature>feature"]);
        });

        it("rebasing several commits", () => {
            const s = diverged();
            s.run("git switch feature");
            s.commit("/d.txt", "d\n", "more feature work");
            const e = s.step("git rebase main");
            expect(e.key).toBe("graph.explain.rebase.other");
            expect(s.params(e)).toEqual({ branch: "feature", onto: "main", count: "2" });
            expect(s.chips(e).slice(0, 4)).toEqual(["+C6=C3", "+C7=C5", "-C3", "-C5"]);
        });

        it("git rebase main feature switches and rebases in one go", () => {
            const s = diverged();
            const e = s.step("git rebase main feature");
            expect(e.kind).toBe("rebase");
            expect(s.params(e)).toEqual({ branch: "feature", onto: "main", count: "1" });
        });

        it("rebase of a branch without own commits is a fast-forward", () => {
            const s = twoCommits();
            s.run("git branch behind HEAD~1", "git switch behind");
            const e = s.step("git rebase main");
            expect(e.kind).toBe("fastForward");
            expect(s.params(e)).toEqual({ branch: "behind", from: "C1", to: "C2" });
        });

        it("a rebase that conflicts, then continues", () => {
            const s = conflicting();
            s.run("git switch feature");
            const stopped = s.step("git rebase main");
            expect(stopped.kind).toBe("conflict");
            expect(stopped.key).toBe("graph.explain.conflict.rebase.one");
            expect(s.params(stopped)).toEqual({ count: "1", file: "a.txt", command: "git rebase --continue" });
            expect(s.chips(stopped)).toEqual(["head feature>C4", "conflict a.txt"]);

            s.write("/a.txt", "resolved\n");
            s.run("git add a.txt");
            const done = s.step("git rebase --continue");
            expect(done.kind).toBe("rebase");
            expect(done.key).toBe("graph.explain.rebase.one");
            expect(s.params(done)).toEqual({ branch: "feature", onto: "main", count: "1" });
            expect(s.chips(done).slice(0, 3)).toEqual(["+C5", "-C3", "branch feature C3>C5 rewritten"]);
        });

        it("git rebase --abort goes back to where the rebase started", () => {
            const s = conflicting();
            s.run("git switch feature");
            s.cp.processCommand("git rebase main");
            const e = s.step("git rebase --abort");
            expect(e.kind).toBe("abort");
            expect(e.key).toBe("graph.explain.abort.rebase");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C3" });
        });

        it("git rebase -i waits for the todo list", () => {
            const s = twoCommits();
            const e = s.step("git rebase -i HEAD~1");
            expect(e.kind).toBe("rebaseTodo");
            expect(e.key).toBe("graph.explain.rebaseTodo");
        });

        it("an interactive rebase that drops the last commit", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.cp.processCommand("git rebase -i HEAD~2");
            const todo = s.repo.rebaseTodoText().replace(/^pick (\w+) third$/m, "drop $1 third");
            s.write("/.git/rebase-merge/git-rebase-todo", todo);
            const e = s.step("git rebase --continue");
            expect(e.kind).toBe("rebase");
            expect(e.key).toBe("graph.explain.rebase.none");
            expect(s.params(e)).toEqual({ branch: "main", to: "C2" });
        });

        it("an interactive rebase that stops for an edit, an amend there, then continues", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.cp.processCommand("git rebase -i HEAD~2");
            const todo = s.repo.rebaseTodoText().replace(/^pick (\w+) second$/m, "edit $1 second");
            s.write("/.git/rebase-merge/git-rebase-todo", todo);
            const paused = s.step("git rebase --continue");
            expect(paused.kind).toBe("rebase");
            expect(paused.key).toBe("graph.explain.rebase.paused");
            expect(s.params(paused).command).toBe("git rebase --continue");

            const amended = s.step('git commit --amend -m "second, edited"');
            expect(amended.kind).toBe("amend");
            expect(s.params(amended).branch).toBe("HEAD");

            const done = s.step("git rebase --continue");
            expect(done.kind).toBe("rebase");
            expect(done.key).toBe("graph.explain.rebase.other");
            expect(s.params(done)).toEqual({ branch: "main", onto: "C1", count: "2" });
        });
    });

    describe("cherry-pick and revert", () => {
        it("cherry-pick copies a commit onto the current branch", () => {
            const s = diverged();
            const e = s.step(`git cherry-pick feature`);
            expect(e.kind).toBe("cherryPick");
            expect(e.key).toBe("graph.explain.cherryPick.one");
            expect(s.params(e)).toEqual({ source: "C3", commit: "C5", branch: "main" });
            expect(s.chips(e)).toEqual(["+C5=C3", "branch main C4>C5 forward", "head main>main"]);
        });

        it("cherry-picking two commits", () => {
            const s = diverged();
            s.run("git switch feature");
            s.commit("/d.txt", "d\n", "more feature work");
            s.run("git switch main");
            const e = s.step("git cherry-pick feature~1 feature");
            expect(e.key).toBe("graph.explain.cherryPick.other");
            expect(s.params(e)).toEqual({ count: "2", branch: "main" });
        });

        it("a cherry-pick that conflicts, then continues with the resolution", () => {
            const s = conflicting();
            const stopped = s.step("git cherry-pick feature");
            expect(stopped.key).toBe("graph.explain.conflict.cherryPick.one");
            expect(s.params(stopped).command).toBe("git cherry-pick --continue");
            s.write("/a.txt", "resolved\n");
            s.run("git add a.txt");
            const done = s.step("git cherry-pick --continue");
            expect(done.kind).toBe("cherryPick");
            // The resolution changed the patch, so the new commit is no copy any more.
            expect(done.key).toBe("graph.explain.cherryPick.unknown");
            expect(s.params(done)).toEqual({ commit: "C5", branch: "main" });
        });

        it("git cherry-pick --abort", () => {
            const s = conflicting();
            s.cp.processCommand("git cherry-pick feature");
            const e = s.step("git cherry-pick --abort");
            expect(e.key).toBe("graph.explain.abort.cherryPick");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C4" });
        });

        it("revert adds a commit that undoes another", () => {
            const s = twoCommits();
            const e = s.step("git revert HEAD");
            expect(e.kind).toBe("revert");
            expect(e.key).toBe("graph.explain.revert.one");
            expect(s.params(e)).toEqual({ source: "C2", commit: "C3" });
            expect(e.tone).toBe("success");
            expect(s.chips(e)).toEqual(["+C3", "branch main C2>C3 forward", "head main>main"]);
        });

        it("reverting a revert finds the reverted revert", () => {
            const s = twoCommits();
            s.run("git revert HEAD --no-edit");
            const e = s.step("git revert HEAD");
            expect(e.key).toBe("graph.explain.revert.one");
            expect(s.params(e)).toEqual({ source: "C3", commit: "C4" });
        });

        it("a revert that conflicts", () => {
            const s = twoCommits();
            s.commit("/a.txt", "a\nb\nc\n", "third");
            const e = s.step("git revert HEAD~1");
            expect(e.key).toBe("graph.explain.conflict.revert.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt", command: "git revert --continue" });
        });
    });

    describe("reset", () => {
        it.each([
            ["--soft", "graph.explain.reset.soft.one", "info", "staged a.txt"],
            ["--mixed", "graph.explain.reset.mixed.one", "info", "worktree a.txt"],
            ["", "graph.explain.reset.mixed.one", "info", "worktree a.txt"],
            ["--hard", "graph.explain.reset.hard.one", "danger", null],
        ])("git reset %s HEAD~1", (mode, key, tone, workChip) => {
            const s = twoCommits();
            const e = s.step(`git reset ${mode} HEAD~1`.replace(/\s+/g, " "));
            expect(e.kind).toBe("reset");
            expect(e.key).toBe(key);
            expect(e.tone).toBe(tone);
            expect(s.params(e)).toEqual({ branch: "main", from: "C2", to: "C1", count: "1" });
            const chips = s.chips(e);
            expect(chips.slice(0, 3)).toEqual(["-C2", "branch main C2>C1 backward", "head main>main"]);
            if (workChip) expect(chips).toContain(workChip);
            else expect(chips).toHaveLength(3);
        });

        it.each([
            ["--soft", "graph.explain.reset.soft.other"],
            ["--mixed", "graph.explain.reset.mixed.other"],
            ["--hard", "graph.explain.reset.hard.other"],
        ])("git reset %s HEAD~2 loses two commits", (mode, key) => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            const e = s.step(`git reset ${mode} HEAD~2`);
            expect(e.key).toBe(key);
            expect(s.params(e)).toEqual({ branch: "main", from: "C3", to: "C1", count: "2" });
        });

        it("a reset whose commits another branch still holds loses nothing", () => {
            const s = twoCommits();
            s.run("git branch keep");
            const e = s.step("git reset --hard HEAD~1");
            expect(e.key).toBe("graph.explain.reset.hard.none");
            expect(s.chips(e)).toEqual(["branch main C2>C1 backward", "head main>main"]);
        });

        it("git reset --hard to a remote-tracking branch can move forward", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "t\n" } }]);
            s.run("git fetch");
            const e = s.step("git reset --hard origin/main");
            expect(e.kind).toBe("reset");
            expect(e.key).toBe("graph.explain.reset.hard.none");
            expect(s.params(e)).toMatchObject({ branch: "main", from: "C2", to: "C3" });
        });

        it("git reset --hard without a target discards working tree changes", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            s.write("/new.txt", "new\n");
            s.run("git add new.txt");
            const e = s.step("git reset --hard");
            expect(e.kind).toBe("discard");
            expect(e.key).toBe("graph.explain.discard.other");
            expect(s.params(e)).toEqual({ count: "2", file: "a.txt" });
            expect(e.tone).toBe("danger");
        });

        it("git reset with a staged file only unstages it", () => {
            const s = twoCommits();
            s.write("/a.txt", "staged\n");
            s.run("git add a.txt");
            const e = s.step("git reset");
            expect(e.kind).toBe("unstage");
            expect(e.key).toBe("graph.explain.unstage.one");
        });
    });

    describe("tags", () => {
        it("a lightweight tag", () => {
            const s = twoCommits();
            const e = s.step("git tag v1");
            expect(e.kind).toBe("tagCreate");
            expect(e.key).toBe("graph.explain.tagCreate");
            expect(s.params(e)).toEqual({ tag: "v1", commit: "C2" });
            expect(s.chips(e)).toEqual(["tag v1 ->C2 created"]);
        });

        it("an annotated tag on an older commit", () => {
            const s = twoCommits();
            const e = s.step('git tag -a v0 HEAD~1 -m "old"');
            expect(e.kind).toBe("tagCreate");
            expect(s.params(e)).toEqual({ tag: "v0", commit: "C1" });
        });

        it("git tag -f moves a tag", () => {
            const s = twoCommits();
            s.run("git tag v1 HEAD~1");
            const e = s.step("git tag -f v1 HEAD");
            expect(e.key).toBe("graph.explain.tagCreate.moved");
            expect(s.params(e)).toEqual({ tag: "v1", from: "C1", to: "C2" });
        });

        it("deleting a tag", () => {
            const s = twoCommits();
            s.run("git tag v1");
            const e = s.step("git tag -d v1");
            expect(e.kind).toBe("tagDelete");
            expect(e.key).toBe("graph.explain.tagDelete");
            expect(s.params(e)).toEqual({ tag: "v1", commit: "C2" });
        });

        it("deleting the only ref to a commit makes it unreachable", () => {
            const s = twoCommits();
            s.run("git tag keep", "git reset --hard HEAD~1");
            const e = s.step("git tag -d keep");
            expect(e.key).toBe("graph.explain.tagDelete.lost.one");
            expect(s.params(e)).toEqual({ tag: "keep", count: "1", commit: "C2" });
            expect(e.tone).toBe("danger");
        });
    });

    describe("stash", () => {
        it("git stash puts changes aside", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            const e = s.step("git stash");
            expect(e.kind).toBe("stashPush");
            expect(e.key).toBe("graph.explain.stashPush");
            expect(s.params(e)).toEqual({ command: "git stash pop" });
            expect(s.chips(e)).toEqual(["worktree a.txt", "stash 1"]);
        });

        it("git stash pop brings them back", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            s.run("git stash");
            const e = s.step("git stash pop");
            expect(e.kind).toBe("stashPop");
            expect(e.key).toBe("graph.explain.stashPop");
            expect(s.chips(e)).toEqual(["worktree a.txt", "stash -1"]);
        });

        it("git stash apply keeps the entry", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            s.run("git stash");
            const e = s.step("git stash apply");
            expect(e.key).toBe("graph.explain.stashPop.apply");
        });

        it("git stash drop deletes an entry", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            s.run("git stash");
            const e = s.step("git stash drop");
            expect(e.kind).toBe("other");
            expect(e.key).toBe("graph.explain.stashDrop.one");
            expect(e.tone).toBe("danger");
        });

        it("git stash clear deletes every entry", () => {
            const s = twoCommits();
            s.write("/a.txt", "dirty\n");
            s.run("git stash");
            s.write("/a.txt", "dirty again\n");
            s.run("git stash");
            const e = s.step("git stash clear");
            expect(e.key).toBe("graph.explain.stashDrop.other");
            expect(s.params(e)).toEqual({ count: "2" });
        });

        it("a stash pop that conflicts keeps the entry", () => {
            const s = twoCommits();
            s.write("/a.txt", "stashed\n");
            s.run("git stash");
            s.commit("/a.txt", "committed\n", "conflicting");
            const e = s.step("git stash pop");
            expect(e.kind).toBe("conflict");
            expect(e.key).toBe("graph.explain.conflict.stash.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
        });
    });

    describe("staging area and working tree", () => {
        it("git add of one file", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            const e = s.step("git add a.txt");
            expect(e.kind).toBe("stage");
            expect(e.key).toBe("graph.explain.stage.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
            expect(e.tone).toBe("info");
            expect(s.chips(e)).toEqual(["staged a.txt"]);
        });

        it("git add of several files", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            s.write("/b.txt", "new\n");
            s.write("/c.txt", "new\n");
            const e = s.step("git add .");
            expect(e.key).toBe("graph.explain.stage.other");
            expect(s.params(e)).toEqual({ count: "3", file: "a.txt" });
        });

        it("staging a file again after editing it once more", () => {
            const s = twoCommits();
            s.write("/a.txt", "one\n");
            s.run("git add a.txt");
            s.write("/a.txt", "two\n");
            const e = s.step("git add a.txt");
            expect(e.key).toBe("graph.explain.stage.one");
        });

        it("git rm stages a deletion", () => {
            const s = twoCommits();
            const e = s.step("git rm a.txt");
            expect(e.kind).toBe("stage");
        });

        it("git restore --staged", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            s.run("git add a.txt");
            const e = s.step("git restore --staged a.txt");
            expect(e.kind).toBe("unstage");
            expect(e.key).toBe("graph.explain.unstage.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
            // The file on disk did not change: only its place in the next commit did.
            expect(s.chips(e)).toEqual(["unstaged a.txt"]);
        });

        it("git restore throws the change away", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            const e = s.step("git restore a.txt");
            expect(e.kind).toBe("discard");
            expect(e.key).toBe("graph.explain.discard.one");
            expect(e.tone).toBe("danger");
        });

        it("git checkout -- file throws the change away too", () => {
            const s = twoCommits();
            s.write("/a.txt", "changed\n");
            const e = s.step("git checkout -- a.txt");
            expect(e.kind).toBe("discard");
        });

        it("editing a file only changes the working tree", () => {
            const s = twoCommits();
            const e = s.step("nano a.txt", () => s.write("/a.txt", "edited\n"));
            expect(e.kind).toBe("worktree");
            expect(e.key).toBe("graph.explain.worktree.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
        });

        it("touch creates an untracked file", () => {
            const s = twoCommits();
            const e = s.step("touch b.txt");
            expect(e.kind).toBe("worktree");
            expect(e.key).toBe("graph.explain.worktree.new.one");
            expect(s.chips(e)).toEqual(["created b.txt"]);
        });

        it("several new files at once", () => {
            const s = twoCommits();
            const e = s.step("touch b.txt c.txt");
            expect(e.key).toBe("graph.explain.worktree.new.other");
            expect(s.params(e)).toMatchObject({ count: "2" });
        });

        it("a new file next to an edited one is told apart from the edit", () => {
            const s = twoCommits();
            const e = s.step("nano a.txt", () => {
                s.write("/a.txt", "edited\n");
                s.write("/c.txt", "new\n");
            });
            expect(e.key).toBe("graph.explain.worktree.other");
            expect(s.chips(e)).toEqual(["created c.txt", "worktree a.txt"]);
        });

        it("a file that only becomes untracked is not called new", () => {
            const removed = twoCommits();
            expect(removed.chips(removed.step("git rm --cached a.txt"))).not.toContain("created a.txt");

            const unstaged = twoCommits();
            unstaged.write("/b.txt", "b\n");
            unstaged.run("git add b.txt");
            const back = unstaged.step("git restore --staged b.txt");
            expect(back.key).toBe("graph.explain.unstage.one");
            expect(unstaged.chips(back)).not.toContain("created b.txt");

            const reset = twoCommits();
            reset.commit("/b.txt", "b\n", "third");
            expect(reset.chips(reset.step("git reset HEAD~1"))).not.toContain("created b.txt");
        });

        it("rm of an untracked file is a working tree change, not a discard", () => {
            const s = twoCommits();
            s.write("/b.txt", "b\n");
            const e = s.step("rm b.txt");
            expect(e.kind).toBe("worktree");
            // Git never had a copy, so the sentence says it is gone for good.
            expect(e.key).toBe("graph.explain.deleted.one");
            expect(e.tone).toBe("danger");
        });

        it("editing an already modified file again is invisible to Git's summary", () => {
            const s = twoCommits();
            s.write("/a.txt", "once\n");
            const e = s.step("nano a.txt", () => s.write("/a.txt", "twice\n"));
            expect(e.kind).toBe("worktree");
            expect(e.key).toBe("graph.explain.worktree.unchanged");
            expect(e.tone).toBe("neutral");
        });
    });

    describe("nothing changed", () => {
        it.each([
            "git status",
            "git log --oneline",
            "git diff",
            "git branch",
            "git branch -a",
            "git tag",
            "git stash list",
            "git remote -v",
            "git reflog",
            "ls",
            "cat a.txt",
            "git show HEAD",
            "git status && git log",
        ])("%s only looks", cmd => {
            const s = twoCommits();
            const e = s.step(cmd);
            expect(e.kind).toBe("readOnly");
            expect(e.key).toBe("graph.explain.readOnly");
            expect(e.tone).toBe("neutral");
            expect(e.chips).toEqual([]);
        });

        it("names the command without its arguments", () => {
            const s = twoCommits();
            expect(s.params(s.step("git log --oneline --graph"))).toEqual({ command: "git log" });
        });

        it("mkdir changes nothing Git can see", () => {
            const s = twoCommits();
            const e = s.step("mkdir empty");
            expect(e.key).toBe("graph.explain.worktree.unchanged");
        });

        it("git stash with nothing to stash", () => {
            const s = twoCommits();
            const e = s.step("git stash");
            expect(e.key).toBe("graph.explain.readOnly.noop");
        });

        it("a command that could have changed something but did not", () => {
            const s = twoCommits();
            const e = s.step("git switch main");
            expect(e.key).toBe("graph.explain.readOnly.noop");
            expect(s.params(e)).toEqual({ command: "git switch" });
        });

        it("a failed command", () => {
            const s = twoCommits();
            const e = s.step("git checkout does-not-exist");
            expect(e.kind).toBe("failed");
            expect(e.key).toBe("graph.explain.failed");
            expect(s.params(e)).toEqual({ command: "git checkout" });
            expect(e.tone).toBe("danger");
        });

        it("a failed command in a fresh directory", () => {
            const s = new Session();
            const e = s.step("git status");
            expect(e.kind).toBe("failed");
        });
    });

    describe("remotes", () => {
        it("push of a new branch creates its remote-tracking branch", () => {
            const s = twoCommits();
            s.run("git remote add origin https://github.com/user/repo.git");
            const e = s.step("git push -u origin main");
            expect(e.kind).toBe("push");
            expect(e.key).toBe("graph.explain.push.new");
            expect(s.params(e)).toEqual({ branch: "main", remote: "origin/main", to: "C2" });
            expect(e.tone).toBe("success");
            expect(s.chips(e)).toEqual(["remote origin/main ->C2 created"]);
        });

        it("push moves the remote-tracking branch forward", () => {
            const s = withRemote();
            s.commit("/c.txt", "c\n", "third");
            const e = s.step("git push");
            expect(e.key).toBe("graph.explain.push");
            expect(s.params(e)).toEqual({ branch: "main", remote: "origin/main", from: "C2", to: "C3" });
        });

        it("a force push overwrites the remote branch", () => {
            const s = withRemote();
            s.run('git commit --amend -m "rewritten"');
            const e = s.step("git push --force");
            expect(e.key).toBe("graph.explain.push.force");
            expect(e.tone).toBe("danger");
            expect(s.params(e)).toMatchObject({ branch: "main", remote: "origin/main", from: "C2", to: "C3" });
        });

        it("deleting a remote branch", () => {
            const s = withRemote();
            s.run("git switch -c feature", "git push -u origin feature", "git switch main");
            const e = s.step("git push origin --delete feature");
            expect(e.key).toBe("graph.explain.push.delete");
            expect(s.params(e)).toEqual({ remote: "origin/feature" });
        });

        it("fetch moves only the remote-tracking branch", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [
                { id: "x", message: "teammate 1", files: { "/t.txt": "1\n" } },
                { id: "y", message: "teammate 2", files: { "/t.txt": "2\n" } },
            ]);
            const e = s.step("git fetch");
            expect(e.kind).toBe("fetch");
            expect(e.key).toBe("graph.explain.fetch.other");
            expect(s.params(e)).toEqual({ count: "2", remote: "origin/main", to: "C4" });
            expect(e.tone).toBe("info");
            expect(s.chips(e)).toEqual(["+C3", "+C4", "remote origin/main C2>C4 forward"]);
        });

        it("a fetch with nothing new", () => {
            const s = withRemote();
            const e = s.step("git fetch");
            expect(e.kind).toBe("readOnly");
            expect(e.key).toBe("graph.explain.readOnly.noop");
        });

        it("pull fast-forwards", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            const e = s.step("git pull");
            expect(e.kind).toBe("pull");
            expect(e.key).toBe("graph.explain.pull.ff.one");
            expect(s.params(e)).toEqual({ count: "1", remote: "origin/main", branch: "main", from: "C2", to: "C3" });
            expect(s.chips(e)).toEqual([
                "+C3",
                "branch main C2>C3 forward",
                "remote origin/main C2>C3 forward",
                "head main>main",
            ]);
        });

        it("pull of diverged history creates a merge commit", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            s.commit("/mine.txt", "m\n", "mine");
            const e = s.step("git pull --no-rebase");
            expect(e.kind).toBe("pull");
            expect(e.key).toBe("graph.explain.pull.merge");
            expect(s.params(e)).toEqual({ remote: "origin/main", branch: "main", commit: "C5" });
        });

        it("pull --rebase replays local commits on top", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            s.commit("/mine.txt", "m\n", "mine");
            const e = s.step("git pull --rebase");
            expect(e.kind).toBe("pull");
            expect(e.key).toBe("graph.explain.pull.rebase.one");
            expect(s.params(e)).toEqual({ count: "1", remote: "origin/main", branch: "main" });
            expect(s.chips(e)).toContain("+C5=C4");
        });

        it("fetch then merge of the remote-tracking branch is a fast-forward", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            s.run("git fetch");
            const e = s.step("git merge origin/main");
            expect(e.kind).toBe("fastForward");
        });

        it("git remote rename rewrites the remote-tracking branches, not the remote", () => {
            const s = withRemote();
            const e = s.step("git remote rename origin upstream");
            expect(e.kind).toBe("other");
            expect(e.key).toBe("graph.explain.other.remoteConfig");
            expect(s.chips(e)).toEqual(["remote origin/main C2>- deleted", "remote upstream/main ->C2 created"]);
        });

        it("git remote remove forgets the remote-tracking branches", () => {
            const s = withRemote();
            const e = s.step("git remote remove origin");
            expect(e.key).toBe("graph.explain.other.remoteConfig");
        });

        it("git remote add changes nothing the graph shows, and is not a look", () => {
            const s = twoCommits();
            const e = s.step("git remote add origin https://github.com/user/repo.git");
            expect(e.key).toBe("graph.explain.readOnly.noop");
        });

        it("git branch -dr deletes only the local remote-tracking branch", () => {
            const s = withRemote();
            const e = s.step("git branch -dr origin/main");
            expect(e.kind).toBe("branchDelete");
            expect(e.key).toBe("graph.explain.branchDelete.remote");
            expect(s.params(e)).toEqual({ remote: "origin/main" });
        });

        it("fetch and a hard reset in one line is a reset, not a pull", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            const e = s.step("git fetch && git reset --hard origin/main", () =>
                s.run("git fetch", "git reset --hard origin/main"),
            );
            expect(e.kind).toBe("reset");
            expect(e.key).toBe("graph.explain.reset.hard.none");
        });

        it("fetch and merge in one line is a pull", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            const e = s.step("git fetch && git merge origin/main", () => s.run("git fetch", "git merge origin/main"));
            expect(e.kind).toBe("pull");
            expect(e.key).toBe("graph.explain.pull.ff.one");
        });

        it("commit and push in one line is a commit", () => {
            const s = withRemote();
            s.write("/c.txt", "c\n");
            s.run("git add c.txt");
            const e = s.step('git commit -m "third" && git push', () => s.run('git commit -m "third"', "git push"));
            expect(e.kind).toBe("commit");
            expect(s.chips(e)).toContain("remote origin/main C2>C3 forward");
        });

        it("a rejected push is a failure", () => {
            const s = withRemote();
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "1\n" } }]);
            s.commit("/mine.txt", "m\n", "mine");
            const e = s.step("git push");
            expect(e.kind).toBe("failed");
        });
    });

    describe("bisect", () => {
        it("start, a checkout to test, and the end", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.commit("/d.txt", "d\n", "fourth");
            const started = s.step("git bisect start");
            expect(started.kind).toBe("other");
            expect(started.key).toBe("graph.explain.other.bisectStart");
            s.run("git bisect bad");
            const testing = s.step("git bisect good HEAD~3");
            expect(testing.kind).toBe("detach");
            expect(testing.key).toBe("graph.explain.detach.bisect");
            expect(s.params(testing)).toMatchObject({ first: "git bisect good", second: "git bisect bad" });
            const done = s.step("git bisect reset");
            expect(done.kind).toBe("abort");
            expect(done.key).toBe("graph.explain.abort.bisect");
            expect(s.params(done)).toEqual({ commit: "C4" });
        });
    });

    describe("the diff wins over the command text", () => {
        it("an unknown alias that committed is told as a commit", () => {
            const s = twoCommits();
            s.write("/a.txt", "x\n");
            s.run("git add a.txt");
            const e = s.step("git ci", () => s.run('git commit -m "via alias"'));
            expect(e.kind).toBe("commit");
        });

        it("a soft reset through an alias is still a reset, without a mode", () => {
            const s = twoCommits();
            const e = s.step("git undo", () => s.run("git reset --soft HEAD~1"));
            expect(e.kind).toBe("reset");
            expect(e.key).toBe("graph.explain.reset.one");
        });

        it("a cherry-pick through an alias is recognised by its copy", () => {
            const s = diverged();
            const e = s.step("git cp feature", () => s.run("git cherry-pick feature"));
            expect(e.kind).toBe("cherryPick");
            expect(s.params(e)).toMatchObject({ source: "C3" });
        });

        it("a revert through an alias is recognised by its subject", () => {
            const s = twoCommits();
            const e = s.step("git undo-commit", () => s.run("git revert HEAD --no-edit"));
            expect(e.kind).toBe("revert");
            expect(s.params(e)).toEqual({ source: "C2", commit: "C3" });
        });

        it("a capitalised command from a phone keyboard", () => {
            const s = twoCommits();
            const e = s.step("Git Reset --hard HEAD~1");
            expect(e.key).toBe("graph.explain.reset.hard.one");
        });

        it("a mistyped command that still failed", () => {
            const s = twoCommits();
            const e = s.step("git comit -m x");
            expect(e.kind).toBe("failed");
        });

        it("an empty command line never throws", () => {
            const e = remember(
                explainStep({
                    before: EMPTY_SNAPSHOT,
                    after: EMPTY_SNAPSHOT,
                    diff: diffSnapshots(EMPTY_SNAPSHOT, EMPTY_SNAPSHOT),
                    command: "",
                    failed: false,
                }),
            );
            expect(e.kind).toBe("readOnly");
            expect(e.key).toBe("graph.explain.readOnly.nothing");
        });
    });
});

/** feature: C1 - C2 - C3 (a.txt = "feature"), main: C1 - C2 - C4 (a.txt = "main"), HEAD on main. */
function conflicting(): Session {
    const s = twoCommits();
    s.run("git switch -c feature");
    s.commit("/a.txt", "feature\n", "feature edit");
    s.run("git switch main");
    s.commit("/a.txt", "main\n", "main edit");
    return s;
}

/** Two commits on main, pushed to origin with upstream set. */
function withRemote(): Session {
    const s = twoCommits();
    s.run("git remote add origin https://github.com/user/repo.git", "git push -u origin main");
    return s;
}

// ── Synthetic steps the engine cannot easily produce ─────────────────────────────────────────

function commit(seq: number, parents: string[], message = `c${seq}`, patchId = `p${seq}`): CommitInfo {
    return {
        id: `id${seq}`,
        shortId: `id${seq}`,
        parents,
        message,
        author: "You",
        timestamp: seq,
        seq,
        isMerge: parents.length > 1,
        patchId,
    };
}

function snap(partial: Partial<RepoSnapshot>): RepoSnapshot {
    return {
        initialized: true,
        commits: {},
        branches: {},
        remoteBranches: {},
        tags: {},
        head: { kind: "branch", name: "main", id: null },
        work: { staged: [], modified: [], untracked: [], conflicted: [] },
        stashCount: 0,
        operation: null,
        ...partial,
    };
}

function explainSynthetic(before: RepoSnapshot, after: RepoSnapshot, command = "", failed = false): Explanation {
    return remember(explainStep({ before, after, diff: diffSnapshots(before, after), command, failed }));
}

const byId = (...commits: CommitInfo[]): Record<string, CommitInfo> => Object.fromEntries(commits.map(c => [c.id, c]));

describe("explainStep on hand-built steps", () => {
    const c1 = commit(1, []);
    const c2 = commit(2, ["id1"]);
    const c3 = commit(3, ["id2"]);
    const c4 = commit(4, ["id3"]);
    const c5 = commit(5, ["id1"]);

    it("an octopus merge", () => {
        const m = commit(6, ["id2", "id3", "id5"]);
        const before = snap({
            commits: byId(c1, c2, c3, c5),
            branches: { main: "id2", a: "id3", b: "id5" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            ...before,
            commits: byId(c1, c2, c3, c5, m),
            branches: { ...before.branches, main: "id6" },
            head: { kind: "branch", name: "main", id: "id6" },
        });
        const e = explainSynthetic(before, after, "git merge a b");
        expect(e.key).toBe("graph.explain.merge.octopus");
        expect(e.params.count).toEqual({ type: "count", value: 3 });
    });

    it("several commits on a detached HEAD in one line", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "detached", id: "id1" },
        });
        const d1 = commit(3, ["id1"]);
        const d2 = commit(4, ["id3"]);
        const after = snap({ ...before, commits: byId(c1, c2, d1, d2), head: { kind: "detached", id: "id4" } });
        const e = explainSynthetic(before, after, "git commit -m a && git commit -m b");
        expect(e.key).toBe("graph.explain.detachedCommit.other");
    });

    it("several commits on a branch in one line", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            ...before,
            commits: byId(c1, c2, c3, c4),
            branches: { main: "id4" },
            head: { kind: "branch", name: "main", id: "id4" },
        });
        const e = explainSynthetic(before, after, "git commit -m a && git commit -m b");
        expect(e.key).toBe("graph.explain.commit.other");
        expect(e.params.count).toEqual({ type: "count", value: 2 });
    });

    it("a squash through reset and commit replaces the tip", () => {
        const squashed = commit(4, ["id1"], "squashed", "pS");
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id3" },
            head: { kind: "branch", name: "main", id: "id3" },
        });
        const after = snap({
            ...before,
            commits: byId(c1, squashed),
            branches: { main: "id4" },
            head: { kind: "branch", name: "main", id: "id4" },
        });
        const e = explainSynthetic(before, after, "git reset --soft HEAD~2 && git commit -m squashed");
        expect(e.kind).toBe("commit");
        expect(e.key).toBe("graph.explain.commit.rewritten");
    });

    it("pulling into a branch that has no commits yet", () => {
        const before = snap({ head: { kind: "branch", name: "main", id: null } });
        const after = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            remoteBranches: { "origin/main": "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const e = explainSynthetic(before, after, "git pull origin main");
        expect(e.kind).toBe("pull");
        expect(e.key).toBe("graph.explain.pull.unborn.other");
    });

    it("pulling a single commit into a branch that has no commits yet", () => {
        const before = snap({ head: { kind: "branch", name: "main", id: null } });
        const after = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            remoteBranches: { "origin/main": "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const e = explainSynthetic(before, after, "git pull origin main");
        expect(e.key).toBe("graph.explain.pull.unborn.one");
        expect(e.params.to).toEqual({ type: "commit", id: "id1" });
    });

    it("pull --rebase whose commits were already upstream", () => {
        const upstreamCopy = commit(4, ["id2"], "c3", "p3");
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id3" },
            remoteBranches: { "origin/main": "id2" },
            head: { kind: "branch", name: "main", id: "id3" },
        });
        const after = snap({
            commits: byId(c1, c2, upstreamCopy),
            branches: { main: "id4" },
            remoteBranches: { "origin/main": "id4" },
            head: { kind: "branch", name: "main", id: "id4" },
        });
        const e = explainSynthetic(before, after, "git pull --rebase");
        expect(e.key).toBe("graph.explain.pull.rebase.none");
    });

    it("pushing several branches at once", () => {
        const before = snap({
            commits: byId(c1, c2, c5),
            branches: { main: "id2", feature: "id5" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({ ...before, remoteBranches: { "origin/main": "id2", "origin/feature": "id5" } });
        const e = explainSynthetic(before, after, "git push --all");
        expect(e.key).toBe("graph.explain.push.many");
        expect(e.params.count).toEqual({ type: "count", value: 2 });
    });

    it("a fetch that moves a remote-tracking branch to a commit we already have", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            remoteBranches: { "origin/main": "id1" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({ ...before, remoteBranches: { "origin/main": "id2" } });
        const e = explainSynthetic(before, after, "git fetch");
        expect(e.key).toBe("graph.explain.fetch.none");
    });

    it("fetch --prune removes a remote-tracking branch", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            remoteBranches: { "origin/old": "id1" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({ ...before, remoteBranches: {} });
        const e = explainSynthetic(before, after, "git fetch --prune");
        expect(e.key).toBe("graph.explain.fetch.pruned");
    });

    it("a fetch that brings exactly one commit", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            remoteBranches: { "origin/main": "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({ ...before, commits: byId(c1, c2, c3), remoteBranches: { "origin/main": "id3" } });
        const e = explainSynthetic(before, after, "git fetch");
        expect(e.key).toBe("graph.explain.fetch.one");
    });

    it("cloning a repository with a single commit", () => {
        const after = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            remoteBranches: { "origin/main": "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const e = explainSynthetic(EMPTY_SNAPSHOT, after, "git clone x");
        expect(e.key).toBe("graph.explain.clone.one");
    });

    it("a pull that fast-forwards several commits", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            remoteBranches: { "origin/main": "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            commits: byId(c1, c2, c3, c4),
            branches: { main: "id4" },
            remoteBranches: { "origin/main": "id4" },
            head: { kind: "branch", name: "main", id: "id4" },
        });
        const e = explainSynthetic(before, after, "git pull");
        expect(e.key).toBe("graph.explain.pull.ff.other");
        expect(e.params.count).toEqual({ type: "count", value: 2 });
    });

    it("pull --rebase replaying several commits", () => {
        const remote = commit(6, ["id1"], "theirs", "pT");
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id3" },
            remoteBranches: { "origin/main": "id1" },
            head: { kind: "branch", name: "main", id: "id3" },
        });
        const copy2 = commit(7, ["id6"], "c2", "p2");
        const copy3 = commit(8, ["id7"], "c3", "p3");
        const after = snap({
            commits: byId(c1, remote, copy2, copy3),
            branches: { main: "id8" },
            remoteBranches: { "origin/main": "id6" },
            head: { kind: "branch", name: "main", id: "id8" },
        });
        const e = explainSynthetic(before, after, "git pull --rebase");
        expect(e.key).toBe("graph.explain.pull.rebase.other");
        expect(e.chips.slice(0, 3)).toEqual([
            { type: "newCommit", id: "id6" },
            { type: "newCommit", id: "id7", copyOf: "id2" },
            { type: "newCommit", id: "id8", copyOf: "id3" },
        ]);
    });

    it("a rebase that stopped, then finished by an alias (no new commits, branch rewritten)", () => {
        const copy = commit(6, ["id5"], "c2", "p2");
        const before = snap({
            commits: byId(c1, c2, c5, copy),
            branches: { feature: "id2", main: "id5" },
            head: { kind: "detached", id: "id6" },
            operation: "rebase",
        });
        const after = snap({
            commits: byId(c1, c5, copy),
            branches: { feature: "id6", main: "id5" },
            head: { kind: "branch", name: "feature", id: "id6" },
        });
        const e = explainSynthetic(before, after, "git rc");
        expect(e.key).toBe("graph.explain.rebase.one");
        expect(e.params.onto).toEqual({ type: "branch", name: "main" });
    });

    it("a rebase that replayed even the root commit", () => {
        const newRoot = commit(6, [], "c1 reworded", "p1");
        const copy2 = commit(7, ["id6"], "c2", "p2");
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            commits: byId(newRoot, copy2),
            branches: { main: "id7" },
            head: { kind: "branch", name: "main", id: "id7" },
        });
        const e = explainSynthetic(before, after, "git rebase -i --root");
        expect(e.key).toBe("graph.explain.rebase.root.other");
        expect(e.params.count).toEqual({ type: "count", value: 2 });
        const single = snap({
            commits: byId(newRoot),
            branches: { main: "id6" },
            head: { kind: "branch", name: "main", id: "id6" },
        });
        const beforeSingle = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        expect(explainSynthetic(beforeSingle, single, "git rebase -i --root").key).toBe(
            "graph.explain.rebase.root.one",
        );
    });

    it("git rebase --quit forgets the rebase", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "detached", id: "id2" },
            operation: "rebase",
        });
        const after = snap({ ...before, operation: null });
        const e = explainSynthetic(before, after, "git rebase --quit");
        expect(e.key).toBe("graph.explain.abort.quit");
    });

    it("git cherry-pick --skip on the last commit", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
            operation: "cherry-pick",
            work: { staged: [], modified: [], untracked: [], conflicted: ["a.txt"] },
        });
        const after = snap({
            ...before,
            operation: null,
            work: { staged: [], modified: [], untracked: [], conflicted: [] },
        });
        const e = explainSynthetic(before, after, "git cherry-pick --skip");
        expect(e.key).toBe("graph.explain.abort.skip");
    });

    it("git revert --abort", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
            operation: "revert",
        });
        const after = snap({ ...before, operation: null });
        const e = explainSynthetic(before, after, "git revert --abort");
        expect(e.key).toBe("graph.explain.abort.revert");
    });

    it("a revert of several commits, and a revert whose source cannot be found", () => {
        const r1 = commit(3, ["id2"], 'Revert "c2"');
        const r2 = commit(4, ["id3"], 'Revert "c1"');
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            commits: byId(c1, c2, r1, r2),
            branches: { main: "id4" },
            head: { kind: "branch", name: "main", id: "id4" },
        });
        expect(explainSynthetic(before, after, "git revert HEAD HEAD~1").key).toBe("graph.explain.revert.other");

        const orphan = commit(3, ["id2"], "undo something");
        const after2 = snap({
            commits: byId(c1, c2, orphan),
            branches: { main: "id3" },
            head: { kind: "branch", name: "main", id: "id3" },
        });
        expect(explainSynthetic(before, after2, "git revert --continue").key).toBe("graph.explain.revert.unknown");
    });

    it("a commit while a rebase is paused", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2" },
            head: { kind: "detached", id: "id1" },
            operation: "rebase",
        });
        const extra = commit(3, ["id1"], "split part");
        const after = snap({ ...before, commits: byId(c1, c2, extra), head: { kind: "detached", id: "id3" } });
        const e = explainSynthetic(before, after, 'git commit -m "split part"');
        expect(e.key).toBe("graph.explain.detachedCommit.rebase");
    });

    it("a conflict without a running operation", () => {
        const before = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const after = snap({
            ...before,
            work: { staged: [], modified: [], untracked: [], conflicted: ["a.txt", "b.txt"] },
        });
        const e = explainSynthetic(before, after, "git checkout -m other");
        expect(e.key).toBe("graph.explain.conflict.other");
        expect(explainSynthetic(before, { ...after, work: { ...after.work, conflicted: ["a.txt"] } }, "x").key).toBe(
            "graph.explain.conflict.one",
        );
    });

    it("conflicts in several files, for every operation", () => {
        const before = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const work = { staged: [], modified: [], untracked: [], conflicted: ["a.txt", "b.txt"] };
        for (const [operation, key] of [
            ["merge", "conflict.merge.other"],
            ["rebase", "conflict.rebase.other"],
            ["cherry-pick", "conflict.cherryPick.other"],
            ["revert", "conflict.revert.other"],
        ] as const) {
            const e = explainSynthetic(before, { ...before, work, operation }, "x");
            expect(e.key).toBe(`graph.explain.${key}`);
        }
        const stash = explainSynthetic(before, { ...before, work, stashCount: 0 }, "git stash pop");
        expect(stash.key).toBe("graph.explain.conflict.stash.other");
    });

    it("several files: unstaged, discarded, changed", () => {
        const base = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const staged = { ...base, work: { staged: ["a", "b"], modified: [], untracked: [], conflicted: [] } };
        const unstaged = { ...base, work: { staged: [], modified: ["a", "b"], untracked: [], conflicted: [] } };
        expect(explainSynthetic(staged, unstaged, "git restore --staged .").key).toBe("graph.explain.unstage.other");
        expect(explainSynthetic(unstaged, base, "git restore .").key).toBe("graph.explain.discard.other");
        expect(explainSynthetic(base, unstaged, "nano a").key).toBe("graph.explain.worktree.other");
    });

    it("tag deletion that loses several commits", () => {
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id1" },
            tags: { t: "id3" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const after = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        expect(explainSynthetic(before, after, "git tag -d t").key).toBe("graph.explain.tagDelete.lost.other");
    });

    it("a forced branch move that loses several commits", () => {
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id1", f: "id3" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const after = snap({
            commits: byId(c1),
            branches: { main: "id1", f: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        expect(explainSynthetic(before, after, "git branch -f f main").key).toBe(
            "graph.explain.branchForce.lost.other",
        );
    });

    it("a reset without a known mode that loses several commits, or none", () => {
        const before = snap({
            commits: byId(c1, c2, c3),
            branches: { main: "id3" },
            head: { kind: "branch", name: "main", id: "id3" },
        });
        const after = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        expect(explainSynthetic(before, after, "git checkout -B main HEAD~2").key).toBe("graph.explain.reset.other");
        const kept = snap({ ...after, commits: byId(c1, c2, c3), tags: { keep: "id3" } });
        const beforeKept = snap({ ...before, tags: { keep: "id3" } });
        expect(explainSynthetic(beforeKept, kept, "git undo").key).toBe("graph.explain.reset.none");
    });

    it("a mixed reset that keeps the commits elsewhere", () => {
        const before = snap({
            commits: byId(c1, c2),
            branches: { main: "id2", keep: "id2" },
            head: { kind: "branch", name: "main", id: "id2" },
        });
        const after = snap({
            ...before,
            branches: { main: "id1", keep: "id2" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        expect(explainSynthetic(before, after, "git reset HEAD~1").key).toBe("graph.explain.reset.mixed.none");
        expect(explainSynthetic(before, after, "git reset --soft HEAD~1").key).toBe("graph.explain.reset.soft.none");
    });

    it("something the explanation has no story for", () => {
        // A cherry-pick that starts with changes already staged and stages nothing new: no command
        // does that, so there is no sentence for it.
        const before = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
            work: { staged: ["a.txt"], modified: [], untracked: [], conflicted: [] },
        });
        const after = snap({ ...before, operation: "cherry-pick" });
        const e = explainSynthetic(before, after, "git weird");
        expect(e.kind).toBe("other");
        expect(e.key).toBe("graph.explain.other");
    });

    it("a step that did change something is never 'failed'", () => {
        const before = snap({
            commits: byId(c1),
            branches: { main: "id1" },
            head: { kind: "branch", name: "main", id: "id1" },
        });
        const after = snap({ ...before, branches: { main: "id1", x: "id1" } });
        expect(explainSynthetic(before, after, "git branch x", true).kind).toBe("branchCreate");
    });
});

// ── Adversarial cases (review) ───────────────────────────────────────────────────────────────

describe("explainStep: edge cases that once told the wrong story", () => {
    describe("HEAD leaving commits behind", () => {
        it("switching away from a commit made on a detached HEAD says it is unreachable now", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD")}`);
            s.commit("/x.txt", "x\n", "floating");
            const e = s.step("git switch main");
            expect(e.kind).toBe("switch");
            expect(e.key).toBe("graph.explain.switch.lost.one");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C3", count: "1" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["-C3", "head C3>main"]);
        });

        it("switching away from several detached commits counts them", () => {
            const s = withRemote();
            s.run("git checkout origin/main");
            s.commit("/q.txt", "q\n", "q");
            s.commit("/r.txt", "r\n", "r");
            const e = s.step("git checkout main");
            expect(e.key).toBe("graph.explain.switch.lost.other");
            expect(s.params(e)).toMatchObject({ branch: "main", count: "2" });
        });

        it("moving a detached HEAD away from its own commits says so too", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD")}`);
            s.commit("/x.txt", "x\n", "floating");
            const e = s.step("git checkout HEAD~2");
            expect(e.kind).toBe("detach");
            expect(e.key).toBe("graph.explain.detach.move.lost.one");
            expect(s.params(e)).toEqual({ from: "C3", to: "C1", commit: "C3", count: "1" });
            expect(e.tone).toBe("danger");

            const t = twoCommits();
            t.run(`git checkout ${t.id("HEAD")}`);
            t.commit("/x.txt", "x\n", "one");
            t.commit("/y.txt", "y\n", "two");
            const several = t.step("git checkout HEAD~3");
            expect(several.key).toBe("graph.explain.detach.move.lost.other");
            expect(t.params(several)).toMatchObject({ from: "C4", to: "C1", count: "2" });
        });

        it("a detached HEAD whose commits a branch still holds leaves nothing behind", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD")}`);
            s.commit("/x.txt", "x\n", "floating");
            s.run("git branch keep");
            const e = s.step("git switch main");
            expect(e.key).toBe("graph.explain.switch");
            expect(e.tone).toBe("info");
        });
    });

    describe("first commits and unborn branches", () => {
        it("git init -b, add and commit in one line is a first commit on that branch", () => {
            const s = new Session();
            s.write("/a.txt", "a\n");
            const e = s.step('git init -b trunk && git add a.txt && git commit -m "first"', () =>
                s.run("git init -b trunk", "git add a.txt", 'git commit -m "first"'),
            );
            expect(e.kind).toBe("initialCommit");
            expect(s.params(e)).toEqual({ commit: "C1", branch: "trunk" });
        });

        it("an unborn branch born onto fetched history is a new label, not a first commit", () => {
            const s = new Session();
            s.run("git init", "git remote add origin https://github.com/user/repo.git");
            s.repo.setRemoteCommits("main", [{ id: "x", message: "remote one", files: { "/r.txt": "1\n" } }]);
            s.run("git fetch");
            const e = s.step("git switch main");
            expect(e.kind).toBe("createSwitch");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C1" });
        });
    });

    describe("commits", () => {
        it("a commit typed by hand that repeats another branch's commit is a commit, not a cherry-pick", () => {
            const s = diverged();
            s.write("/b.txt", "b\n");
            s.run("git add b.txt");
            const e = s.step('git commit -m "feature work"');
            expect(e.kind).toBe("commit");
            expect(e.key).toBe("graph.explain.commit.one");
            // The chip still shows that it has the same patch as C3.
            expect(s.chips(e)).toContain("+C5=C3");
        });
    });

    describe("rebases that change nothing", () => {
        const todo = "/.git/rebase-merge/git-rebase-todo";

        it("an interactive rebase that keeps every pick finished, it was not aborted", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.run("git rebase -i HEAD~2");
            const e = s.step("git rebase --continue");
            expect(e.kind).toBe("rebase");
            expect(e.key).toBe("graph.explain.rebase.unchanged");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C3" });
            expect(e.chips).toEqual([]);
        });

        it("an edit stop on the commit HEAD is already on, then continuing without changes", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.run("git rebase -i HEAD~1");
            s.write(todo, s.fs.getFileContents(todo)!.replace(/^pick/, "edit"));
            const stop = s.step("git rebase --continue");
            expect(stop.kind).toBe("rebase");
            expect(stop.key).toBe("graph.explain.rebase.paused");
            expect(s.params(stop)).toEqual({ commit: "C3", command: "git rebase --continue" });

            const done = s.step("git rebase --continue");
            expect(done.key).toBe("graph.explain.rebase.unchanged");
            expect(s.params(done)).toEqual({ branch: "main", commit: "C3" });
        });

        it("git rebase --abort after the todo list is still an abort", () => {
            const s = twoCommits();
            s.run("git rebase -i HEAD~1");
            const e = s.step("git rebase --abort");
            expect(e.key).toBe("graph.explain.abort.rebase");
        });
    });

    describe("resolving conflicts", () => {
        it("staging a resolution that matches HEAD is staging, even though the path shows up nowhere else", () => {
            const s = conflicting();
            s.run("git merge feature");
            s.write("/a.txt", "main\n");
            const e = s.step("git add a.txt");
            expect(e.kind).toBe("stage");
            expect(e.key).toBe("graph.explain.stage.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
            expect(s.chips(e)).toEqual(["staged a.txt"]);
        });

        it("a stash conflict resolved by git add is staging too", () => {
            const s = twoCommits();
            s.write("/a.txt", "stashed\n");
            s.run("git stash");
            s.commit("/a.txt", "committed\n", "conflicting");
            s.cp.processCommand("git stash pop");
            s.write("/a.txt", "committed\n");
            expect(s.step("git add a.txt").key).toBe("graph.explain.stage.one");
        });

        it("a hard reset after a conflicting stash pop throws the conflicted version away", () => {
            const s = twoCommits();
            s.write("/a.txt", "stashed\n");
            s.run("git stash");
            s.commit("/a.txt", "committed\n", "conflicting");
            s.cp.processCommand("git stash pop");
            const e = s.step("git reset --hard");
            expect(e.kind).toBe("discard");
            expect(e.key).toBe("graph.explain.discard.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
            expect(s.chips(e)).toEqual(["worktree a.txt"]);
        });

        it("an open stash conflict is not news again when something unrelated happens", () => {
            const s = twoCommits();
            s.write("/a.txt", "stashed\n");
            s.run("git stash");
            s.commit("/a.txt", "committed\n", "conflicting");
            s.cp.processCommand("git stash pop");
            const e = s.step("git branch feature");
            expect(e.kind).toBe("branchCreate");
            expect(s.chips(e)).toEqual(["branch feature ->C3 created"]);
        });

        it("an open conflict is not news again when a fetch brings commits", () => {
            const s = withRemote();
            s.write("/a.txt", "stashed\n");
            s.run("git stash");
            s.commit("/a.txt", "committed\n", "conflicting");
            s.cp.processCommand("git stash pop");
            s.repo.setRemoteCommits("main", [{ id: "x", message: "teammate", files: { "/t.txt": "t\n" } }]);
            // The merge refuses to run with unmerged files; only the fetch happened.
            const e = s.step("git fetch && git merge origin/main", () => {
                s.cp.processCommand("git fetch");
                s.cp.processCommand("git merge origin/main");
            });
            expect(e.kind).toBe("fetch");
            expect(s.chips(e)).not.toContain("conflict a.txt");
        });

        it("git stash in the middle of a merge puts the merged changes aside", () => {
            const s = diverged();
            s.run("git merge --no-commit feature");
            const e = s.step("git stash");
            expect(e.kind).toBe("stashPush");
        });

        it("checking out HEAD's version of a conflicted file during a merge discards the conflict", () => {
            const s = conflicting();
            s.run("git merge feature");
            const e = s.step("git checkout HEAD -- a.txt");
            expect(e.kind).toBe("discard");
        });
    });

    describe("staging area", () => {
        it("git rm stages a removal: the next commit no longer has the file", () => {
            const s = twoCommits();
            const e = s.step("git rm a.txt");
            expect(e.kind).toBe("stage");
            expect(e.key).toBe("graph.explain.stage.removed.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
        });

        it("git rm --cached stages a removal and leaves the file on disk", () => {
            const s = twoCommits();
            const e = s.step("git rm --cached a.txt");
            expect(e.key).toBe("graph.explain.stage.removed.one");
            expect(s.chips(e)[0]).toBe("staged a.txt");
        });

        it("git rm --cached of a file with a staged edit turns that edit into a staged removal", () => {
            const s = twoCommits();
            s.write("/a.txt", "edited\n");
            s.run("git add a.txt");
            const e = s.step("git rm --cached a.txt");
            expect(e.key).toBe("graph.explain.stage.removed.one");
            expect(s.chips(e)[0]).toBe("staged a.txt");
        });

        it("git rm of several files", () => {
            const s = twoCommits();
            s.commit("/b.txt", "b\n", "b");
            const e = s.step("git rm a.txt b.txt");
            expect(e.key).toBe("graph.explain.stage.removed.other");
            expect(s.params(e)).toMatchObject({ count: "2" });
        });

        it("git mv stages a removal and an addition, which is plain staging", () => {
            const s = twoCommits();
            const e = s.step("git mv a.txt b.txt");
            expect(e.key).toBe("graph.explain.stage.other");
        });

        it("git add after git rm --cached tracks the file again: nothing is thrown away", () => {
            const s = twoCommits();
            s.run("git rm --cached a.txt");
            const e = s.step("git add a.txt");
            expect(e.kind).toBe("unstage");
            expect(e.tone).toBe("info");
        });

        it("rm of the untracked copy after git rm --cached stages nothing", () => {
            const s = twoCommits();
            s.run("git rm --cached a.txt");
            const e = s.step("rm a.txt");
            expect(e.kind).toBe("worktree");
            expect(e.key).toBe("graph.explain.worktree.one");
            expect(s.chips(e)).toEqual(["worktree a.txt"]);
        });

        it("staging a file again after another edit lists it as staged", () => {
            const s = twoCommits();
            s.write("/a.txt", "one\n");
            s.run("git add a.txt");
            s.write("/a.txt", "two\n");
            const e = s.step("git add a.txt");
            expect(s.chips(e)).toEqual(["staged a.txt"]);
        });
    });

    describe("branch names with slashes", () => {
        it("push, merge and delete of feature/login", () => {
            const s = withRemote();
            s.run("git switch -c feature/login");
            s.commit("/l.txt", "l\n", "login");
            const pushed = s.step("git push -u origin feature/login");
            expect(s.params(pushed)).toEqual({ branch: "feature/login", remote: "origin/feature/login", to: "C3" });
            s.run("git switch main");
            expect(s.step("git merge feature/login").key).toBe("graph.explain.fastForward");
            const deleted = s.step("git branch -d feature/login");
            expect(deleted.key).toBe("graph.explain.branchDelete");
        });

        const c1 = commit(1, []);
        const c2 = commit(2, ["id1"]);
        const c3 = commit(3, ["id2"]);
        const base = {
            commits: byId(c1, c2),
            branches: { login: "id2", main: "id2" },
            remoteBranches: { "origin/feature/login": "id2", "origin/login": "id2" },
            head: { kind: "branch", name: "login", id: "id2" } as const,
        };

        it("a fetch names the checked-out branch's own remote-tracking branch, not one that ends like it", () => {
            const before = snap(base);
            const after = snap({
                ...base,
                commits: byId(c1, c2, c3),
                remoteBranches: { "origin/feature/login": "id3", "origin/login": "id3" },
            });
            const e = explainSynthetic(before, after, "git fetch");
            expect(e.key).toBe("graph.explain.fetch.one");
            expect(e.params.remote).toEqual({ type: "remote", name: "origin/login" });
        });

        it("a pull names the checked-out branch's own remote-tracking branch", () => {
            const before = snap(base);
            const after = snap({
                ...base,
                commits: byId(c1, c2, c3),
                branches: { login: "id3", main: "id2" },
                remoteBranches: { "origin/feature/login": "id3", "origin/login": "id3" },
                head: { kind: "branch", name: "login", id: "id3" },
            });
            const e = explainSynthetic(before, after, "git pull");
            expect(e.key).toBe("graph.explain.pull.ff.one");
            expect(e.params.remote).toEqual({ type: "remote", name: "origin/login" });
        });
    });

    describe("more real-engine corners", () => {
        it("a hard reset on a detached HEAD names HEAD and counts what it left behind", () => {
            const s = twoCommits();
            s.run(`git checkout ${s.id("HEAD")}`);
            s.commit("/x.txt", "x\n", "floating");
            const e = s.step("git reset --hard HEAD~1");
            expect(e.key).toBe("graph.explain.reset.hard.one");
            expect(s.params(e)).toEqual({ branch: "HEAD", from: "C3", to: "C2", count: "1" });
        });

        it("a merge of a tag names the tag as its source", () => {
            const s = diverged();
            s.run("git tag v1 feature", "git branch -D feature");
            const e = s.step("git merge v1");
            expect(e.key).toBe("graph.explain.merge");
            expect(s.params(e)).toMatchObject({ source: "v1", branch: "main", second: "C3" });
        });

        it("checking out a remote-tracking branch detaches HEAD", () => {
            const s = withRemote();
            const e = s.step("git checkout origin/main");
            expect(e.key).toBe("graph.explain.detach");
        });

        it("git switch - goes back to the previous branch", () => {
            const s = diverged();
            s.run("git switch feature");
            const e = s.step("git switch -");
            expect(e.key).toBe("graph.explain.switch");
            expect(s.params(e)).toEqual({ branch: "main", commit: "C4" });
        });

        it("a merge conflict ended by a hard reset is told as an abort", () => {
            const s = conflicting();
            s.run("git merge feature");
            const e = s.step("git reset --hard");
            expect(e.key).toBe("graph.explain.abort.merge");
        });

        it("a cherry-pick finished by git commit after a conflict is still a cherry-pick", () => {
            const s = conflicting();
            s.cp.processCommand("git cherry-pick feature");
            s.write("/a.txt", "resolved\n");
            s.run("git add a.txt");
            const e = s.step('git commit -m "resolved pick"');
            expect(e.kind).toBe("cherryPick");
        });

        it("a typo is a failure", () => {
            const s = twoCommits();
            const e = s.step("gti status");
            expect(e.kind).toBe("failed");
            expect(s.params(e)).toEqual({ command: "gti" });
        });
    });

    it("random command sequences on the real engine always give a sentence", () => {
        // xorshift32: the same sequences on every run, so a failure can be replayed.
        const random = (() => {
            let x = 2463534242;
            return (): number => {
                x ^= x << 13;
                x >>>= 0;
                x ^= x >>> 17;
                x ^= x << 5;
                x >>>= 0;
                return x / 0x100000000;
            };
        })();
        const commands = [
            "git status",
            "git add .",
            'git commit -m "work"',
            "git commit --amend --no-edit",
            'git commit -am "all"',
            "git branch feature",
            "git branch -D feature",
            "git branch -m feature topic/x",
            "git branch -f feature HEAD~1",
            "git switch feature",
            "git switch main",
            "git switch -c feature",
            "git switch -",
            "git switch -C feature HEAD~1",
            "git checkout HEAD~1",
            "git checkout --detach",
            "git merge feature",
            "git merge --no-ff feature -m merged",
            "git merge --squash feature",
            "git merge --abort",
            "git rebase main",
            "git rebase --continue",
            "git rebase --abort",
            "git rebase --skip",
            "git rebase -i HEAD~2",
            "git cherry-pick feature",
            "git cherry-pick -n feature",
            "git cherry-pick --abort",
            "git cherry-pick --skip",
            "git revert HEAD --no-edit",
            "git revert -n HEAD",
            "git revert --abort",
            "git reset --hard HEAD~1",
            "git reset --soft HEAD~1",
            "git reset HEAD~1",
            "git reset --hard",
            "git restore a.txt",
            "git restore --staged a.txt",
            "git rm b.txt",
            "git rm --cached a.txt",
            "git stash",
            "git stash pop",
            "git stash apply",
            "git stash drop",
            "git tag v1",
            "git tag -d v1",
            "git push",
            "git push -u origin feature",
            "git push --force",
            "git push origin --delete feature",
            "git fetch",
            "git pull",
            "git pull --rebase",
            "git bisect start",
            "git bisect bad",
            "git bisect good HEAD~2",
            "git bisect reset",
            "git add a.txt && git commit -m chained",
            "git fetch && git merge origin/main",
            "ls",
            "mkdir dir",
            "rm a.txt",
            "touch c.txt",
        ];
        let steps = 0;
        for (let run = 0; run < 40; run++) {
            const s = withRemote();
            for (let i = 0; i < 40; i++) {
                const roll = random();
                if (roll < 0.15) {
                    const file = ["/a.txt", "/b.txt", "/c.txt"][Math.floor(random() * 3)]!;
                    const content = `${Math.floor(random() * 1000)}\n`;
                    s.step(`nano ${file.slice(1)}`, () => s.write(file, content));
                } else {
                    if (roll < 0.2) {
                        s.repo.setRemoteCommits("main", [
                            { id: `r${run}-${i}`, message: `remote ${i}`, files: { "/r.txt": `${i}\n` } },
                        ]);
                    }
                    const command = commands[Math.floor(random() * commands.length)]!;
                    const parts = command.split(" && ");
                    // Chained lines run one command at a time, the way the terminal runs them.
                    if (parts.length > 1) s.step(command, () => parts.forEach(part => s.cp.processCommand(part)));
                    else s.step(command);
                }
                steps++;
            }
        }
        // Every explanation went into `produced`: the translation checks below cover all of them.
        expect(steps).toBe(1600);
    });

    describe("operations on top of a running bisect", () => {
        /** Bisecting C1..C4 with HEAD detached on C3, and a feature commit that conflicts with C3. */
        function bisecting(): Session {
            const s = twoCommits();
            s.commit("/a.txt", "third\n", "third");
            s.commit("/d.txt", "d\n", "fourth");
            s.run("git switch -c feature HEAD~2");
            s.commit("/a.txt", "feature\n", "feature edit");
            s.run("git switch main", "git bisect start", "git bisect bad", `git bisect good ${s.id("main~3")}`);
            return s;
        }

        it("aborting a cherry-pick while bisecting is an abort, not a new bisect", () => {
            const s = bisecting();
            s.cp.processCommand("git cherry-pick feature");
            expect(s.repo.getBisectState()).not.toBeNull();
            const e = s.step("git cherry-pick --abort");
            expect(e.kind).toBe("abort");
            expect(e.key).toBe("graph.explain.abort.cherryPick");
        });

        it("a bisect that was already running has not started again", () => {
            const before = snap({
                commits: byId(commit(1, [])),
                branches: { main: "id1" },
                head: { kind: "detached", id: "id1" },
                operation: "revert",
            });
            const after = snap({ ...before, operation: "bisect" });
            const e = explainSynthetic(before, after, "git revert --abort");
            expect(e.key).toBe("graph.explain.abort.revert");
        });
    });

    describe("cherry-picks and reverts that stop without a conflict", () => {
        it("cherry-picking a change the branch already has stops, because the copy would be empty", () => {
            const s = diverged();
            s.run("git cherry-pick feature");
            const e = s.step("git cherry-pick feature");
            expect(e.kind).toBe("cherryPick");
            expect(e.key).toBe("graph.explain.cherryPick.empty");
            expect(s.params(e)).toEqual({
                branch: "main",
                first: "git cherry-pick --skip",
                second: "git commit --allow-empty",
            });
            expect(e.chips).toEqual([]);
            // Skipping it ends the cherry-pick without a commit.
            expect(s.step("git cherry-pick --skip").key).toBe("graph.explain.abort.skip");
        });

        it("keeping the empty copy anyway is still a cherry-pick", () => {
            const s = diverged();
            s.run("git cherry-pick feature");
            s.cp.processCommand("git cherry-pick feature");
            expect(s.step('git commit --allow-empty -m "feature work"').kind).toBe("cherryPick");
        });

        it("git status during that stop only looks", () => {
            const s = diverged();
            s.run("git cherry-pick feature");
            s.cp.processCommand("git cherry-pick feature");
            expect(s.step("git status").key).toBe("graph.explain.readOnly");
        });

        it("a revert whose change is already undone stops the same way", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            s.run("git revert --no-edit HEAD");
            // HEAD~1 is "third", which HEAD already reverted: its revert would be empty.
            const e = s.step("git revert --no-edit HEAD~1 HEAD~2");
            expect(e.kind).toBe("revert");
            expect(e.key).toBe("graph.explain.revert.empty");
            expect(s.params(e)).toEqual({
                branch: "main",
                first: "git revert --skip",
                second: "git commit --allow-empty",
            });
        });

        it("reverting a commit that another branch already reverted is a revert, not a cherry-pick", () => {
            const s = twoCommits();
            s.run("git branch other", "git revert --no-edit HEAD", "git switch other");
            // Same subject and same patch as main's revert C3: a copy, but the player ran git revert.
            const e = s.step("git revert --no-edit HEAD");
            expect(e.kind).toBe("revert");
            expect(e.key).toBe("graph.explain.revert.one");
            expect(s.params(e)).toEqual({ source: "C2", commit: "C4" });
            expect(s.chips(e)[0]).toBe("+C4=C3");
        });

        it("git revert --no-commit prepares the undo without committing it", () => {
            const s = twoCommits();
            s.commit("/c.txt", "c\n", "third");
            const e = s.step("git revert -n HEAD");
            expect(e.kind).toBe("revert");
            expect(e.key).toBe("graph.explain.revert.pending");
            expect(s.params(e)).toEqual({ command: "git commit" });
            expect(s.chips(e)).toEqual(["staged c.txt"]);
        });
    });
});

// ── Discards, deletions, the hunk picker, cd and chained lines (review) ─────────────────────

/** Twenty numbered lines with some of them changed: edits at lines 1, 10 and 20 are separate hunks. */
const notes = (changes: Record<number, string> = {}): string =>
    Array.from({ length: 20 }, (_, i) => changes[i + 1] ?? `line ${i + 1}`).join("\n") + "\n";

/** twoCommits plus a committed notes.txt (C3). */
function withNotes(): Session {
    const s = twoCommits();
    s.commit("/notes.txt", notes(), "notes");
    return s;
}

describe("explainStep: what a step really did to your files", () => {
    describe("throwing edits away", () => {
        it.each(["git restore a.txt", "git restore .", "git checkout -- a.txt"])(
            "%s on a staged file that was edited again is a discard, not staging",
            command => {
                const s = twoCommits();
                s.write("/a.txt", "two\n");
                s.run("git add a.txt");
                s.write("/a.txt", "three\n");
                const e = s.step(command);
                expect(s.fs.getFileContents("/a.txt")).toBe("two\n");
                expect(e.kind).toBe("discard");
                expect(e.key).toBe("graph.explain.discard.one");
                expect(e.tone).toBe("danger");
                expect(s.chips(e)).toEqual(["worktree a.txt"]);
            },
        );

        it("git restore -p that throws away the last edit on top of the staged version", () => {
            const s = withNotes();
            s.write("/notes.txt", notes({ 1: "one" }));
            s.run("git add notes.txt");
            s.write("/notes.txt", notes({ 1: "one", 20: "twenty" }));
            const e = s.patch("git restore -p", ["y"]);
            expect(s.fs.getFileContents("/notes.txt")).toBe(notes({ 1: "one" }));
            expect(e.key).toBe("graph.explain.discard.one");
            expect(s.chips(e)).toEqual(["worktree notes.txt"]);
        });
    });

    describe("git clean", () => {
        it("deletes an untracked file: no commit ever had it", () => {
            const s = twoCommits();
            s.write("/n.txt", "scratch\n");
            const e = s.step("git clean -f");
            expect(s.fs.getFileContents("/n.txt")).toBeNull();
            expect(e.kind).toBe("discard");
            expect(e.key).toBe("graph.explain.deleted.one");
            expect(s.params(e)).toEqual({ count: "1", file: "n.txt" });
            expect(e.tone).toBe("danger");
            expect(s.chips(e)).toEqual(["worktree n.txt"]);
        });

        it("git clean -f -d deletes untracked folders too, and leaves tracked edits and ignored files alone", () => {
            const s = twoCommits();
            s.commit("/.gitignore", ".env\n", "ignore .env");
            s.write("/.env", "secret\n");
            s.write("/a.txt", "work in progress\n");
            s.write("/npm-debug.log", "npm ERR!\n");
            s.write("/coverage/index.html", "<h1>Coverage</h1>\n");
            const e = s.step("git clean -f -d");
            expect(s.fs.getFileContents("/a.txt")).toBe("work in progress\n");
            expect(s.fs.getFileContents("/.env")).toBe("secret\n");
            expect(e.key).toBe("graph.explain.deleted.other");
            expect(s.params(e)).toEqual({ count: "2", file: "coverage/index.html" });
            expect(s.chips(e)).toEqual(["worktree coverage/index.html,npm-debug.log"]);
        });

        it("a dry run only looks", () => {
            const s = twoCommits();
            s.write("/n.txt", "scratch\n");
            const e = s.step("git clean -n");
            expect(e.key).toBe("graph.explain.readOnly");
            expect(s.params(e)).toEqual({ command: "git clean" });
        });

        it("cleaning the untracked copy of a staged removal stages nothing", () => {
            const s = twoCommits();
            s.run("git rm --cached a.txt");
            const e = s.step("git clean -f");
            expect(s.fs.getFileContents("/a.txt")).toBeNull();
            expect(e.key).toBe("graph.explain.worktree.one");
            expect(s.chips(e)).toEqual(["worktree a.txt"]);
        });
    });

    describe("the hunk picker", () => {
        it("the first git add -p of a file names the file", () => {
            const s = withNotes();
            s.write("/notes.txt", notes({ 1: "one", 20: "twenty" }));
            const e = s.patch("git add -p", ["y", "n"]);
            expect(e.key).toBe("graph.explain.stage.one");
            expect(s.chips(e)).toEqual(["staged notes.txt"]);
        });

        it("a second git add -p that stages another part of a partly staged file", () => {
            const s = withNotes();
            s.write("/notes.txt", notes({ 1: "one", 10: "ten", 20: "twenty" }));
            s.patch("git add -p", ["y", "n", "n"]);
            const e = s.patch("git add -p", ["y", "n"]);
            expect(s.repo.getIndex()["notes.txt"]).toBe(notes({ 1: "one", 10: "ten" }));
            expect(e.kind).toBe("stage");
            expect(e.key).toBe("graph.explain.patch.stage");
            expect(s.params(e)).toEqual({ command: "git add" });
            expect(e.tone).toBe("info");
            expect(e.chips).toEqual([]);
        });

        it("git restore -p that throws away one of two edits", () => {
            const s = withNotes();
            s.write("/notes.txt", notes({ 1: "one", 20: "twenty" }));
            const e = s.patch("git restore -p", ["y", "n"]);
            expect(s.fs.getFileContents("/notes.txt")).toBe(notes({ 20: "twenty" }));
            expect(e.kind).toBe("discard");
            expect(e.key).toBe("graph.explain.patch.discard");
            expect(s.params(e)).toEqual({ command: "git restore" });
            expect(e.tone).toBe("danger");
            expect(e.chips).toEqual([]);
        });

        it.each(["git reset -p", "git restore -p --staged"])(
            "%s that unstages part of a staged file leaves the file on disk alone",
            command => {
                const s = withNotes();
                s.write("/notes.txt", notes({ 1: "one", 20: "twenty" }));
                s.run("git add notes.txt");
                const e = s.patch(command, ["y", "n"]);
                expect(s.repo.getIndex()["notes.txt"]).toBe(notes({ 20: "twenty" }));
                expect(e.kind).toBe("unstage");
                expect(e.key).toBe("graph.explain.patch.unstage");
                expect(e.chips).toEqual([]);
            },
        );

        it("git add -p with nothing to pick changes nothing", () => {
            const s = twoCommits();
            s.write("/b.txt", "untracked\n");
            const e = s.step("git add -p");
            expect(e.key).toBe("graph.explain.readOnly.noop");
        });
    });

    describe("unstaging a staged removal", () => {
        it("after git rm the file stays deleted, but the next commit keeps it", () => {
            const s = twoCommits();
            s.run("git rm a.txt");
            const e = s.step("git restore --staged a.txt");
            expect(s.fs.getFileContents("/a.txt")).toBeNull();
            expect(e.kind).toBe("unstage");
            expect(e.key).toBe("graph.explain.unstage.removed.one");
            expect(s.params(e)).toEqual({ count: "1", file: "a.txt" });
            expect(s.chips(e)).toEqual(["unstaged a.txt"]);
        });

        it("several removals unstaged at once", () => {
            const s = twoCommits();
            s.commit("/b.txt", "b\n", "b");
            s.run("git rm a.txt b.txt");
            const e = s.step("git reset");
            expect(e.key).toBe("graph.explain.unstage.removed.other");
            expect(s.params(e)).toMatchObject({ count: "2" });
        });

        it("after git rm --cached the file is tracked again, and the file did not change", () => {
            const s = twoCommits();
            s.run("git rm --cached a.txt");
            const e = s.step("git restore --staged a.txt");
            expect(e.key).toBe("graph.explain.unstage.tracked.one");
            expect(e.tone).toBe("info");
            expect(s.chips(e)).toEqual(["unstaged a.txt"]);
        });

        it("git add tracks several such files again", () => {
            const s = twoCommits();
            s.commit("/b.txt", "b\n", "b");
            s.run("git rm --cached a.txt b.txt");
            const e = s.step("git add a.txt b.txt");
            expect(e.key).toBe("graph.explain.unstage.tracked.other");
            expect(s.chips(e)).toEqual(["unstaged a.txt,b.txt"]);
        });

        it("a file deleted by hand and then staged is a staged removal", () => {
            const s = twoCommits();
            s.run("rm a.txt");
            expect(s.step("git add a.txt").key).toBe("graph.explain.stage.removed.one");
        });

        it("unstaging a new file gets no 'changed' chip: the file did not change", () => {
            const s = twoCommits();
            s.write("/b.txt", "b\n");
            s.run("git add b.txt");
            const e = s.step("git rm --cached b.txt");
            expect(e.key).toBe("graph.explain.unstage.one");
            expect(s.chips(e)).toEqual(["unstaged b.txt"]);
        });

        it("git rm --cached of a tracked file gets no 'changed' chip: the file stays as it was", () => {
            const s = twoCommits();
            const e = s.step("git rm --cached a.txt");
            expect(s.fs.getFileContents("/a.txt")).toBe("a\nb\n");
            expect(e.key).toBe("graph.explain.stage.removed.one");
            expect(s.chips(e)).toEqual(["staged a.txt"]);
        });
    });

    describe("cd", () => {
        it("going into the cloned repository", () => {
            const s = new Session();
            s.run("git clone https://github.com/user/repo.git");
            const e = s.step("cd repo");
            expect(s.cp.getCurrentDirectory()).toBe("/repo");
            expect(e.key).toBe("graph.explain.cd");
            expect(s.params(e)).toEqual({ folder: "repo" });
            expect(e.chips).toEqual([]);
        });

        it("into a subfolder, with a look in the same line", () => {
            const s = twoCommits();
            s.run("mkdir src");
            const e = s.chain("cd src/ && git status");
            expect(e.key).toBe("graph.explain.cd");
            expect(s.params(e)).toEqual({ folder: "src" });
        });

        it.each([
            ["cd ..", ".."],
            ["cd", "~"],
            ["cd /", "/"],
        ])("%s can lead out of the repository", (command, folder) => {
            const s = twoCommits();
            s.run("mkdir src", "cd src");
            const e = s.step(command);
            expect(e.key).toBe("graph.explain.cd.moved");
            expect(s.params(e)).toEqual({ folder });
        });

        it("before git init there is no repository yet", () => {
            const s = new Session();
            const e = s.chain("mkdir project && cd project");
            expect(e.key).toBe("graph.explain.cd.noRepo");
            expect(s.params(e)).toEqual({ folder: "project", command: "git init" });
        });

        it("pwd still only looks", () => {
            const s = twoCommits();
            expect(s.step("pwd").key).toBe("graph.explain.readOnly");
        });
    });

    describe("a chained line recorded as one step", () => {
        it("git add . && git commit is a commit", () => {
            const s = twoCommits();
            s.write("/a.txt", "a\nb\nc\n");
            s.write("/b.txt", "b\n");
            const e = s.chain('git add . && git commit -m "third"');
            expect(e.key).toBe("graph.explain.commit.one");
            expect(s.params(e)).toEqual({ commit: "C3", count: "1", branch: "main", from: "C2", to: "C3" });
            expect(s.chips(e)).toEqual(["+C3", "branch main C2>C3 forward", "head main>main"]);
        });

        it("git checkout -b && git commit is a commit on the new branch, from where HEAD was", () => {
            const s = twoCommits();
            s.write("/a.txt", "start\n");
            const e = s.chain('git checkout -b feature && git commit -am "start"');
            expect(e.kind).toBe("commit");
            expect(s.params(e)).toEqual({ commit: "C3", count: "1", branch: "feature", from: "C2", to: "C3" });
            expect(s.chips(e)).toEqual(["+C3", "branch feature ->C3 created", "head main>feature"]);
        });

        it("a new branch at an older commit grows from that commit", () => {
            const s = twoCommits();
            s.write("/b.txt", "b\n");
            const e = s.chain('git switch -c fix HEAD~1 && git add b.txt && git commit -m "fix"');
            expect(e.key).toBe("graph.explain.commit.one");
            expect(s.params(e)).toMatchObject({ branch: "fix", from: "C1", to: "C3" });
        });

        it("a new branch with no commit of its own is still a new branch", () => {
            const s = twoCommits();
            expect(s.chain("git switch -c feature && git status").key).toBe("graph.explain.createSwitch");
        });

        it("a branch created after the commit does not claim it: the commit moved main", () => {
            const s = twoCommits();
            s.write("/a.txt", "a\nb\nc\n");
            const e = s.chain('git commit -am "third" && git switch -c feature');
            expect(e.key).toBe("graph.explain.createSwitch");
            expect(s.params(e)).toEqual({ branch: "feature", commit: "C3" });
            expect(s.chips(e)).toEqual([
                "+C3",
                "branch feature ->C3 created",
                "branch main C2>C3 forward",
                "head main>feature",
            ]);
        });

        it("a branch created after a merge does not claim the merge commit", () => {
            const s = diverged();
            const e = s.chain("git merge feature && git checkout -b release");
            expect(e.key).toBe("graph.explain.createSwitch");
            expect(s.params(e)).toEqual({ branch: "release", commit: "C5" });
        });

        it("git commit && git status is a commit", () => {
            const s = twoCommits();
            s.write("/a.txt", "a\nb\nc\n");
            s.run("git add a.txt");
            const e = s.chain('git commit -m "third" && git status');
            expect(e.key).toBe("graph.explain.commit.one");
            expect(s.params(e)).toMatchObject({ branch: "main", from: "C2", to: "C3" });
        });

        it("a line that failed and changed nothing names every command in it", () => {
            const s = twoCommits();
            const e = s.chain("git switch nope && git status");
            expect(e.key).toBe("graph.explain.failed");
            expect(s.params(e)).toEqual({ command: "git switch && git status" });
        });

        it("a line of looks keeps its separators", () => {
            const s = twoCommits();
            const e = s.chain("git status; git log --oneline");
            expect(e.key).toBe("graph.explain.readOnly");
            expect(s.params(e)).toEqual({ command: "git status; git log" });
        });
    });
});

// ── Translations ─────────────────────────────────────────────────────────────────────────────

const placeholders = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]!).sort();

// Vitest runs the describe blocks of a file in order, so every scenario above has run by now.
describe("graphExplain translations", () => {
    const enTexts: Record<string, string> = en;
    const deTexts: Record<string, string> = de;

    it("English and German have the same keys", () => {
        expect(Object.keys(deTexts).sort()).toEqual(Object.keys(enTexts).sort());
    });

    it("English and German use the same placeholders in every sentence", () => {
        for (const key of Object.keys(enTexts)) {
            expect([key, ...new Set(placeholders(deTexts[key]!))]).toEqual([
                key,
                ...new Set(placeholders(enTexts[key]!)),
            ]);
        }
    });

    it("no sentence uses a dash as punctuation", () => {
        for (const text of [...Object.values(enTexts), ...Object.values(deTexts)]) {
            expect(text).not.toMatch(/[–—]|\s-\s/);
        }
    });

    it("English sentences stay short", () => {
        for (const [key, text] of Object.entries(enTexts)) {
            const words = text.split(/\s+/).length;
            expect([key, words <= 28]).toEqual([key, true]);
        }
    });

    it("every produced key exists in both languages, with every placeholder filled", () => {
        expect(produced.length).toBeGreaterThan(100);
        for (const explanation of produced) {
            for (const texts of [enTexts, deTexts]) {
                const text = texts[explanation.key];
                expect(text, explanation.key).toBeDefined();
                for (const name of placeholders(text!)) {
                    expect([explanation.key, name, name in explanation.params]).toEqual([explanation.key, name, true]);
                }
            }
        }
    });

    it("every sentence is reachable: some scenario produced each key", () => {
        const seen = new Set(produced.map(explanation => explanation.key));
        const unreached = Object.keys(enTexts).filter(key => !seen.has(key));
        expect(unreached).toEqual([]);
    });

    it(".one is only used for a count of one", () => {
        for (const explanation of produced) {
            const count = explanation.params.count;
            if (explanation.key.endsWith(".one") && count?.type === "count") expect(count.value).toBe(1);
            if (explanation.key.endsWith(".other") && count?.type === "count") expect(count.value).not.toBe(1);
        }
    });
});
