import { describe, expect, it } from "vitest";
import { hasExample, parseCommand, plainCommand, splitCode, stripCode } from "~/lib/rescue/commands";
import { lineTone } from "~/components/rescue/GitSays";

describe("example values in commands", () => {
    it("splits a command into plain and example parts", () => {
        expect(parseCommand("git revert {a1b2c3d}")).toEqual([
            { text: "git revert ", example: false },
            { text: "a1b2c3d", example: true },
        ]);
        expect(parseCommand("git restore --source={a1b2c3d}~1 {index.html}")).toEqual([
            { text: "git restore --source=", example: false },
            { text: "a1b2c3d", example: true },
            { text: "~1 ", example: false },
            { text: "index.html", example: true },
        ]);
    });

    it("leaves a command without examples in one piece", () => {
        expect(parseCommand("git merge --abort")).toEqual([{ text: "git merge --abort", example: false }]);
        expect(hasExample("git merge --abort")).toBe(false);
    });

    it("copies the command with example values but without braces", () => {
        expect(plainCommand('echo "{.env}" >> .gitignore')).toBe('echo ".env" >> .gitignore');
        expect(plainCommand("git branch {feature/login} {cdc3c7a}")).toBe("git branch feature/login cdc3c7a");
        expect(hasExample("git rebase -i HEAD~{3}")).toBe(true);
    });
});

describe("Git output colours", () => {
    it("marks what went wrong", () => {
        expect(lineTone("fatal: not a git repository (or any of the parent directories): .git")).toBe("error");
        expect(lineTone("error: failed to push some refs to 'github.com:me/app.git'")).toBe("error");
        expect(lineTone(" ! [rejected]        main -> main (fetch first)")).toBe("error");
        expect(lineTone("CONFLICT (content): Merge conflict in index.html")).toBe("error");
        expect(lineTone("Automatic merge failed; fix conflicts and then commit the result.")).toBe("error");
        expect(lineTone("*** Please tell me who you are.")).toBe("error");
    });

    it("dims Git's hints and leaves the rest plain", () => {
        expect(lineTone("hint: Updates were rejected because the remote contains work that you do not")).toBe("hint");
        expect(lineTone("HEAD is now at c4fc956 Initial commit")).toBe("plain");
        expect(lineTone("")).toBe("plain");
        // "error" inside a sentence is not Git reporting an error.
        expect(lineTone("Switched to a new branch 'error-page'")).toBe("plain");
    });
});

describe("inline code in prose", () => {
    it("splits prose at backticks", () => {
        expect(splitCode("Use `git stash -u` for untracked files.")).toEqual([
            { text: "Use ", code: false },
            { text: "git stash -u", code: true },
            { text: " for untracked files.", code: false },
        ]);
        expect(splitCode("`--amend` first")).toEqual([
            { text: "--amend", code: true },
            { text: " first", code: false },
        ]);
        expect(splitCode("no code here")).toEqual([{ text: "no code here", code: false }]);
    });

    it("drops the marks where code cannot be shown", () => {
        expect(stripCode("Undo it with `git revert`, safely.")).toBe("Undo it with git revert, safely.");
    });
});
