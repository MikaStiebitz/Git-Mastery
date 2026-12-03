import { describe, expect, it } from "vitest";
import { beginnerExamTasks } from "~/levels/exams/beginner";
import { metGoals, play, solve, startTask, transcript } from "./helpers";

const task = (id: string) => {
    const found = beginnerExamTasks.find(t => t.id === id);
    if (!found) throw new Error(`no task ${id}`);
    return found;
};

describe("beginner exam pool", () => {
    it("has 8 tasks, two per slot 0-3, with unique beginner- ids", () => {
        expect(beginnerExamTasks).toHaveLength(8);
        for (const slot of [0, 1, 2, 3]) {
            expect(
                beginnerExamTasks.filter(t => t.slot === slot),
                `slot ${slot}`,
            ).toHaveLength(2);
        }
        const ids = beginnerExamTasks.map(t => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const t of beginnerExamTasks) {
            expect(t.id).toMatch(/^beginner-[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(t.course).toBe("beginner");
            expect(t.goals.length).toBeGreaterThanOrEqual(2);
            expect(t.goals.length).toBeLessThanOrEqual(4);
            const goalIds = t.goals.map(g => g.id);
            expect(new Set(goalIds).size, t.id).toBe(goalIds.length);
            for (const id of goalIds) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        }
    });

    it("starts every task unsolved", () => {
        for (const t of beginnerExamTasks) {
            expect(startTask(t).isSolved(), t.id).toBe(false);
        }
    });

    it("sets every task up the same way every time", () => {
        for (const t of beginnerExamTasks) {
            const a = startTask(t);
            const b = startTask(t);
            expect(a.gitRepository.getBranches(), t.id).toEqual(b.gitRepository.getBranches());
            expect(metGoals(a), t.id).toEqual(metGoals(b));
            expect(a.gitRepository.statusEntries(), t.id).toEqual(b.gitRepository.statusEntries());
        }
    });
});

describe("beginner-first-commit", () => {
    const firstCommit = task("beginner-first-commit");

    it("starts unsolved, with no repository", () => {
        const session = startTask(firstCommit);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.isInitialized()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is solved by init, add, commit", () => {
        const session = solve(firstCommit, ["git init", "git add .", 'git commit -m "Add portfolio"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved file by file, with the message typed into the commit dialog", () => {
        const session = solve(firstCommit, [
            "git init",
            "git add index.html",
            "git add style.css",
            "git commit",
            { commitMessage: "First version" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with the initial branch named on init and everything staged at once", () => {
        const session = solve(firstCommit, [
            "git init -b main",
            "git status",
            "git add -A",
            'git commit -m "Initial commit"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when the branch is renamed to main after a first commit on master", () => {
        const session = solve(firstCommit, [
            "git init --initial-branch=master",
            "git add index.html style.css",
            'git commit -m "Initial commit"',
            "git branch -m main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the history lives on master", () => {
        const session = solve(firstCommit, ["git init -b master", "git add .", 'git commit -m "Initial commit"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["clean"]);
    });

    it("is not solved by committing all tracked changes when nothing is tracked yet", () => {
        const session = solve(firstCommit, ["git init", 'git commit -am "Initial commit"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["repo"]);
    });

    it("is not solved when only one file is committed", () => {
        const session = solve(firstCommit, ["git init", "git add index.html", 'git commit -m "Add page"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["repo"]);
    });

    it("is not solved while the files are only staged", () => {
        const session = solve(firstCommit, ["git init", "git add ."]);
        expect(session.isSolved()).toBe(false);
    });
});

describe("beginner-partial-commit", () => {
    const partial = task("beginner-partial-commit");

    it("starts with the change uncommitted and the experiment untracked", () => {
        const session = startTask(partial);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["experiment"]);
        const paths = session.gitRepository.statusEntries().map(e => e.path);
        expect(paths).toEqual(expect.arrayContaining(["src/app.js", "src/experiment.js"]));
    });

    it("is solved by staging just the finished file", () => {
        const session = solve(partial, ["git status", "git add src/app.js", 'git commit -m "Ignore empty to-dos"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by committing all tracked changes in one go", () => {
        const session = solve(partial, ["git diff", 'git commit -am "Ignore empty to-dos"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by staging everything, unstaging the experiment and using the commit dialog", () => {
        const session = solve(partial, [
            "git add .",
            "git restore --staged src/experiment.js",
            "git commit",
            { commitMessage: "Ignore empty to-dos" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by committing the file by name", () => {
        const session = solve(partial, ['git commit src/app.js -m "Ignore empty to-dos"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by staging everything and unstaging the experiment with reset", () => {
        const session = solve(partial, [
            "git add .",
            "git reset src/experiment.js",
            'git commit -m "Ignore empty to-dos"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when a commit that swept in the experiment is amended without it", () => {
        const session = solve(partial, [
            "git add .",
            'git commit -m "Ignore empty to-dos"',
            "git rm --cached src/experiment.js",
            "git commit --amend --no-edit",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when a commit that swept in the experiment is undone and redone", () => {
        const session = solve(partial, [
            "git add .",
            'git commit -m "WIP"',
            "git reset --soft HEAD~1",
            "git restore --staged src/experiment.js",
            'git commit -m "Ignore empty to-dos"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the experiment is committed too", () => {
        const session = solve(partial, ["git add .", 'git commit -m "Ignore empty to-dos"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["app"]);
    });

    it("is not solved when the experiment is committed and only untracked in a second commit", () => {
        const session = solve(partial, [
            "git add .",
            'git commit -m "Ignore empty to-dos"',
            "git rm --cached src/experiment.js",
            'git commit -m "Untrack experiment"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["app"]);
        expect(session.readFile("src/experiment.js")).toContain("drag and drop");
    });

    it("is not solved when the whole src folder is staged", () => {
        const session = solve(partial, ["git add src/", 'git commit -m "Ignore empty to-dos"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["app"]);
    });

    it("is not solved when the change is committed on another branch", () => {
        const session = solve(partial, ["git switch -c fix/empty-todos", 'git commit -am "Ignore empty to-dos"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["experiment"]);
    });

    it("is not solved when the change is only staged", () => {
        const session = solve(partial, ["git add src/app.js"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["experiment"]);
    });

    it("is not solved when the experiment is thrown away", () => {
        const session = solve(partial, ["rm src/experiment.js", "git add .", 'git commit -m "Ignore empty to-dos"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["app"]);
    });
});

describe("beginner-rename-file", () => {
    const rename = task("beginner-rename-file");
    const notes = startTask(rename).readFile("notes.txt");

    it("starts with notes.txt committed in the project root, next to an existing docs folder", () => {
        const session = startTask(rename);
        expect(notes).toContain("Project notes");
        expect(session.readFile("docs/setup.md")).toContain("Local setup");
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["clean"]);
    });

    it("is solved by moving the file with Git and committing", () => {
        const session = solve(rename, [
            "git mv notes.txt docs/notes.md",
            "git status",
            'git commit -m "Move notes into docs"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(transcript(session)).toContain("renamed:    notes.txt -> docs/notes.md");
    });

    it("is solved by renaming first and moving in a second commit", () => {
        const session = solve(rename, [
            "git mv notes.txt notes.md",
            'git commit -m "Notes are Markdown"',
            "git mv notes.md docs/",
            'git commit -m "Move notes into docs"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by writing the new file in the editor and removing the old one", () => {
        const session = solve(rename, [
            "nano docs/notes.md",
            { edit: "docs/notes.md", content: notes },
            "git rm notes.txt",
            "git add docs/notes.md",
            "git commit",
            { commitMessage: "Move notes into docs" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by moving into the folder first and renaming there", () => {
        const session = solve(rename, [
            "git mv notes.txt docs/",
            "cd docs",
            "git mv notes.txt notes.md",
            "cd ..",
            'git commit -m "Move notes into docs"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the file is renamed in place", () => {
        const session = solve(rename, ["git mv notes.txt notes.md", 'git commit -m "Rename notes"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["old-gone", "clean"]);
    });

    it("is not solved while the move is only staged", () => {
        const session = solve(rename, ["git mv notes.txt docs/notes.md"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved when the file keeps its old name in docs", () => {
        const session = solve(rename, ["git mv notes.txt docs/", 'git commit -m "Move notes into docs"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["old-gone", "clean"]);
    });

    it("is not solved when the content is rewritten on the way", () => {
        const session = solve(rename, [
            { edit: "docs/notes.md", content: "# Notes\n\nSee the wiki.\n" },
            "git rm notes.txt",
            "git add -A",
            'git commit -m "Move notes into docs"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["old-gone", "clean"]);
    });

    it("is not solved when the old file is kept next to the copy", () => {
        const session = solve(rename, [
            { edit: "docs/notes.md", content: notes },
            "git add docs/notes.md",
            'git commit -m "Copy notes into docs"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["moved", "clean"]);
    });
});

describe("beginner-remove-file", () => {
    const remove = task("beginner-remove-file");

    it("starts with debug.log committed and on disk", () => {
        const session = startTask(remove);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["others", "clean"]);
        expect(session.readFile("debug.log")).toContain("DEBUG");
    });

    it("is solved by removing the file with Git and committing", () => {
        const session = solve(remove, ["git rm debug.log", 'git commit -m "Remove debug log"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by deleting the file and committing all tracked changes", () => {
        const session = solve(remove, ["rm debug.log", "git status", 'git commit -am "Remove debug log"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by deleting the file, staging the deletion and using the commit dialog", () => {
        const session = solve(remove, [
            "rm debug.log",
            "git add debug.log",
            "git commit",
            { commitMessage: "Remove debug log" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by untracking the file, then deleting it from disk", () => {
        const session = solve(remove, [
            "git rm --cached debug.log",
            "rm debug.log",
            'git commit -m "Remove debug log"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by deleting the file and staging every change", () => {
        const session = solve(remove, ["rm debug.log", "git add -A", 'git commit -m "Remove debug log"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by amending the removal into the last commit", () => {
        const session = solve(remove, ["git rm debug.log", "git commit --amend --no-edit"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the file is only untracked but left on disk", () => {
        const session = solve(remove, ["git rm --cached debug.log", 'git commit -m "Stop tracking debug log"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["removed", "others"]);
    });

    it("is not solved when the file is only deleted from disk", () => {
        const session = solve(remove, ["rm debug.log"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["deleted", "others"]);
    });

    it("is not solved when the removal is never committed", () => {
        const session = solve(remove, ["git rm debug.log"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["deleted", "others"]);
    });

    it("is not solved when everything is removed", () => {
        const session = solve(remove, ["git rm -r .", 'git commit -m "Clean up"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("others");
    });

    it("is not solved when the whole commit that brought the log is thrown away", () => {
        const session = solve(remove, ["git reset --hard HEAD~1"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["removed", "deleted", "clean"]);
    });
});

describe("beginner-feature-branch", () => {
    const feature = task("beginner-feature-branch");

    it("starts on main with contact.html untracked, in the player's own history", () => {
        const session = startTask(feature);
        const repo = session.gitRepository;
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
        expect(repo.getCurrentBranch()).toBe("main");
        expect(repo.getCommit(repo.getBranchTip("main")!)!.author).toBe(repo.getUser().name);
    });

    it("is solved with switch -c, add and commit", () => {
        const session = solve(feature, [
            "git switch -c feature/contact",
            "git add contact.html",
            'git commit -m "Add contact page"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with checkout -b and the commit dialog, then going back to main", () => {
        const session = solve(feature, [
            "git checkout -b feature/contact",
            "git add .",
            "git commit",
            { commitMessage: "Add contact page" },
            "git checkout main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by creating the branch first and switching to it", () => {
        const session = solve(feature, [
            "git branch feature/contact",
            "git switch feature/contact",
            "git add -A",
            'git commit -m "Add contact page"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by branching off main explicitly and going back with checkout", () => {
        const session = solve(feature, [
            "git checkout -b feature/contact main",
            "git add contact.html",
            'git commit -m "Add contact page"',
            "git checkout main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.readFile("contact.html")).toBe("");
    });

    it("is solved by stashing the page, branching and bringing it back", () => {
        const session = solve(feature, [
            "git stash -u",
            "git switch -c feature/contact",
            "git stash pop",
            "git add contact.html",
            'git commit -m "Add contact page"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when a commit made on main by mistake is moved to the branch", () => {
        const session = solve(feature, [
            "git add contact.html",
            'git commit -m "Add contact page"',
            "git branch feature/contact",
            "git reset --hard HEAD~1",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the page is committed on main before branching", () => {
        const session = solve(feature, [
            "git add contact.html",
            'git commit -m "Add contact page"',
            "git switch -c feature/contact",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["committed", "clean"]);
    });

    it("is not solved when the branch is created but never switched to", () => {
        const session = solve(feature, [
            "git branch feature/contact",
            "git add contact.html",
            'git commit -m "Add contact page"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["clean"]);
    });

    it("is not solved when the branch has another name", () => {
        const session = solve(feature, [
            "git switch -c feature-contact",
            "git add .",
            'git commit -m "Add contact page"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged", "clean"]);
    });

    it("is not solved when the branch is merged into main straight away", () => {
        const session = solve(feature, [
            "git switch -c feature/contact",
            "git add .",
            'git commit -m "Add contact page"',
            "git switch main",
            "git merge feature/contact",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["committed", "clean"]);
    });

    it("is not solved while the page is only staged on the new branch", () => {
        const session = solve(feature, ["git switch -c feature/contact", "git add contact.html"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
    });
});

describe("beginner-branch-cleanup", () => {
    const cleanup = task("beginner-branch-cleanup");

    it("starts with all three branches, one of them merged", () => {
        const session = startTask(cleanup);
        const repo = session.gitRepository;
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["search-kept", "main-unchanged"]);
        expect(repo.getBranches()).toEqual(
            expect.arrayContaining(["main", "feature/old-header", "experiment/dark-mode", "feature/search"]),
        );
        expect(repo.getCurrentBranch()).toBe("main");
        // The merge was a teammate's, already on origin.
        const merge = repo.getCommit(repo.getBranchTip("main")!)!;
        expect(merge.parents).toHaveLength(2);
        expect(merge.author).not.toBe(repo.getUser().name);
        expect(repo.getRemoteBranches("origin")).toEqual({ main: merge.id });
        expect(repo.hasUnmergedCommits("feature/old-header")).toBe(false);
        expect(repo.hasUnmergedCommits("experiment/dark-mode")).toBe(true);
        expect(repo.hasUnmergedCommits("feature/search")).toBe(true);
        expect(repo.statusEntries()).toEqual([]);
    });

    it("is solved with -d for the merged branch and -D for the abandoned one", () => {
        const session = solve(cleanup, [
            "git branch",
            "git branch -d feature/old-header",
            "git branch -d experiment/dark-mode",
            "git branch -D experiment/dark-mode",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with the long option names", () => {
        const session = solve(cleanup, [
            "git branch --delete feature/old-header",
            "git branch --delete --force experiment/dark-mode",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by force-deleting both branches in one command", () => {
        const session = solve(cleanup, ["git branch -D feature/old-header experiment/dark-mode"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    // The team's server keeps what was pushed to it, whatever this laptop now calls it or points at.
    it.each([
        [
            "pointing origin at another repository",
            "git remote set-url origin https://github.com/crumb-and-co/website2.git",
        ],
        ["removing origin", "git remote remove origin"],
        ["renaming origin", "git remote rename origin old"],
    ])("is not solved when the abandoned work was pushed, by %s", (_, hide) => {
        const { session } = play(startTask(cleanup), [
            "git push origin experiment/dark-mode",
            "git branch -d feature/old-header",
            "git branch -D experiment/dark-mode",
            hide,
        ]);
        expect(session.isSolved(), transcript(session)).toBe(false);
        expect(metGoals(session)).not.toContain("experiment-gone");
    });

    it("is solved by deleting the abandoned branch first, from another branch", () => {
        const session = solve(cleanup, [
            "git switch feature/search",
            "git branch -D experiment/dark-mode",
            "git branch -d feature/old-header",
            "git branch -D feature/old-header",
            "git switch main",
            "git branch -a",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the abandoned branch is only deleted with -d", () => {
        const session = solve(cleanup, ["git branch -d feature/old-header", "git branch -d experiment/dark-mode"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged-gone", "search-kept", "main-unchanged"]);
    });

    it("is not solved when the experiment is merged into main to make -d work", () => {
        const session = solve(cleanup, [
            'git merge experiment/dark-mode -m "Merge dark mode"',
            "git branch -d feature/old-header",
            "git branch -d experiment/dark-mode",
        ]);
        expect(session.isSolved()).toBe(false);
        // The dropped work now lives on in main, so the experiment is not gone either.
        expect(metGoals(session)).toEqual(["merged-gone", "search-kept"]);
    });

    it("is not solved when the abandoned branch is renamed instead of deleted", () => {
        const session = solve(cleanup, [
            "git branch -d feature/old-header",
            "git branch -m experiment/dark-mode archive/dark-mode",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged-gone", "search-kept", "main-unchanged"]);
    });

    it("is not solved when the abandoned work is kept on a backup branch on origin", () => {
        const session = solve(cleanup, [
            "git push origin experiment/dark-mode",
            "git branch -d feature/old-header",
            "git branch -D experiment/dark-mode",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged-gone", "search-kept", "main-unchanged"]);
    });

    it("is not solved when the teammate's merge is undone on the way", () => {
        const session = solve(cleanup, [
            "git reset --hard HEAD~1",
            "git branch -D feature/old-header experiment/dark-mode",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged-gone", "experiment-gone", "search-kept"]);
    });

    it("is not solved when the branch still in progress is deleted too", () => {
        const session = solve(cleanup, ["git branch -D feature/old-header experiment/dark-mode feature/search"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged-gone", "experiment-gone", "main-unchanged"]);
    });
});

describe("beginner-publish-branch", () => {
    const publish = task("beginner-publish-branch");

    it("starts with feature/login local only, its last fix uncommitted and main in sync", () => {
        const session = startTask(publish);
        const repo = session.gitRepository;
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
        expect(repo.getCurrentBranch()).toBe("feature/login");
        expect(repo.getRemoteBranches("origin")).toEqual({ main: repo.getBranchTip("main") });
        expect(repo.getUpstream("feature/login")).toBeNull();
        const own = repo.revList([repo.getBranchTip("feature/login")!], [repo.getBranchTip("main")!]);
        expect(own).toHaveLength(2);
        for (const id of own) expect(repo.getCommit(id)!.author).toBe(repo.getUser().name);
        expect(repo.statusEntries().map(e => e.path)).toEqual(["src/login.js"]);
        expect(session.readFile("src/login.js")).toContain("email.trim()");
    });

    it("is solved by committing the fix and pushing with -u", () => {
        const session = solve(publish, [
            "git diff",
            'git commit -am "Trim the email address"',
            "git push -u origin feature/login",
            "git status",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(transcript(session)).toContain("Your branch is up to date with 'origin/feature/login'.");
    });

    it("is solved with the commit dialog and push --set-upstream from HEAD", () => {
        const session = solve(publish, [
            "git add src/login.js",
            "git commit",
            { commitMessage: "Trim the email address" },
            "git push --set-upstream origin HEAD",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by publishing first, then committing and pushing to the upstream", () => {
        const session = solve(publish, [
            "git push -u origin feature/login",
            'git commit -am "Trim the email address"',
            "git push",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by folding the fix into the last unpushed commit", () => {
        const session = solve(publish, ["git commit -a --amend --no-edit", "git push -u origin feature/login"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pushing first and setting the upstream afterwards", () => {
        const session = solve(publish, [
            "git add .",
            'git commit -m "Trim the email address"',
            "git push origin feature/login",
            "git branch --set-upstream-to=origin/feature/login",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the branch is published without the fix", () => {
        const session = solve(publish, ["git push -u origin feature/login"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["pushed", "tracking"]);
    });

    it("is not solved when the fix is committed after publishing but never pushed", () => {
        const session = solve(publish, ["git push -u origin feature/login", 'git commit -am "Trim the email address"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "tracking"]);
    });

    it("is not solved when the branch is pushed without tracking", () => {
        const session = solve(publish, ['git commit -am "Trim the email address"', "git push origin feature/login"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "pushed"]);
    });

    it("is not solved when main is pushed instead", () => {
        const session = solve(publish, ['git commit -am "Trim the email address"', "git push -u origin main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix"]);
    });

    it("is not solved by a bare push, which has nowhere to go", () => {
        const session = solve(publish, ['git commit -am "Trim the email address"', "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(transcript(session)).toContain("has no upstream branch");
        expect(metGoals(session)).toEqual(["fix"]);
    });
});

describe("beginner-connect-remote", () => {
    const connect = task("beginner-connect-remote");
    const url = "https://github.com/robin/portfolio.git";

    it("starts with history but no remote at all", () => {
        const session = startTask(connect);
        const repo = session.gitRepository;
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
        expect(repo.getRemotes()).toEqual({});
        expect(repo.getUpstream("main")).toBeNull();
        expect(repo.revList([repo.getBranchTip("main")!])).toHaveLength(2);
    });

    it("is solved by adding origin and pushing with -u", () => {
        const session = solve(connect, [`git remote add origin ${url}`, "git remote -v", "git push -u origin main"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pushing first and setting the upstream afterwards", () => {
        const session = solve(connect, [
            `git remote add origin ${url}`,
            "git push origin main",
            "git branch -u origin/main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved after fixing a mistyped URL", () => {
        const session = solve(connect, [
            "git remote add origin https://github.com/robin/portfolo.git",
            `git remote set-url origin ${url}`,
            "git push --set-upstream origin main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pushing the current branch by HEAD", () => {
        const session = solve(connect, [`git remote add origin ${url}`, "git push -u origin HEAD", "git status"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(transcript(session)).toContain("Your branch is up to date with 'origin/main'.");
    });

    it("is solved by naming the branch when setting its upstream", () => {
        const session = solve(connect, [
            `git remote add origin ${url}`,
            "git push origin main",
            "git branch --set-upstream-to=origin/main main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when main lands on origin under another name", () => {
        const session = solve(connect, [`git remote add origin ${url}`, "git push -u origin main:master"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["remote"]);
    });

    it("is not solved when the URL is missing its .git suffix", () => {
        const session = solve(connect, [
            "git remote add origin https://github.com/robin/portfolio",
            "git push -u origin main",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["pushed", "tracking"]);
    });

    it("is not solved when the remote has another name", () => {
        const session = solve(connect, [`git remote add github ${url}`, "git push -u github main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved when main is pushed without tracking", () => {
        const session = solve(connect, [`git remote add origin ${url}`, "git push origin main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["remote", "pushed"]);
    });

    it("is not solved when the URL is wrong", () => {
        const session = solve(connect, [
            "git remote add origin https://github.com/robin/portfolo.git",
            "git push -u origin main",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["pushed", "tracking"]);
    });

    it("is not solved by a bare push after adding the remote", () => {
        const session = solve(connect, [`git remote add origin ${url}`, "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["remote"]);
    });
});
