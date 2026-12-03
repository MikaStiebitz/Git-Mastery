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

    it("leaves a status out with a lower-case letter, and keeps everything without the flag", () => {
        expect(run("git diff --name-only --diff-filter=u")).toEqual(["notes.txt", "page.html"]);
        expect(run("git diff --name-only --diff-filter=M")).toEqual(["notes.txt", "page.html"]);
        expect(run("git diff --name-only")).toEqual(["notes.txt", "page.html", "page.html"]);
    });
});
