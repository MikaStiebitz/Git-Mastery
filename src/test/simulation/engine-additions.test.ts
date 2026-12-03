import { beforeEach, describe, expect, it } from "vitest";
import { CommandProcessor } from "~/models/CommandProcessor";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository, serverKey } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";

/**
 * What the colleague simulation needed from the Git engine: GitHub-style branch protection, push
 * refspecs with HEAD, the `push.default=simple` check, and remotes that behave like settings on
 * top of a server that outlives them. Each is checked against what real Git (2.47) prints.
 */

let fs: FileSystem;
let repo: GitRepository;
let shell: CommandProcessor;

function run(command: string): string[] {
    return shell.processCommand(command);
}

beforeEach(() => {
    fs = new FileSystem();
    repo = new GitRepository(fs);
    shell = new CommandProcessor(fs, repo, new ProgressManager());
    fs.writeFile("/README.md", "# shop\n");
    repo.init();
    repo.addRemote("origin", "https://github.com/lumo/shop.git");
    repo.addFile("README.md");
    repo.commit("Initial commit");
    run("git push -u origin main");
});

function commitFile(path: string, content: string, message: string) {
    fs.writeFile(`/${path}`, content);
    repo.addFile(path);
    repo.commit(message);
}

describe("protected branches on the server", () => {
    beforeEach(() => {
        repo.protectRemoteBranch("origin", "main");
        commitFile("a.txt", "a\n", "Add a");
    });

    it("declines a direct push the way GitHub does, and leaves the server alone", () => {
        const before = repo.getRemoteBranches("origin").main;
        const output = run("git push");
        expect(output.join("\n")).toMatch(/GH006: Protected branch update failed for refs\/heads\/main/);
        expect(output.join("\n")).toMatch(/\[remote rejected\] main -> main \(protected branch hook declined\)/);
        expect(repo.getRemoteBranches("origin").main).toBe(before);
    });

    it("declines a force push and a delete too", () => {
        const before = repo.getRemoteBranches("origin").main;
        expect(run("git push --force").join("\n")).toMatch(/protected branch hook declined/);
        expect(run("git push origin --delete main").join("\n")).toMatch(/protected branch hook declined/);
        expect(repo.getRemoteBranches("origin").main).toBe(before);
    });

    it("still takes the same commits on another branch", () => {
        run("git push origin HEAD:fix/a");
        expect(repo.getRemoteBranches("origin")["fix/a"]).toBe(repo.getHeadCommitId());
    });
});

describe("push refspecs with HEAD", () => {
    it("`git push origin HEAD` pushes the current branch under its own name", () => {
        run("git switch -c feature/x");
        commitFile("x.txt", "x\n", "Add x");
        run("git push origin HEAD");
        expect(repo.getRemoteBranches("origin")["feature/x"]).toBe(repo.getHeadCommitId());
    });

    it("`git push -u origin HEAD` also sets the upstream", () => {
        run("git switch -c feature/y");
        commitFile("y.txt", "y\n", "Add y");
        run("git push -u origin HEAD");
        expect(repo.getUpstream("feature/y")).toEqual({ remote: "origin", branch: "feature/y" });
    });
});

describe("push.default=simple", () => {
    it("refuses a bare push when the upstream has another name, and says how to push", () => {
        run("git switch -c fix/form");
        run("git branch -u origin/main");
        commitFile("form.txt", "form\n", "Fix form");
        const before = repo.getRemoteBranches("origin").main;
        const output = run("git push").join("\n");
        expect(output).toMatch(/fatal: The upstream branch of your current branch does not match/);
        expect(output).toContain("git push origin HEAD:main");
        expect(output).toContain("git push origin HEAD");
        expect(repo.getRemoteBranches("origin").main).toBe(before);
    });
});

describe("a bare push that Git refuses sends nothing", () => {
    it("`--follow-tags` leaves the tags home when the upstream has another name", () => {
        run("git switch -c fix/form");
        run("git branch -u origin/main");
        run("git tag v1.0.0");
        expect(run("git push --follow-tags").join("\n")).toMatch(/does not match/);
        expect(repo.getRemoteTags("origin")).toEqual({});
    });

    it("`--follow-tags` leaves the tags home when there is no upstream", () => {
        run("git switch -c feature/z");
        run("git tag v2.0.0");
        expect(run("git push --follow-tags").join("\n")).toMatch(/has no upstream branch/);
        expect(repo.getRemoteTags("origin")).toEqual({});
    });

    it("`--tags` alone still pushes only the tags", () => {
        run("git switch -c feature/t");
        run("git tag v3.0.0");
        run("git push --tags");
        expect(Object.keys(repo.getRemoteTags("origin"))).toEqual(["v3.0.0"]);
    });
});

describe("tags travel with the branches", () => {
    it("sends no tag when a refspec matches nothing (`--tags` and `--follow-tags`)", () => {
        run("git tag -a v1.0.0 -m 'Release 1.0.0'");
        for (const flag of ["--tags", "--follow-tags"]) {
            const output = run(`git push ${flag} origin nosuch`).join("\n");
            expect(output, flag).toContain("error: src refspec nosuch does not match any");
            expect(repo.getRemoteTags("origin"), flag).toEqual({});
        }
    });

    it("sends no branch either when a later refspec matches nothing", () => {
        const before = repo.getRemoteBranches("origin").main;
        commitFile("a.txt", "a\n", "Add a");
        run("git tag v1.0.0");
        expect(run("git push origin main v1.0.0 nosuch").join("\n")).toContain("src refspec nosuch does not match any");
        expect(repo.getRemoteBranches("origin").main).toBe(before);
        expect(repo.getRemoteTags("origin")).toEqual({});
    });

    it("`--follow-tags` sends the annotated tags in the pushed history, after the branch", () => {
        commitFile("a.txt", "a\n", "Add a");
        run("git tag -a v1.1.0 -m 'Release 1.1.0'");
        run("git tag local-note");
        run("git switch -c side");
        commitFile("b.txt", "b\n", "Add b");
        run("git tag -a v9.0.0 -m 'Not on main'");
        run("git switch main");

        const output = run("git push --follow-tags");
        expect(Object.keys(repo.getRemoteTags("origin"))).toEqual(["v1.1.0"]);
        const table = output.slice(output.findIndex(line => line.startsWith("To ")) + 1);
        expect(table[0]).toMatch(/main -> main$/);
        expect(table[1]).toBe(" * [new tag]         v1.1.0 -> v1.1.0");
    });

    it("`--follow-tags` also sends an annotated tag on a commit the server already has", () => {
        run("git tag -a v1.0.0 -m 'Release 1.0.0'");
        expect(run("git push --follow-tags").join("\n")).toContain("[new tag]         v1.0.0 -> v1.0.0");
        expect(Object.keys(repo.getRemoteTags("origin"))).toEqual(["v1.0.0"]);
    });

    it("`--tags` with a branch sends the branch and every tag", () => {
        commitFile("a.txt", "a\n", "Add a");
        run("git tag v1.0.0");
        run("git tag -a v1.1.0 -m 'Release 1.1.0'");
        run("git push --tags origin main");
        expect(repo.getRemoteBranches("origin").main).toBe(repo.getHeadCommitId());
        expect(Object.keys(repo.getRemoteTags("origin"))).toEqual(["v1.0.0", "v1.1.0"]);
    });
});

describe("remotes are settings, servers outlive them", () => {
    it("`git remote remove` and adding the same URL back finds the server as it was", () => {
        const pushed = repo.getRemoteBranches("origin").main;
        run("git remote remove origin");
        expect(repo.getRemoteBranches("origin")).toEqual({});
        run("git remote add origin https://github.com/lumo/shop.git");
        run("git fetch origin");
        expect(repo.getRemoteBranches("origin").main).toBe(pushed);
        expect(repo.getRemoteTrackingRefs()["origin/main"]).toBe(pushed);
    });

    it("a different URL is a different, empty server", () => {
        run("git remote remove origin");
        run("git remote add origin https://github.com/someone-else/shop.git");
        expect(repo.getRemoteBranches("origin")).toEqual({});
    });

    it("a second name for the same URL reaches the same server, protection included", () => {
        repo.protectRemoteBranch("origin", "main");
        commitFile("a.txt", "a\n", "Add a");
        run("git remote add github https://github.com/lumo/shop.git");
        expect(repo.getRemoteBranches("github")).toEqual(repo.getRemoteBranches("origin"));
        const before = repo.getRemoteBranches("origin").main;
        expect(run("git push github main").join("\n")).toMatch(/protected branch hook declined/);
        expect(repo.getRemoteBranches("origin").main).toBe(before);
    });

    it("renaming a remote and adding the old name back keeps one server", () => {
        repo.protectRemoteBranch("origin", "main");
        commitFile("a.txt", "a\n", "Add a");
        run("git remote rename origin old");
        run("git remote add origin https://github.com/lumo/shop.git");
        expect(run("git push origin main").join("\n")).toMatch(/protected branch hook declined/);
        expect(repo.isRemoteBranchProtected("old", "main")).toBe(true);
    });

    it("`git remote set-url` points the name at the other server", () => {
        const pushed = repo.getRemoteBranches("origin").main;
        run("git remote set-url origin https://github.com/someone-else/shop.git");
        expect(repo.getRemoteBranches("origin")).toEqual({});
        run("git remote set-url origin https://github.com/lumo/shop.git");
        expect(repo.getRemoteBranches("origin").main).toBe(pushed);
    });

    it("knows GitHub's HTTPS and SSH addresses as one repository", () => {
        const key = serverKey("https://github.com/lumo/shop.git");
        for (const url of [
            "https://github.com/lumo/shop",
            "https://github.com/lumo/shop/",
            "https://GitHub.com/lumo/shop.git",
            "https://user@github.com:443/lumo/shop.git",
            "git@github.com:lumo/shop.git",
            "ssh://git@github.com/lumo/shop.git",
            "ssh://git@github.com:22/lumo/shop",
        ]) {
            expect(serverKey(url), url).toBe(key);
        }
        expect(serverKey("git@github.com:lumo/other.git")).not.toBe(key);
        expect(serverKey("https://gitlab.com/lumo/shop.git")).not.toBe(key);
        // The path keeps its case: on most hosts `Lumo/Shop` is another repository.
        expect(serverKey("https://github.com/Lumo/Shop.git")).not.toBe(key);
    });

    it("`git remote set-url` to the SSH address keeps the server, and pushes land on it", () => {
        const pushed = repo.getRemoteBranches("origin").main;
        run("git remote set-url origin git@github.com:lumo/shop.git");
        expect(repo.getRemoteBranches("origin").main).toBe(pushed);
        commitFile("a.txt", "a\n", "Add a");
        run("git push");
        expect(repo.getServerBranches("https://github.com/lumo/shop.git").main).toBe(repo.getHeadCommitId());
    });

    it("lands a teammate's push on the server by its URL, whatever this machine calls it", () => {
        run("git remote rename origin gh");
        repo.setRemoteCommits("main", [{ id: "t1", message: "Hotfix", files: { "fix.txt": "fix\n" } }], {
            url: "git@github.com:lumo/shop.git",
        });
        const tip = repo.getServerBranches("https://github.com/lumo/shop.git").main!;
        expect(repo.getCommit(tip)?.message).toBe("Hotfix");
        expect(repo.getRemoteBranches("gh").main).toBe(tip);
        run("git fetch gh");
        expect(repo.getRemoteTrackingRefs()["gh/main"]).toBe(tip);
    });

    it("keeps the protection with the server", () => {
        repo.protectRemoteBranch("origin", "main");
        run("git remote remove origin");
        run("git remote add origin https://github.com/lumo/shop.git");
        expect(repo.isRemoteBranchProtected("origin", "main")).toBe(true);
    });
});

describe("helpers the cases read", () => {
    it("matches .gitignore rules without a working tree", () => {
        const rules = "# secrets\n.env\nlogs/\n*.log\n!keep.log\n";
        expect(GitRepository.ignoreFileMatches(rules, ".env")).toBe(true);
        expect(GitRepository.ignoreFileMatches(rules, "logs/today.txt")).toBe(true);
        expect(GitRepository.ignoreFileMatches(rules, "debug.log")).toBe(true);
        expect(GitRepository.ignoreFileMatches(rules, "keep.log")).toBe(false);
        expect(GitRepository.ignoreFileMatches(rules, "src/env.ts")).toBe(false);
    });

    it("reads the server's tags", () => {
        run("git tag v1.0.0");
        run("git push origin v1.0.0");
        expect(repo.getRemoteTags("origin")).toEqual({ "v1.0.0": repo.getHeadCommitId() });
    });

    it("lets a teammate's commit carry its real author", () => {
        repo.setRemoteCommits("main", [
            {
                id: "t1",
                message: "Hotfix checkout",
                files: { "checkout.js": "fixed\n" },
                author: { name: "Jonas Weber", email: "jonas@lumo.dev" },
            },
        ]);
        run("git fetch");
        const tip = repo.getRemoteTrackingRefs()["origin/main"]!;
        expect(repo.getCommit(tip)?.author).toBe("Jonas Weber");
    });
});

describe("concluding a merge", () => {
    it("`git commit --no-edit` takes the prepared merge message instead of asking for one", () => {
        run("git switch -c feature/a");
        commitFile("a.txt", "a\n", "Add a");
        run("git switch main");
        commitFile("b.txt", "b\n", "Add b");
        run("git merge --no-commit feature/a");
        expect(repo.isMerging()).toBe(true);
        run("git commit --no-edit");
        expect(repo.isMerging()).toBe(false);
        expect(repo.getCommit(repo.getHeadCommitId()!)?.message).toBe("Merge branch 'feature/a'");
    });
});

describe("`git switch -C` on the branch that is checked out", () => {
    let first: string;
    beforeEach(() => {
        first = repo.getHeadCommitId()!;
        commitFile("a.txt", "a\n", "Add a");
    });

    it("moves the branch and the files to the start point, like a hard reset", () => {
        const output = run(`git switch -C main ${first}`);
        expect(output.join("\n")).toContain("Switched to and reset branch 'main'");
        expect(repo.getHeadCommitId()).toBe(first);
        expect(fs.getFileContents("/a.txt")).toBeNull();
        expect(repo.statusEntries()).toEqual([]);
    });

    it("still refuses when a local change would be overwritten, and leaves the branch where it was", () => {
        const tip = repo.getHeadCommitId();
        fs.writeFile("/a.txt", "changed\n");
        const output = run(`git checkout -B main ${first}`);
        expect(output.join("\n")).toMatch(/would be overwritten by checkout:\n\ta\.txt/);
        expect(repo.getHeadCommitId()).toBe(tip);
        expect(fs.getFileContents("/a.txt")).toBe("changed\n");
    });
});
