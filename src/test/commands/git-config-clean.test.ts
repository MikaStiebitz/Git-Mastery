import { describe, it, expect, beforeEach } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import { didCommandFail } from "~/models/commandOutcome";

/** Expectations are what Git 2.43 prints for the same commands. */
describe("git config", () => {
    let fs: FileSystem;
    let git: GitRepository;
    let cp: CommandProcessor;
    const run = (command: string) => cp.processCommand(command);

    beforeEach(() => {
        fs = new FileSystem();
        git = new GitRepository(fs);
        cp = new CommandProcessor(fs, git, new ProgressManager());
    });

    it("needs a repository for local settings, but not for global ones", () => {
        expect(run('git config user.name "Ada"')).toEqual(["fatal: not in a git directory"]);
        expect(run('git config --global user.name "Ada Lovelace"')).toEqual([]);
        expect(run("git config user.name")).toEqual(["Ada Lovelace"]);
        expect(run("git config --list")).toEqual(["user.name=Ada Lovelace"]);
    });

    it("rejects keys without a section and prints nothing for unset keys", () => {
        expect(run("git config foo")).toEqual(["error: key does not contain a section: foo"]);
        expect(didCommandFail(run("git config foo"), "git config foo")).toBe(true);
        expect(run("git config user.email")).toEqual([]);
    });

    it("lets a local value win over the global one and writes .git/config", () => {
        run("git init");
        run('git config --global user.name "Ada Lovelace"');
        run("git config user.email ada@example.com");
        expect(run("git config --list")).toEqual([
            "user.name=Ada Lovelace",
            "core.repositoryformatversion=0",
            "core.filemode=true",
            "core.bare=false",
            "core.logallrefupdates=true",
            "user.email=ada@example.com",
        ]);
        expect(fs.getFileContents("/.git/config")).toBe(
            "[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n\tlogallrefupdates = true\n" +
                "[user]\n\temail = ada@example.com\n",
        );
        run("git config user.name Grace");
        expect(run("git config User.Name")).toEqual(["Grace"]);
        expect(run("git config --global user.name")).toEqual(["Ada Lovelace"]);
        run("git config --unset user.name");
        expect(run("git config user.name")).toEqual(["Ada Lovelace"]);
    });

    it("signs new commits with the configured name and email", () => {
        run("git init");
        run('git config --global user.name "Ada Lovelace"');
        run("git config --global user.email ada@example.com");
        fs.writeFile("/a.txt", "a");
        run("git add a.txt");
        run('git commit -m "First"');
        expect(run("git log --format=%an\\ %ae")).toEqual(["Ada Lovelace ada@example.com"]);
    });

    it("keeps global settings across a repository reset, but not local ones", () => {
        run("git init");
        run('git config --global user.name "Ada"');
        run("git config user.email local@example.com");
        git.reset();
        run("git init");
        expect(run("git config user.name")).toEqual(["Ada"]);
        expect(run("git config user.email")).toEqual([]);
    });

    it("warns when an unquoted value with spaces would be cut short", () => {
        const output = run("git config --global user.name Ada Lovelace");
        expect(output[0]).toContain('Only "Ada" was saved');
        expect(run("git config user.name")).toEqual(["Ada"]);
    });

    it("understands the Git 2.46 subcommands", () => {
        run("git init");
        expect(run("git config set --global user.name Ada")).toEqual([]);
        expect(run("git config get user.name")).toEqual(["Ada"]);
        expect(run("git config list --global")).toEqual(["user.name=Ada"]);
        run("git config unset --global user.name");
        expect(run("git config get user.name")).toEqual([]);
    });

    it("runs aliases as the command they stand for", () => {
        run("git init");
        run("git config --global alias.st status");
        run('git config --global alias.lg "log --oneline"');
        fs.writeFile("/a.txt", "a");
        expect(run("git st")).toEqual(run("git status"));
        run("git add a.txt");
        run('git commit -m "First commit"');
        expect(run("git lg")).toEqual(run("git log --oneline"));
        expect(cp.expandAlias("git st -s")).toBe("git status -s");
        // A built-in command always wins over an alias of the same name.
        run("git config --global alias.status log");
        expect(cp.expandAlias("git status")).toBe("git status");
    });
});

describe("git clean", () => {
    let fs: FileSystem;
    let git: GitRepository;
    let cp: CommandProcessor;
    const run = (command: string) => cp.processCommand(command);

    beforeEach(() => {
        fs = new FileSystem();
        git = new GitRepository(fs);
        cp = new CommandProcessor(fs, git, new ProgressManager());
        run("git init");
        fs.writeFile("/a.txt", "a\n");
        run("git add a.txt");
        run('git commit -m "init"');
        fs.writeFile("/build/x/o.js", "1\n");
        fs.writeFile("/tmp.log", "t\n");
        fs.writeFile("/.env", "s\n");
        fs.writeFile("/.gitignore", ".env\n");
        fs.writeFile("/a.txt", "a\nm\n");
    });

    it("refuses to run without -n or -f", () => {
        const output = run("git clean");
        expect(output[0]).toBe(
            "fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean",
        );
        expect(didCommandFail(output, "git clean")).toBe(true);
    });

    it("previews like Git: directories only with -d, ignored files only with -x or -X", () => {
        expect(run("git clean -n")).toEqual(["Would remove .gitignore", "Would remove tmp.log"]);
        expect(run("git clean -nd")).toEqual([
            "Would remove .gitignore",
            "Would remove build/",
            "Would remove tmp.log",
        ]);
        expect(run("git clean -ndx")).toEqual([
            "Would remove .env",
            "Would remove .gitignore",
            "Would remove build/",
            "Would remove tmp.log",
        ]);
        expect(run("git clean -nX")).toEqual(["Would remove .env"]);
        // A dry run deletes nothing.
        expect(fs.getFileContents("/tmp.log")).toBe("t\n");
    });

    it("removes untracked files, then directories with -d, and never touches tracked files", () => {
        expect(run("git clean -f")).toEqual(["Removing .gitignore", "Removing tmp.log"]);
        expect(run("git status --short")).toEqual([" M a.txt", "?? .env", "?? build/"]);
        // With .gitignore gone, .env is no longer ignored.
        expect(run("git clean -fd")).toEqual(["Removing .env", "Removing build/"]);
        expect(fs.getDirectoryContents("/build")).toBeNull();
        expect(fs.getFileContents("/a.txt")).toBe("a\nm\n");
        expect(run("git clean -n")).toEqual([]);
    });

    it("limits itself to the given paths", () => {
        expect(run("git clean -f tmp.log")).toEqual(["Removing tmp.log"]);
        expect(fs.getFileContents("/.gitignore")).toBe(".env\n");
    });
});

describe("pull.rebase", () => {
    it("makes a plain git pull rebase, like --rebase", () => {
        const fs = new FileSystem();
        const git = new GitRepository(fs);
        const cp = new CommandProcessor(fs, git, new ProgressManager());
        const run = (command: string) => cp.processCommand(command);
        run("git init");
        fs.writeFile("/a.txt", "a\n");
        run("git add a.txt");
        run('git commit -m "base"');
        git.addRemote("origin", "https://github.com/user/repo.git");
        git.setUpstream("main", "origin", "main");
        git.setRemoteCommits("main", [{ id: "r1", message: "remote work", files: { "/b.txt": "b\n" } }]);
        fs.writeFile("/c.txt", "c\n");
        run("git add c.txt");
        run('git commit -m "local work"');
        run("git config --global pull.rebase true");
        expect(run("git pull").at(-1)).toBe("Successfully rebased and updated refs/heads/main.");
        expect(run("git log --format=%s")).toEqual(["local work", "remote work", "base"]);
    });
});
