import { beforeEach, describe, expect, it } from "vitest";
import { CommandProcessor } from "~/models/CommandProcessor";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";

/** `git diff --diff-filter`, mostly as people use it in a conflict: list only the unmerged paths. */
describe("git diff --diff-filter", () => {
    let fs: FileSystem;
    let run: (command: string) => string[];

    beforeEach(() => {
        fs = new FileSystem();
        const processor = new CommandProcessor(fs, new GitRepository(fs), new ProgressManager(), "/");
        run = command => processor.processCommand(command);

        run("git init");
        fs.writeFile("/page.html", "<h1>Hello</h1>\n");
        fs.writeFile("/notes.txt", "one\n");
        run("git add .");
        run("git commit -m 'Base'");

        run("git switch -c feature");
        fs.writeFile("/page.html", "<h1>Hi there</h1>\n");
        run("git commit -am 'Feature heading'");

        run("git switch main");
        fs.writeFile("/page.html", "<h1>Welcome</h1>\n");
        run("git commit -am 'Main heading'");
        expect(run("git merge feature").join("\n")).toContain("CONFLICT");

        // An ordinary unstaged change next to the conflict.
        fs.writeFile("/notes.txt", "one\ntwo\n");
    });

    it("lists only the conflicted paths with U", () => {
        expect(run("git diff --name-only --diff-filter=U")).toEqual(["page.html"]);
        expect(run("git diff --name-status --diff-filter=U")).toEqual(["U\tpage.html"]);
    });

    it("filters every output format, not just the name lists", () => {
        const patch = run("git diff --diff-filter=U").join("\n");
        expect(patch).toContain("diff --cc page.html");
        expect(patch).not.toContain("notes.txt");

        // As in Git: without the conflict entry, the change against our side stays.
        expect(run("git diff --numstat --diff-filter=u")).toEqual(["1\t0\tnotes.txt", "4\t0\tpage.html"]);
        expect(run("git diff --diff-filter=D")).toEqual([]);
    });

    it("prints nothing, not a hint, when the filter leaves nothing, and rejects unknown letters", () => {
        run("git merge --abort");
        expect(run("git diff --name-only --diff-filter=U")).toEqual([]);
        expect(run("git diff --cached --name-only --diff-filter=U")).toEqual([]);
        expect(run("git diff --name-only --diff-filter=Z")).toEqual([
            "error: unknown change class 'Z' in --diff-filter=Z",
        ]);
    });

    it("leaves a status out with a lower-case letter, and keeps everything without the flag", () => {
        expect(run("git diff --name-only --diff-filter=u")).toEqual(["notes.txt", "page.html"]);
        expect(run("git diff --name-only --diff-filter=M")).toEqual(["notes.txt", "page.html"]);
        expect(run("git diff --name-only")).toEqual(["notes.txt", "page.html", "page.html"]);
    });
});
