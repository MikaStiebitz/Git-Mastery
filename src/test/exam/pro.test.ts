import { describe, expect, it } from "vitest";
import { proExamTasks } from "~/levels/exams/pro";
import { metGoals, play, solve, startTask, transcript } from "./helpers";

const task = (id: string) => {
    const found = proExamTasks.find(t => t.id === id);
    if (!found) throw new Error(`no task ${id}`);
    return found;
};

const TODO = ".git/rebase-merge/git-rebase-todo";

/** Rewrite the verb of the todo line whose subject is `subject` (or delete the line for "delete"). */
function setTodo(todo: string, subject: string, verb: string): string {
    return todo
        .split("\n")
        .flatMap(line => {
            if (line.startsWith("#") || !line.endsWith(` ${subject}`)) return [line];
            if (verb === "delete") return [];
            return [line.replace(/^\S+/, verb)];
        })
        .join("\n");
}

/** Ids of the commits on a branch, newest first, by subject. */
function commitId(session: ReturnType<typeof startTask>, branch: string, subject: string): string {
    const repo = session.gitRepository;
    const id = repo
        .revList([repo.getBranchTip(branch)!])
        .find(candidate => repo.getCommit(candidate)?.message.split("\n")[0] === subject);
    if (!id) throw new Error(`no commit "${subject}" on ${branch}`);
    return id;
}

describe("pro exam pool", () => {
    it("has 8 tasks, two per slot 0-3, with unique pro- ids, all unsolved at start", () => {
        expect(proExamTasks).toHaveLength(8);
        for (const slot of [0, 1, 2, 3]) {
            expect(
                proExamTasks.filter(t => t.slot === slot),
                `slot ${slot}`,
            ).toHaveLength(2);
        }
        const ids = proExamTasks.map(t => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const t of proExamTasks) {
            expect(t.id).toMatch(/^pro-[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(t.course).toBe("pro");
            expect(t.goals.length).toBeGreaterThanOrEqual(2);
            expect(t.goals.length).toBeLessThanOrEqual(4);
            const goalIds = t.goals.map(g => g.id);
            expect(new Set(goalIds).size, t.id).toBe(goalIds.length);
            for (const id of goalIds) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(startTask(t).isSolved(), t.id).toBe(false);
        }
    });

    it("starts every task in the same place on every reset", () => {
        for (const t of proExamTasks) {
            const session = startTask(t);
            const before = metGoals(session);
            const branches = session.gitRepository.getBranches();
            const status = session.gitRepository.statusEntries();
            session.run("git status");
            session.reset();
            expect(metGoals(session), t.id).toEqual(before);
            expect(session.gitRepository.getBranches(), t.id).toEqual(branches);
            expect(session.gitRepository.statusEntries(), t.id).toEqual(status);
            expect(metGoals(startTask(t)), t.id).toEqual(before);
        }
    });

    it("rebuilds a solved task from its journal, as after a reload", () => {
        const session = solve(task("pro-restore-deleted-branch"), [
            "git reflog",
            "git branch feature/search HEAD@{2}",
            "git push -u origin feature/search",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        const journal = session.journal;
        session.reset();
        expect(session.isSolved()).toBe(false);
        session.replay(journal);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });
});

// ------------------------------------------------------------------------------------- slot 0

describe("pro-rebase-onto-main", () => {
    const onto = task("pro-rebase-onto-main");

    it("starts unsolved: the colleague's commits are only on origin, local main is stale", () => {
        const session = startTask(onto);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.getCurrentBranch()).toBe("feature/api");
        expect(metGoals(session)).toEqual(["linear", "commits"]);
        const originMain = session.env.marks["origin-main"]!;
        expect(session.gitRepository.getCommit(originMain)?.message).toBe("Log every request");
        expect(session.gitRepository.getBranchTip("main")).not.toBe(originMain);
        play(session, ["git log -2 --format='%an %s'"]);
        expect(transcript(session)).toContain("You Validate order payload");
    });

    it("is solved by pulling main and rebasing the branch onto it", () => {
        const session = solve(onto, [
            "git switch main",
            "git pull",
            "git switch feature/api",
            "git rebase main",
            "git status",
            "git log --oneline --graph --all",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(transcript(session)).not.toMatch(/^(fatal|error):/m);
    });

    it("is solved with checkout, a fast-forward-only pull and the two-argument rebase", () => {
        const session = solve(onto, ["git checkout main", "git pull --ff-only", "git rebase main feature/api"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getCurrentBranch()).toBe("feature/api");
    });

    // "main is up to date on origin" means the team's server, not wherever origin points now.
    it.each([
        ["pointing origin at another repository", ["git remote set-url origin https://github.com/x/y.git"]],
        [
            "re-adding origin with another address",
            ["git remote remove origin", "git remote add origin https://github.com/x/y.git"],
        ],
    ])("is not solved by pushing main to a new server after %s", (_, hide) => {
        const { session } = play(startTask(onto), [
            "git fetch",
            "git rebase origin/main",
            ...hide,
            "git push origin main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(false);
        expect(metGoals(session)).not.toContain("main-updated");
    });

    it("is solved by fetching, rebasing onto origin/main and moving main without switching", () => {
        const session = solve(onto, ["git fetch", "git rebase origin/main", "git branch -f main origin/main"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pulling with rebase on the branch and fast-forwarding main afterwards", () => {
        const session = solve(onto, [
            "git pull --rebase origin main",
            "git switch main",
            "git merge origin/main",
            "git switch feature/api",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by an interactive rebase that keeps every commit", () => {
        const { session, pendingEditor } = play(startTask(onto), [
            "git fetch origin",
            "git switch main",
            "git reset --hard origin/main",
            "git switch feature/api",
            "git rebase -i main",
        ]);
        expect(pendingEditor).toBe(`/${TODO}`);
        play(session, [{ edit: TODO, content: current => current }]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by resetting to the updated main and cherry-picking both commits back", () => {
        const session = solve(onto, [
            "git checkout main",
            "git pull",
            "git checkout feature/api",
            "git reset --hard main",
            "git cherry-pick ORIG_HEAD~1 ORIG_HEAD",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by rebasing onto the stale local main", () => {
        const session = solve(onto, ["git rebase main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["linear", "commits"]);
    });

    it("is not solved by pulling origin's main into the branch with a merge", () => {
        const session = solve(onto, ["git pull origin main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["based", "commits"]);
    });

    it("is not solved by merging the updated main into the branch", () => {
        const session = solve(onto, [
            "git switch main",
            "git pull",
            "git switch feature/api",
            'git merge main -m "Merge main into feature/api"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-updated", "based", "commits"]);
    });

    it("is not solved when only the branch is rebased and local main stays behind", () => {
        const session = solve(onto, ["git pull --rebase origin main"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["based", "linear", "commits"]);
    });

    it("is not solved by rebasing main onto the feature instead", () => {
        const session = solve(onto, ["git switch main", "git pull", "git rebase feature/api"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["linear", "commits"]);
    });

    it("is not solved when the two commits are squashed into one on the way", () => {
        const session = solve(onto, [
            "git switch main",
            "git pull",
            "git switch feature/api",
            "git rebase -i main",
            { edit: TODO, content: current => setTodo(current, "Validate order payload", "squash") },
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-updated", "based", "linear"]);
    });
});

describe("pro-rebase-conflict", () => {
    const conflict = task("pro-rebase-conflict");
    const RESOLVED = `export const config = {
  apiUrl: "https://api.shopwave.dev",
  timeout: 5000,
  retries: 3,
  currency: "EUR",
};
`;

    it("starts unsolved: feature/currency is behind main", () => {
        const session = startTask(conflict);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["commits", "finished"]);
    });

    it("is solved by rebasing, resolving the conflict and continuing", () => {
        const session = solve(conflict, [
            "git rebase main",
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
            "git rebase --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by an interactive rebase, with the settings kept in the other order", () => {
        const { session } = play(startTask(conflict), ["git rebase -i main"]);
        play(session, [
            { edit: TODO, content: current => current },
            {
                edit: "src/config.js",
                content: current =>
                    current
                        .split("\n")
                        .filter(line => !/^(<{7}|={7}|>{7})/.test(line))
                        .join("\n")
                        .replace('  retries: 3,\n  currency: "EUR",', '  currency: "EUR",\n  retries: 3,'),
            },
            "git add .",
            "git rebase --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by resetting to main and cherry-picking both commits", () => {
        const session = startTask(conflict);
        const first = commitId(session, "feature/currency", "Add currency setting");
        const second = commitId(session, "feature/currency", "Format prices in the shop currency");
        play(session, [
            "git reset --hard main",
            `git cherry-pick ${first}`,
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
            "git cherry-pick --continue",
            `git cherry-pick ${second}`,
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pulling main with rebase and resolving the conflict", () => {
        const session = solve(conflict, [
            "git pull --rebase origin main",
            { edit: "src/config.js", content: RESOLVED },
            "git add -A",
            "git rebase --continue",
            "git status",
            "git log --oneline --graph --all",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by committing the resolution through the dialog before continuing", () => {
        const session = solve(conflict, [
            "git fetch",
            "git rebase origin/main",
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
            "git commit",
            { commitMessage: "Add currency setting" },
            "git rebase --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("keeps the player's authorship through the rebase", () => {
        const session = solve(conflict, [
            "git rebase main",
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
            "git rebase --continue",
            "git log -3 --format='%an %s'",
        ]);
        expect(transcript(session)).toContain("You Add currency setting");
        expect(transcript(session)).toContain("You Format prices in the shop currency");
    });

    it("is not solved when the conflict markers are committed", () => {
        const session = solve(conflict, ["git rebase main", "git add .", "git rebase --continue"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("config");
    });

    it("is not solved by skipping the conflicting commit", () => {
        const session = solve(conflict, ["git rebase main", "git rebase --skip"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["rebased", "finished"]);
    });

    it("is not solved while the rebase is still stopped", () => {
        const session = solve(conflict, [
            "git rebase main",
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["commits"]);
    });

    it("is not solved by keeping only the branch's side of the conflict", () => {
        const session = solve(conflict, [
            "git rebase main",
            "git checkout --theirs src/config.js",
            "git add src/config.js",
            "git rebase --continue",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["rebased", "commits", "finished"]);
    });

    it("is not solved by keeping only main's side, which empties the currency commit", () => {
        const session = solve(conflict, [
            "git rebase main",
            "git checkout --ours src/config.js",
            "git add src/config.js",
            "git rebase --continue",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["rebased", "finished"]);
    });

    it("is not solved when the resolution is never marked as resolved", () => {
        const session = solve(conflict, [
            "git rebase main",
            { edit: "src/config.js", content: RESOLVED },
            "git rebase --continue",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["commits"]);
        expect(transcript(session)).toContain("needs merge");
    });

    it("is not solved by merging main instead", () => {
        const session = solve(conflict, [
            "git merge main",
            { edit: "src/config.js", content: RESOLVED },
            "git add src/config.js",
            'git commit -m "Merge main"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["commits", "config", "finished"]);
    });
});

// ------------------------------------------------------------------------------------- slot 1

describe("pro-squash-wip", () => {
    const squash = task("pro-squash-wip");

    it("starts unsolved: four commits on top of main", () => {
        const session = startTask(squash);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["content"]);
    });

    it("is solved by an interactive rebase that fixes up the WIP commits", () => {
        const { session, pendingEditor } = play(startTask(squash), ["git rebase -i main"]);
        expect(pendingEditor).toBe(`/${TODO}`);
        const { pendingEditor: after } = play(session, [
            {
                edit: TODO,
                content: current =>
                    setTodo(setTodo(setTodo(current, "wip", "fixup"), "wip 2", "fixup"), "fix typo", "fixup"),
            },
        ]);
        expect(after).toBeUndefined();
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by squashing with the short verbs, keeping the messages in the body", () => {
        const session = solve(squash, [
            "git rebase -i HEAD~4",
            {
                edit: TODO,
                content: current => setTodo(setTodo(setTodo(current, "wip", "s"), "wip 2", "s"), "fix typo", "s"),
            },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a soft reset to main and one new commit", () => {
        const session = solve(squash, ["git reset --soft main", 'git commit -m "Add checkout page"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a soft reset to the first commit and amending it", () => {
        const session = solve(squash, ["git reset --soft HEAD~3", "git commit --amend --no-edit"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a mixed reset to main, staging everything and committing", () => {
        const session = solve(squash, ["git reset main", "git add -A", 'git commit -m "Add checkout page"']);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a soft reset of all four commits and the commit dialog", () => {
        const session = solve(squash, [
            "git reset --soft HEAD~4",
            "git commit",
            { commitMessage: "Add checkout page" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a squash merge on a fresh branch that the feature branch is then reset to", () => {
        const session = solve(squash, [
            "git switch -c squashed main",
            "git merge --squash feature/checkout",
            'git commit -m "Add checkout page"',
            "git switch feature/checkout",
            "git reset --hard squashed",
            "git branch -D squashed",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with the one-letter fixup verb", () => {
        const session = solve(squash, [
            "git rebase -i main",
            {
                edit: TODO,
                content: current => setTodo(setTodo(setTodo(current, "wip", "f"), "wip 2", "f"), "fix typo", "f"),
            },
            "git log --oneline",
            "git status",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the soft reset is followed by a second commit", () => {
        const session = solve(squash, ["git reset --soft HEAD~3", 'git commit -m "Add checkout page"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["subject", "content"]);
    });

    it("is not solved by throwing the fixes away", () => {
        const session = solve(squash, ["git reset --hard HEAD~3"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["one-commit", "subject"]);
    });

    it("is not solved with another commit message", () => {
        const session = solve(squash, ["git reset --soft main", "git commit", { commitMessage: "Checkout page" }]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["one-commit", "content"]);
    });

    it("is not solved when only part of the work is committed again", () => {
        const session = solve(squash, ["git reset main", "git add checkout.html", 'git commit -m "Add checkout page"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["one-commit", "subject"]);
    });

    it("is not solved by squashing the work onto main instead of the feature branch", () => {
        const session = solve(squash, [
            "git switch main",
            "git merge --squash feature/checkout",
            'git commit -m "Add checkout page"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["content"]);
    });

    it("is not solved by an interactive rebase that keeps every commit", () => {
        const session = solve(squash, ["git rebase -i main", { edit: TODO, content: current => current }]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["content"]);
    });
});

describe("pro-drop-commit", () => {
    const drop = task("pro-drop-commit");

    it("starts unsolved: the debug commit is in the middle", () => {
        const session = startTask(drop);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
    });

    it("is solved by dropping the commit in an interactive rebase", () => {
        const session = solve(drop, [
            "git rebase -i main",
            { edit: TODO, content: current => setTodo(current, "Add debug logging", "drop") },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.readFile("src/debug.js")).toBe("");
    });

    it("is solved by deleting its line from the todo list", () => {
        const session = solve(drop, [
            "git rebase -i HEAD~3",
            { edit: TODO, content: current => setTodo(current, "Add debug logging", "delete") },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by rebasing the last commit onto the first", () => {
        const session = solve(drop, ["git rebase --onto HEAD~2 HEAD~1"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a hard reset and cherry-picking the last commit back", () => {
        const session = solve(drop, ["git reset --hard HEAD~2", "git cherry-pick ORIG_HEAD"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with the one-letter drop verb", () => {
        const session = solve(drop, [
            "git rebase -i HEAD~3",
            { edit: TODO, content: current => setTodo(current, "Add debug logging", "d") },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by rebuilding the branch from main with the two good commits", () => {
        const session = solve(drop, [
            "git log --oneline",
            "git switch -c clean main",
            "git cherry-pick feature/reports~2 feature/reports",
            "git switch feature/reports",
            "git reset --hard clean",
            "git branch -d clean",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by stopping at the commit in an interactive rebase and resetting it away", () => {
        const session = solve(drop, [
            "git rebase -i main",
            { edit: TODO, content: current => setTodo(current, "Add debug logging", "edit") },
            "git reset --hard HEAD~1",
            "git rebase --continue",
            "git status",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by reverting the commit, which keeps it in history", () => {
        const session = solve(drop, ["git revert --no-edit HEAD~1"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-code", "kept"]);
    });

    it("is not solved by deleting the code in a new commit", () => {
        const session = solve(drop, [
            "git rm src/debug.js",
            {
                edit: "src/report.js",
                content: current =>
                    current
                        .split("\n")
                        .filter(line => !line.includes("debug"))
                        .join("\n"),
            },
            'git commit -am "Remove debug logging"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-code", "kept"]);
    });

    it("is not solved by melting the commit into the one before it", () => {
        const session = solve(drop, [
            "git rebase -i main",
            { edit: TODO, content: current => setTodo(current, "Add debug logging", "fixup") },
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-commit", "kept"]);
    });

    it("is not solved by resetting back past the CSV export", () => {
        const session = solve(drop, ["git reset --hard HEAD~2"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-commit", "no-code"]);
    });

    it("is not solved by dropping the wrong commit", () => {
        const session = solve(drop, [
            "git rebase -i main",
            { edit: TODO, content: current => setTodo(current, "Export report as CSV", "drop") },
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });
});

// ------------------------------------------------------------------------------------- slot 2

describe("pro-reflog-rescue", () => {
    const rescue = task("pro-reflog-rescue");

    it("starts unsolved: the validation commit is only in the reflog", () => {
        const session = startTask(rescue);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
        expect(session.env.marks.lost).toBeDefined();
        const lost = session.gitRepository.getCommit(session.env.marks.lost!);
        expect(lost?.message).toBe("Add payment validation");
    });

    it("is solved by cherry-picking the lost commit from the reflog", () => {
        const session = solve(rescue, ["git reflog", "git cherry-pick HEAD@{2}"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by putting a branch on it and merging that branch", () => {
        const session = startTask(rescue);
        const lost = session.env.marks.lost!;
        play(session, [
            "git reflog",
            `git branch rescue ${lost.substring(0, 7)}`,
            'git merge rescue -m "Bring back payment validation"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by resetting to the lost commit and re-applying the newer one", () => {
        const session = startTask(rescue);
        const readme = session.env.marks.readme!;
        play(session, ["git reset --hard HEAD@{2}", `git cherry-pick ${readme}`]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by cherry-picking ORIG_HEAD, which the reset left behind", () => {
        const session = solve(rescue, ["git cherry-pick ORIG_HEAD"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by rebasing main onto the lost commit", () => {
        const session = solve(rescue, ["git reflog", "git rebase HEAD@{2}", "git log --oneline"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by merging the lost commit by its id", () => {
        const session = startTask(rescue);
        const lost = session.env.marks.lost!;
        play(session, [`git merge ${lost.substring(0, 7)} -m "Recover payment validation"`]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a rescue branch that main is then rebased onto", () => {
        const session = startTask(rescue);
        const lost = session.env.marks.lost!;
        play(session, [`git branch rescue ${lost.substring(0, 7)}`, "git rebase rescue", "git branch -d rescue"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by resetting to the lost commit alone", () => {
        const session = solve(rescue, ["git reset --hard HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["restored", "code"]);
    });

    it("is not solved by resetting to the wrong reflog entry", () => {
        const session = solve(rescue, ["git reset --hard HEAD@{1}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved when the change is only staged", () => {
        const session = solve(rescue, ["git cherry-pick -n HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
    });

    it("is not solved by copying the file back in a commit of a different name", () => {
        const session = solve(rescue, [
            "git checkout HEAD@{2} -- src/payment.js",
            'git commit -m "Restore payment validation"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["code", "kept"]);
    });

    it("is not solved by putting a branch on the lost commit without bringing it to main", () => {
        const session = solve(rescue, ["git switch -c rescue HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
    });

    it("is not solved by only looking at the lost commit", () => {
        const session = solve(rescue, ["git checkout HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
    });
});

describe("pro-restore-deleted-branch", () => {
    const restore = task("pro-restore-deleted-branch");

    it("starts unsolved: the branch is gone and its tip is not the newest reflog entry", () => {
        const session = startTask(restore);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
        expect(session.gitRepository.getBranches()).toEqual(["main"]);
        expect(session.gitRepository.getRemoteBranches("origin")["feature/search"]).toBeUndefined();
        play(session, ["git reflog"]);
        expect(transcript(session)).toMatch(/HEAD@\{0\}: pull/);
        expect(transcript(session)).toContain("HEAD@{2}: commit: Rank title matches first");
    });

    it("is solved by creating the branch from the reflog and pushing it with upstream", () => {
        const session = solve(restore, [
            "git reflog",
            "git branch feature/search HEAD@{2}",
            "git push -u origin feature/search",
            "git branch -vv",
            "git log --oneline --all",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(transcript(session)).not.toMatch(/^(fatal|error):/m);
    });

    it("is solved by switching to a new branch at the commit id and pushing it with --set-upstream", () => {
        const session = startTask(restore);
        const tip = session.env.marks["search-tip"]!;
        play(session, [
            `git switch -c feature/search ${tip.substring(0, 7)}`,
            "git push --set-upstream origin feature/search",
            "git switch main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with checkout -b and pushing HEAD", () => {
        const session = solve(restore, ["git checkout -b feature/search HEAD@{2}", "git push -u origin HEAD"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a plain push without tracking", () => {
        const session = solve(restore, ["git branch feature/search HEAD@{2}", "git push origin feature/search"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by trusting HEAD@{1}, which is where main was before the update", () => {
        const session = solve(restore, ["git branch feature/search HEAD@{1}", "git push -u origin feature/search"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
    });

    it("is not solved when the branch points at its first commit only", () => {
        const session = solve(restore, ["git branch feature/search HEAD@{3}", "git push origin feature/search"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
    });

    it("is not solved when the branch is restored but never backed up", () => {
        const session = solve(restore, ["git branch feature/search HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["restored", "main-unchanged"]);
    });

    it("is not solved by a fresh branch of the same name", () => {
        const session = solve(restore, ["git switch -c feature/search", "git push -u origin feature/search"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main-unchanged"]);
    });

    it("is not solved by merging the lost work into main", () => {
        const session = solve(restore, ["git merge HEAD@{2}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });
});

// ------------------------------------------------------------------------------------- slot 3

describe("pro-cherry-pick-hotfix", () => {
    const hotfix = task("pro-cherry-pick-hotfix");

    it("starts unsolved: the fix is only on develop", () => {
        const session = startTask(hotfix);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.getCurrentBranch()).toBe("develop");
        expect(metGoals(session)).toEqual(["only-fix"]);
        expect(session.gitRepository.getRemoteTags("origin")["v1.0.0"]).toBeDefined();
    });

    it("is solved by cherry-pick, a lightweight tag and two pushes", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git cherry-pick develop~1",
            "git tag v1.0.1",
            "git push origin main",
            "git push origin v1.0.1",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by cherry-pick -x by id, an annotated tag and one push with tags", () => {
        const session = startTask(hotfix);
        const fix = commitId(session, "develop", "Fix XSS in comments");
        play(session, [
            "git log --oneline develop",
            "git checkout main",
            `git cherry-pick -x ${fix.substring(0, 7)}`,
            'git tag -a v1.0.1 -m "Threadline 1.0.1: XSS fix"',
            "git push --follow-tags",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pushing the branch and all tags together", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git cherry-pick develop^",
            "git tag v1.0.1",
            "git push origin main --tags",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved through a hotfix branch merged with a merge commit, and separate pushes", () => {
        const session = solve(hotfix, [
            "git switch -c hotfix/xss main",
            "git cherry-pick develop~1",
            "git switch main",
            'git merge --no-ff hotfix/xss -m "Merge hotfix/xss"',
            'git tag -a v1.0.1 -m "Threadline 1.0.1"',
            "git push origin main",
            "git push origin --tags",
            "git status",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by cherry-picking a one-commit range and pushing branch and tag in one go", () => {
        const session = solve(hotfix, [
            "git checkout main",
            "git cherry-pick develop~2..develop~1",
            "git tag v1.0.1",
            "git push origin main v1.0.1",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by taking the fixed file over into a commit of the same name", () => {
        const session = solve(hotfix, [
            "git checkout main",
            "git checkout develop~1 -- src/comments.js",
            'git commit -m "Fix XSS in comments"',
            "git tag v1.0.1",
            "git push origin main && git push --tags",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by merging all of develop", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git merge develop",
            "git tag v1.0.1",
            "git push origin main --tags",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "tag", "published"]);
    });

    it("is not solved when the tag is not pushed", () => {
        const session = solve(hotfix, ["git switch main", "git cherry-pick develop~1", "git tag v1.0.1", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "only-fix", "tag"]);
    });

    it("is not solved when only the tag is pushed", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git cherry-pick develop~1",
            "git tag v1.0.1",
            "git push origin v1.0.1",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "only-fix", "tag"]);
    });

    it("is not solved when everything happens on develop because main was never checked out", () => {
        const session = solve(hotfix, ["git cherry-pick develop~1", "git tag v1.0.1", "git push --tags", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["only-fix"]);
    });

    it("is not solved by cherry-picking the whole range from main to develop", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git cherry-pick main..develop",
            "git tag v1.0.1",
            "git push origin main --tags",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "tag", "published"]);
    });

    it("is not solved when the tag is set before the fix lands", () => {
        const session = solve(hotfix, [
            "git switch main",
            "git tag v1.0.1",
            "git cherry-pick develop~1",
            "git push origin main --tags",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fix", "only-fix", "published"]);
    });

    it("is not solved by tagging develop's commit instead of main", () => {
        const session = solve(hotfix, [
            "git tag v1.0.1 develop~1",
            "git switch main",
            "git cherry-pick develop~1",
            "git push origin main v1.0.1",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("tag");
    });
});

describe("pro-amend-release", () => {
    const amend = task("pro-amend-release");

    it("starts unsolved: typo in the message, changelog untracked", () => {
        const session = startTask(amend);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-extra"]);
        expect(session.gitRepository.statusEntries().map(e => e.path)).toEqual(["CHANGELOG.md"]);
        expect(session.gitRepository.getUnpushedCommitCount()).toBe(1);
    });

    it("is solved by amending with a new message and an annotated tag", () => {
        const session = solve(amend, [
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by undoing the commit softly and committing again through the dialog", () => {
        const session = solve(amend, [
            "git reset --soft HEAD~1",
            "git add .",
            "git commit",
            { commitMessage: "Prepare release" },
            'git tag -a v3.0.0 -m "Release 3.0.0"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by fixing the message in a second amend", () => {
        const session = solve(amend, [
            "git add -A",
            "git commit --amend --no-edit",
            'git commit --amend -m "Prepare release"',
            'git tag v3.0.0 -a -m "v3.0.0"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a mixed reset, a fresh commit and a combined -am tag message", () => {
        const session = solve(amend, [
            "git reset HEAD~1",
            "git add .",
            'git commit -m "Prepare release"',
            'git tag -am "Pocketnotes 3.0.0" v3.0.0',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when a tag set too early is moved onto the amended commit", () => {
        const session = solve(amend, [
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
            'git tag -f -a v3.0.0 -m "Pocketnotes 3.0.0"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when the tag is deleted and created again, and everything is pushed", () => {
        const session = solve(amend, [
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
            "git tag -d v3.0.0",
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
            "git push --follow-tags",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by a new commit on top", () => {
        const session = solve(amend, [
            "git add CHANGELOG.md",
            'git commit -m "Prepare release"',
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "changelog", "tag"]);
    });

    it("is not solved when the tag is set before amending", () => {
        const session = solve(amend, [
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "changelog", "no-extra"]);
    });

    it("is not solved with a lightweight tag", () => {
        const session = solve(amend, [
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
            "git tag v3.0.0",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "changelog", "no-extra"]);
    });

    it("is not solved by amending with -a, which leaves the untracked changelog out", () => {
        const session = solve(amend, [
            'git commit -a --amend -m "Prepare release"',
            'git tag -a v3.0.0 -m "Pocketnotes 3.0.0"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "no-extra", "tag"]);
    });

    it("is not solved when the tag lands on the commit before the release", () => {
        const session = solve(amend, [
            "git add CHANGELOG.md",
            'git commit --amend -m "Prepare release"',
            'git tag -a v3.0.0 HEAD~1 -m "Pocketnotes 3.0.0"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "changelog", "no-extra"]);
    });

    it("is not solved when the changelog is left out", () => {
        const session = solve(amend, ['git commit --amend -m "Prepare release"', 'git tag -a v3.0.0 -m "3.0.0"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["message", "no-extra", "tag"]);
    });
});
