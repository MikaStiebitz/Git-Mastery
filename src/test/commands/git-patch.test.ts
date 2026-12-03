import { describe, it, expect, beforeEach } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import { splitCommandRespectingQuotes } from "~/commands/base/CommandParser";
import {
    OPEN_PATCH_MARKER,
    answersFor,
    filePatch,
    runPatchSession,
    splitHunk,
    splittableInto,
} from "~/models/git/patch";

/** Ten lines, so that edits at both ends land in separate hunks. */
const TEN = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join("\n") + "\n";
const edit = (content: string, changes: Record<number, string>) =>
    content
        .split("\n")
        .map((line, i) => changes[i + 1] ?? line)
        .join("\n");

describe("patch mode", () => {
    let fs: FileSystem;
    let repo: GitRepository;
    let cp: CommandProcessor;
    const run = (command: string) => cp.processCommand(command);

    beforeEach(() => {
        fs = new FileSystem();
        repo = new GitRepository(fs);
        cp = new CommandProcessor(fs, repo, new ProgressManager(), "/");
        run("git init");
        fs.writeFile("/notes.txt", TEN);
        run("git add notes.txt");
        run('git commit -m "notes"');
    });

    describe("git add -p", () => {
        it("hands the hunks to the picker instead of refusing", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one", 10: "line ten" }));
            const out = run("git add -p");
            expect(out).toEqual([OPEN_PATCH_MARKER]);
            const session = repo.getPatchSession();
            expect(session?.mode).toBe("add");
            expect(session?.command).toBe("git add -p");
            expect(session?.files.map(f => f.path)).toEqual(["notes.txt"]);
            expect(session?.files[0]!.hunks).toHaveLength(2);
        });

        it("stages only the hunks answered with y, and prints the session as Git would", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one", 10: "line ten" }));
            run("git add -p");
            const { transcript, applied } = repo.finishPatchSession(["y", "n"]);

            expect(applied).toBe(true);
            expect(repo.getIndex()["notes.txt"]).toBe(edit(TEN, { 1: "line one" }));
            expect(fs.getFileContents("/notes.txt")).toBe(edit(TEN, { 1: "line one", 10: "line ten" }));
            expect(transcript[0]).toBe("diff --git a/notes.txt b/notes.txt");
            expect(transcript).toContain("@@ -1,4 +1,4 @@");
            expect(transcript).toContain("(1/2) Stage this hunk [y,n,q,a,d,j,J,g,/,e,?]? y");
            expect(transcript).toContain("(2/2) Stage this hunk [y,n,q,a,d,K,g,/,e,?]? n");
            expect(transcript[transcript.length - 1]).toBe("");
            expect(repo.getPatchSession()).toBeNull();
        });

        it("changes nothing when the picker is cancelled (q at the first prompt)", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one" }));
            run("git add -p");
            const { transcript, applied } = repo.finishPatchSession(["q"]);
            expect(applied).toBe(false);
            expect(repo.getIndex()["notes.txt"]).toBe(TEN);
            expect(transcript).toContain("(1/1) Stage this hunk [y,n,q,a,d,e,?]? q");
        });

        it("splits a hunk into one hunk per run of changes", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 2: "two", 5: "five" }));
            run("git add -p");
            const [hunk] = repo.getPatchSession()!.files[0]!.hunks;
            expect(splittableInto(hunk!)).toBe(2);
            const parts = splitHunk(hunk!);
            expect(parts.map(p => [p.oldStart, p.oldCount, p.newStart, p.newCount])).toEqual([
                [1, 4, 1, 4],
                [3, 6, 3, 6],
            ]);

            const { transcript } = repo.finishPatchSession(["s", "n", "y"]);
            expect(transcript).toContain("Split into 2 hunks.");
            expect(repo.getIndex()["notes.txt"]).toBe(edit(TEN, { 5: "five" }));
        });

        it("says so when there is nothing to stage, and ignores untracked files", () => {
            fs.writeFile("/new.txt", "untracked\n");
            expect(run("git add -p")).toEqual(["No changes."]);
            expect(repo.getPatchSession()).toBeNull();
        });

        it("limits the session to a pathspec", () => {
            fs.writeFile("/other.txt", "a\n");
            run("git add other.txt");
            run('git commit -m "other"');
            fs.writeFile("/other.txt", "b\n");
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one" }));
            run("git add -p other.txt");
            expect(repo.getPatchSession()?.files.map(f => f.path)).toEqual(["other.txt"]);
        });

        it("offers a deleted file as one deletion", () => {
            fs.delete("/notes.txt");
            run("git add -p");
            const { transcript } = repo.finishPatchSession(["y"]);
            expect(transcript).toContain("deleted file mode 100644");
            expect(transcript).toContain("(1/1) Stage deletion [y,n,q,a,d,?]? y");
            expect("notes.txt" in repo.getIndex()).toBe(false);
        });

        it("keeps a quoted path quoted in the command it remembers", () => {
            fs.writeFile("/my notes.txt", "a\n");
            run('git add "my notes.txt"');
            run('git commit -m "spaced"');
            fs.writeFile("/my notes.txt", "b\n");
            run('git add -p "my notes.txt"');
            const command = repo.getPatchSession()!.command;
            expect(command).toBe("git add -p 'my notes.txt'");
            expect(splitCommandRespectingQuotes(command)).toEqual(["git", "add", "-p", "my notes.txt"]);
        });

        it("rejects --dry-run, and git add -i still needs a terminal", () => {
            expect(run("git add -p -n")).toEqual([
                "fatal: options '--dry-run' and '--interactive/--patch' cannot be used together",
            ]);
            expect(run("git add -i")[0]).toMatch(/needs a real terminal/);
        });
    });

    describe("git reset -p", () => {
        beforeEach(() => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one", 10: "line ten" }));
            run("git add notes.txt");
        });

        it("unstages the hunks answered with y and leaves the working tree alone", () => {
            expect(run("git reset -p")).toEqual([OPEN_PATCH_MARKER]);
            const { transcript } = repo.finishPatchSession(["n", "y"]);
            expect(transcript).toContain("(1/2) Unstage this hunk [y,n,q,a,d,j,J,g,/,e,?]? n");
            expect(repo.getIndex()["notes.txt"]).toBe(edit(TEN, { 1: "line one" }));
            expect(fs.getFileContents("/notes.txt")).toBe(edit(TEN, { 1: "line one", 10: "line ten" }));
        });

        it("accepts HEAD and paths, but not a reset mode", () => {
            expect(run("git reset -p HEAD -- notes.txt")).toEqual([OPEN_PATCH_MARKER]);
            repo.finishPatchSession(["q"]);
            expect(run("git reset --hard -p")).toEqual([
                "fatal: options '--patch' and '--{hard,mixed,soft}' cannot be used together",
            ]);
        });

        it("explains that another commit is not available, after checking it exists", () => {
            expect(run("git reset -p nope -- notes.txt")).toEqual(["fatal: Failed to resolve 'nope' as a valid tree."]);
            run('git commit -m "two"');
            expect(run("git reset -p HEAD~1")[0]).toMatch(/^error: 'git reset -p HEAD~1' is not available here/);
        });
    });

    describe("git restore -p", () => {
        it("discards the picked hunks from the working tree", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one", 10: "line ten" }));
            expect(run("git restore -p")).toEqual([OPEN_PATCH_MARKER]);
            const { transcript } = repo.finishPatchSession(["y", "n"]);
            expect(transcript).toContain("(1/2) Discard this hunk from worktree [y,n,q,a,d,j,J,g,/,e,?]? y");
            expect(fs.getFileContents("/notes.txt")).toBe(edit(TEN, { 10: "line ten" }));
            expect(repo.getIndex()["notes.txt"]).toBe(TEN);
        });

        it("with --staged asks the reset questions", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one" }));
            run("git add notes.txt");
            run("git restore -p --staged");
            expect(repo.getPatchSession()?.mode).toBe("reset");
        });

        it("compares against HEAD with --source=HEAD", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one" }));
            run("git add notes.txt");
            // Nothing differs between the index and the working tree, but HEAD does.
            expect(run("git restore -p")).toEqual(["No changes."]);
            expect(run("git restore -p --source=HEAD")).toEqual([OPEN_PATCH_MARKER]);
            repo.finishPatchSession(["y"]);
            expect(fs.getFileContents("/notes.txt")).toBe(TEN);
        });

        it("leaves out the variants that ask different questions", () => {
            fs.writeFile("/notes.txt", edit(TEN, { 1: "line one" }));
            expect(run("git restore -p --staged --worktree")[0]).toMatch(/is not available here/);
            run('git commit -am "two"');
            expect(run("git restore -p --source=HEAD~1")[0]).toMatch(/is not available here/);
            expect(run("git restore -p --source=nope")).toEqual(["fatal: could not resolve nope"]);
        });
    });

    it("reports unmerged paths the way Git's index refresh does", () => {
        fs.writeFile("/notes.txt", edit(TEN, { 1: "main" }));
        run('git commit -am "main"');
        run("git switch -c topic HEAD~1");
        fs.writeFile("/notes.txt", edit(TEN, { 1: "topic" }));
        run('git commit -am "topic"');
        run("git switch main");
        run("git merge topic");
        expect(repo.getUnmergedPaths()).toEqual(["notes.txt"]);
        expect(run("git add -p")).toEqual(["notes.txt: needs merge"]);
    });
});

describe("answersFor", () => {
    it("types what a terminal session would have: s before a split hunk, q once nothing else is decided", () => {
        expect(answersFor([["use", "skip"]])).toEqual(["y", "n"]);
        expect(answersFor([["use", "undecided", "undecided"]])).toEqual(["y", "q"]);
        expect(answersFor([["undecided", "use"]])).toEqual(["n", "y"]);
        expect(answersFor([[["skip", "use"]], ["use"]])).toEqual(["s", "n", "y", "y"]);
        expect(answersFor([["undecided"], ["undecided"]])).toEqual(["q"]);
    });

    it("round-trips through the session: the dialog's picks are what ends up staged", () => {
        const before = TEN + TEN;
        const after = edit(before, { 2: "two", 5: "five", 18: "eighteen" });
        const file = filePatch("notes.txt", before, after)!;
        expect(file.hunks).toHaveLength(2);

        const answers = answersFor([[["use", "skip"], "use"]]);
        const { results } = runPatchSession("add", [file], answers);
        expect(results).toEqual([{ path: "notes.txt", content: edit(before, { 2: "two", 18: "eighteen" }) }]);
    });
});
