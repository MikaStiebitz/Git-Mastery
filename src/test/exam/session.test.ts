import { describe, expect, it } from "vitest";
import { ExamTaskSession } from "~/lib/exam/session";
import type { ExamTask } from "~/lib/exam/types";
import { allOf, branchExists, commitCountIs, fileOnBranch, isRepository } from "~/lib/exam/checks";
import { createFileStructure, createGitState, createInitialState } from "~/levels/LevelCreator";
import { atEngineTime, engineNow } from "~/models/engineClock";
import { ProgressManager } from "~/models/ProgressManager";

const EPOCH = Date.UTC(2026, 11, 3, 9, 0, 0);

const TASK: ExamTask = {
    id: "test-session",
    course: "beginner",
    slot: 0,
    initialState: createInitialState({
        files: [createFileStructure("/notes.txt", "first\n"), createFileStructure("/todo.txt", "buy milk\n")],
        git: createGitState({ initialized: false }),
    }),
    goals: [
        { id: "repo", check: isRepository() },
        { id: "notes", check: allOf(fileOnBranch("main", "notes.txt"), commitCountIs("main", 2)) },
    ],
};

const start = (task: ExamTask = TASK, text = {}) => new ExamTaskSession(task, new ProgressManager(), text, EPOCH);

describe("ExamTaskSession", () => {
    it("prints the intro and starts unsolved", () => {
        const session = start(TASK, { intro: ["Final exam · task 1", "No hints."] });
        expect(session.output).toEqual(["Final exam · task 1", "No hints."]);
        expect(session.goalResults()).toEqual([false, false]);
        expect(session.isSolved()).toBe(false);
    });

    it("judges the repository, not the commands", () => {
        const session = start();
        session.run("git init");
        session.run("git add notes.txt");
        session.run('git commit -m "Add notes"');
        expect(session.goalResults()).toEqual([true, false]);

        session.saveFile("/notes.txt", "first\nsecond\n");
        session.run("git add .");
        session.run('git commit -m "More notes"');
        expect(session.isSolved()).toBe(true);
    });

    it("asks the editor to open a file for nano, with the path made absolute", () => {
        const session = start();
        session.run("mkdir docs");
        session.run("cd docs");
        expect(session.run("nano readme.md")).toEqual({ openEditor: "/docs/readme.md" });
        expect(session.readFile("readme.md")).toBe("");

        expect(session.saveFile("/docs/readme.md", "# Docs\n")).toEqual({});
        expect(session.fileSystem.getFileContents("/docs/readme.md")).toBe("# Docs\n");
    });

    it("asks for a commit message when `git commit` has none", () => {
        const session = start();
        session.run("git init");
        session.run("git add .");
        expect(session.run("git commit")).toEqual({ openCommitDialog: true });

        session.commit('Say "hi" for $5');
        const head = session.gitRepository.getHeadCommitId();
        expect(head).toBeTruthy();
        expect(session.gitRepository.getCommits()[head!]?.message).toBe('Say "hi" for $5');
    });

    it("does not ask for a message when there is nothing to commit", () => {
        const session = start();
        session.run("git init");
        expect(session.run("git commit")).toEqual({});
    });

    it("answers `next` without leaving the task and clears on `clear`", () => {
        const session = start(TASK, { noNext: "No next here." });
        session.run("next");
        expect(session.output.at(-1)).toBe("No next here.");
        session.run("clear");
        expect(session.output).toEqual([]);
    });

    it("hands control back to Git after the rebase todo list is saved", () => {
        const session = start();
        session.run("git init");
        session.run("git add notes.txt");
        session.run('git commit -m "one"');
        session.run("git add todo.txt");
        session.run('git commit -m "two"');

        const effect = session.run("git rebase -i HEAD~1");
        expect(effect.openEditor).toBeTruthy();
        const todo = session.readFile(effect.openEditor!);
        expect(todo).toContain("pick");

        session.saveFile(effect.openEditor!, todo);
        expect(session.gitRepository.getCurrentBranch()).toBe("main");
        expect(session.output.join("\n")).toMatch(/Successfully rebased/);
    });

    it("never touches the player's game progress", () => {
        const progress = new ProgressManager();
        const before = JSON.stringify(progress.getProgress());
        const session = new ExamTaskSession(TASK, progress, {}, EPOCH);
        session.run("git init");
        session.run("git add .");
        session.run("git commit -m 'all'");
        expect(JSON.stringify(progress.getProgress())).toBe(before);
    });

    describe("journal and replay", () => {
        it("records every action and forgets them on reset", () => {
            const session = start();
            session.run("git init");
            session.saveFile("/notes.txt", "changed\n");
            session.run("git add .");
            session.run("git commit");
            session.commit("All of it");
            expect(session.journal.map(action => action.type)).toEqual(["run", "save", "run", "run", "commit"]);

            session.reset();
            expect(session.journal).toEqual([]);
            expect(session.gitRepository.isInitialized()).toBe(false);
            expect(session.fileSystem.getFileContents("/notes.txt")).toBe("first\n");
        });

        it("rebuilds the very same repository, commit ids included", () => {
            const original = start();
            original.run("git init");
            original.run("git add notes.txt");
            original.run('git commit -m "one"');
            const first = original.gitRepository.getHeadCommitId()!;
            original.run("git add todo.txt");
            original.run('git commit -m "two"');
            // A hash typed by hand must still mean the same commit after a reload.
            original.run(`git branch keep ${first.slice(0, 7)}`);
            original.run("git checkout -b feature");

            const restored = start();
            restored.replay(original.journal);

            expect(restored.gitRepository.getHeadCommitId()).toBe(original.gitRepository.getHeadCommitId());
            expect(restored.gitRepository.getBranches()).toEqual(original.gitRepository.getBranches());
            expect(branchExists("keep")(restored.env)).toBe(true);
            expect(restored.gitRepository.getCurrentBranch()).toBe("feature");
            expect(restored.output).toEqual(original.output);
            expect(restored.journal).toEqual(original.journal);
        });

        it("reopens what the last action left open", () => {
            const editing = start();
            editing.run("nano plan.md");
            expect(start().replay(editing.journal)).toEqual({ openEditor: "/plan.md" });

            const committing = start();
            committing.run("git init");
            committing.run("git add .");
            committing.run("git commit");
            expect(start().replay(committing.journal)).toEqual({ openCommitDialog: true });

            committing.commit("Done");
            expect(start().replay(committing.journal)).toEqual({});
        });

        it("does not reopen what the player closed, and keeps open what a later command left open", () => {
            const cancelled = start();
            cancelled.run("nano plan.md");
            cancelled.dismiss();
            expect(start().replay(cancelled.journal)).toEqual({});

            const chained = start();
            chained.run("git init");
            chained.run("git add .");
            chained.run("git commit"); // `git commit && git status`: the dialog waits while status runs
            chained.run("git status");
            expect(start().replay(chained.journal)).toEqual({ openCommitDialog: true });

            chained.dismiss();
            expect(start().replay(chained.journal)).toEqual({});
        });

        it("forgets global config on a restart, exactly as a reload rebuilds it", () => {
            const live = start();
            live.run("git config --global alias.co checkout");
            live.run("git config --global user.name Bob");
            live.reset();
            live.run("git init");
            live.run("git add .");
            live.run("git commit -m x");
            live.run("git co -b feature");

            const reloaded = start();
            reloaded.replay(live.journal);
            expect(reloaded.gitRepository.getHeadCommitId()).toBe(live.gitRepository.getHeadCommitId());
            expect(reloaded.gitRepository.getCurrentBranch()).toBe(live.gitRepository.getCurrentBranch());
            expect(reloaded.output).toEqual(live.output);
            expect(live.gitRepository.getUser().name).not.toBe("Bob");
        });

        it("sets a task up identically for the same attempt", () => {
            const a = start();
            const b = start();
            a.run("git init");
            a.run("git add .");
            a.run("git commit -m 'x'");
            b.replay(a.journal);
            expect(b.gitRepository.getHeadCommitId()).toBe(a.gitRepository.getHeadCommitId());
        });
    });
});

describe("interactive Git in a task", () => {
    /** Two changes far apart in notes.txt, so `git add -p` has two hunks to ask about. */
    function twoHunks() {
        const session = start();
        session.run("git init");
        session.saveFile("/notes.txt", Array.from({ length: 12 }, (_, i) => `line ${i + 1}`).join("\n") + "\n");
        session.run("git add .");
        session.run("git commit -m 'Twelve lines'");
        const lines = session.readFile("/notes.txt").split("\n");
        lines[0] = "line 1, changed";
        lines[11] = "line 12, changed";
        session.saveFile("/notes.txt", lines.join("\n"));
        return session;
    }

    /** `main` and `feature` both changed the first line of notes.txt; the merge stops on it. */
    function conflicted() {
        const session = start();
        session.run("git init");
        session.run("git add .");
        session.run("git commit -m 'Start'");
        session.run("git switch -c feature");
        session.saveFile("/notes.txt", "feature\n");
        session.run("git commit -am 'Feature'");
        session.run("git switch main");
        session.saveFile("/notes.txt", "main\n");
        session.run("git commit -am 'Main'");
        session.run("git merge feature");
        return session;
    }

    it("asks the hunk picker for `git add -p` and stages only the picked hunks", () => {
        const session = twoHunks();
        expect(session.run("git add -p")).toEqual({ openPatch: true });
        expect(session.patchSession?.files).toHaveLength(1);
        expect(session.output.some(line => line.includes("__OPEN"))).toBe(false);

        session.answerPatch(["y", "n"]);
        expect(session.patchSession).toBeNull();
        expect(transcriptOf(session)).toContain("Stage this hunk");

        const before = session.output.length;
        session.run("git diff --cached");
        const cached = session.output.slice(before).join("\n");
        expect(cached).toContain("+line 1, changed");
        expect(cached).not.toContain("+line 12, changed");
    });

    it("stages nothing when the picker is closed, and replays both the answer and an open picker", () => {
        const closed = twoHunks();
        closed.run("git add -p");
        closed.answerPatch(["q"]);
        const reloadedClosed = start();
        expect(reloadedClosed.replay(closed.journal)).toEqual({});
        expect(reloadedClosed.gitRepository.getStatus()).toEqual(closed.gitRepository.getStatus());

        const open = twoHunks();
        open.run("git add -p");
        const reloadedOpen = start();
        expect(reloadedOpen.replay(open.journal)).toEqual({ openPatch: true });
        expect(reloadedOpen.patchSession).not.toBeNull();

        open.answerPatch(["n", "y"]);
        const reloadedAnswered = start();
        expect(reloadedAnswered.replay(open.journal)).toEqual({});
        expect(reloadedAnswered.gitRepository.getStatus()).toEqual(open.gitRepository.getStatus());
        expect(reloadedAnswered.output).toEqual(open.output);
    });

    it("opens the conflict editor for `git mergetool` and stages the file once it is saved resolved", () => {
        const session = conflicted();
        expect(session.gitRepository.getUnmergedPaths()).toEqual(["notes.txt"]);

        expect(session.run("git mergetool")).toEqual({ openMergetool: "/notes.txt" });
        expect(session.output.some(line => line.includes("__OPEN"))).toBe(false);
        expect(session.resolveMergetool("/notes.txt", "main and feature\n")).toEqual({});
        expect(session.gitRepository.getUnmergedPaths()).toEqual([]);

        session.run("git commit -m 'Merge feature'");
        expect(session.readFile("/notes.txt")).toBe("main and feature\n");

        const reloaded = start();
        expect(reloaded.replay(session.journal)).toEqual({});
        expect(reloaded.gitRepository.getHeadCommitId()).toBe(session.gitRepository.getHeadCommitId());
    });

    it("leaves the file unmerged when the merge tool is closed, and reopens a tool left open", () => {
        const aborted = conflicted();
        aborted.run("git mergetool");
        aborted.abortMergetool("/notes.txt");
        expect(aborted.gitRepository.getUnmergedPaths()).toEqual(["notes.txt"]);
        expect(transcriptOf(aborted)).toContain("merge of notes.txt failed");
        expect(start().replay(aborted.journal)).toEqual({});

        const open = conflicted();
        open.run("git mergetool");
        expect(start().replay(open.journal)).toEqual({ openMergetool: "/notes.txt" });
    });
});

const transcriptOf = (session: ExamTaskSession) => session.output.join("\n");

describe("engine clock", () => {
    it("is the wall clock unless pinned, and unpins even when the work throws", () => {
        const before = Date.now();
        expect(engineNow()).toBeGreaterThanOrEqual(before);

        expect(atEngineTime(42, () => engineNow())).toBe(42);
        expect(() =>
            atEngineTime(7, () => {
                throw new Error("boom");
            }),
        ).toThrow("boom");
        expect(engineNow()).toBeGreaterThanOrEqual(before);

        // Nested pins restore the outer one.
        atEngineTime(1, () => {
            atEngineTime(2, () => expect(engineNow()).toBe(2));
            expect(engineNow()).toBe(1);
        });
    });
});
