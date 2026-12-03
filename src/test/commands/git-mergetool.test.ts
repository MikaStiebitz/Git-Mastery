import { describe, it, expect, beforeEach } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import {
    OPEN_MERGETOOL_MARKER,
    currentMergetoolPath,
    mergetoolAborted,
    mergetoolResolved,
} from "~/commands/git/MergetoolCommand";
import { applyResolutions, parseConflicts } from "~/models/git/conflicts";

describe("git mergetool", () => {
    let fs: FileSystem;
    let repo: GitRepository;
    let cp: CommandProcessor;
    const run = (command: string) => cp.processCommand(command);

    /** Two files changed on both sides, and one deleted on main but changed on topic. */
    const conflictedMerge = () => {
        fs.writeFile("/a.txt", "a\nshared\n");
        fs.writeFile("/b.txt", "b\nshared\n");
        fs.writeFile("/gone.txt", "keep?\n");
        run("git add .");
        run('git commit -m "base"');
        run("git switch -c topic");
        fs.writeFile("/a.txt", "a\ntopic\n");
        fs.writeFile("/b.txt", "b\ntopic\n");
        fs.writeFile("/gone.txt", "changed on topic\n");
        run('git commit -am "topic"');
        run("git switch main");
        fs.writeFile("/a.txt", "a\nmain\n");
        fs.writeFile("/b.txt", "b\nmain\n");
        run("git rm -q gone.txt");
        run('git commit -am "main"');
        run("git merge topic");
    };

    beforeEach(() => {
        fs = new FileSystem();
        repo = new GitRepository(fs);
        cp = new CommandProcessor(fs, repo, new ProgressManager(), "/");
        run("git init");
    });

    it("has nothing to do without conflicts", () => {
        fs.writeFile("/a.txt", "a\n");
        run("git add a.txt");
        run('git commit -m "a"');
        expect(run("git mergetool")).toEqual(["No files need merging"]);
    });

    it("lists the unmerged files and opens the first text conflict", () => {
        conflictedMerge();
        expect(repo.getUnmergedPaths()).toEqual(["a.txt", "b.txt", "gone.txt"]);
        expect(run("git mergetool")).toEqual([
            "Merging:",
            "a.txt",
            "b.txt",
            "gone.txt",
            "",
            "Normal merge conflict for 'a.txt':",
            "  {local}: modified file",
            "  {remote}: modified file",
            `${OPEN_MERGETOOL_MARKER}a.txt`,
        ]);
        expect(currentMergetoolPath(repo)).toBe("a.txt");
    });

    it("stages each file saved resolved and moves on, then reports the deleted one", () => {
        conflictedMerge();
        run("git mergetool");

        const resolve = (path: string) => {
            const file = parseConflicts(fs.getFileContents(`/${path}`)!);
            fs.writeFile(`/${path}`, applyResolutions(file, ["theirs"]));
            return mergetoolResolved(repo);
        };

        expect(resolve("a.txt")).toEqual([
            "",
            "Normal merge conflict for 'b.txt':",
            "  {local}: modified file",
            "  {remote}: modified file",
            `${OPEN_MERGETOOL_MARKER}b.txt`,
        ]);
        expect(repo.getUnmergedPaths()).toEqual(["b.txt", "gone.txt"]);
        expect(repo.getIndex()["a.txt"]).toBe("a\ntopic\n");

        const last = resolve("b.txt");
        expect(last.slice(0, 4)).toEqual([
            "",
            "Deleted merge conflict for 'gone.txt':",
            "  {local}: deleted",
            "  {remote}: modified file",
        ]);
        expect(last[4]).toMatch(/^hint: Keep the file with 'git add gone.txt', or delete it with 'git rm gone.txt'\.$/);
        expect(last.some(line => line.startsWith(OPEN_MERGETOOL_MARKER))).toBe(false);
        expect(currentMergetoolPath(repo)).toBeNull();
        expect(repo.getUnmergedPaths()).toEqual(["gone.txt"]);
    });

    it("gives up on the file when the tool is closed without saving", () => {
        conflictedMerge();
        run("git mergetool b.txt");
        expect(currentMergetoolPath(repo)).toBe("b.txt");
        expect(mergetoolAborted(repo)).toEqual(["b.txt seems unchanged.", "merge of b.txt failed"]);
        expect(currentMergetoolPath(repo)).toBeNull();
        expect(repo.getUnmergedPaths()).toContain("b.txt");
    });

    it("skips files resolved some other way in the meantime", () => {
        conflictedMerge();
        run("git mergetool a.txt b.txt");
        run("git checkout --theirs b.txt");
        run("git add b.txt");
        fs.writeFile("/a.txt", "a\nboth\n");
        expect(mergetoolResolved(repo)).toEqual([]);
        expect(currentMergetoolPath(repo)).toBeNull();
    });

    it("says no files need merging when the pathspec reaches none", () => {
        conflictedMerge();
        expect(run("git mergetool nothing.txt")).toEqual(["No files need merging"]);
    });

    it("forgets a run when the repository is reset", () => {
        conflictedMerge();
        run("git mergetool");
        repo.reset();
        expect(currentMergetoolPath(repo)).toBeNull();
    });
});
