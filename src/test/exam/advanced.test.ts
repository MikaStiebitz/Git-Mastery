import { describe, expect, it } from "vitest";
import { advancedExamTasks } from "~/levels/exams/advanced";
import { metGoals, solve, startTask, transcript } from "./helpers";

const task = (id: string) => {
    const found = advancedExamTasks.find(t => t.id === id);
    if (!found) throw new Error(`no task ${id}`);
    return found;
};

describe("advanced exam pool", () => {
    it("has 8 tasks, two per slot 0-3, with unique advanced- ids, all unsolved at start", () => {
        expect(advancedExamTasks).toHaveLength(8);
        for (const slot of [0, 1, 2, 3]) {
            expect(advancedExamTasks.filter(t => t.slot === slot)).toHaveLength(2);
        }
        const ids = advancedExamTasks.map(t => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const t of advancedExamTasks) {
            expect(t.id).toMatch(/^advanced-[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(t.course).toBe("advanced");
            expect(t.goals.length).toBeGreaterThanOrEqual(2);
            expect(t.goals.length).toBeLessThanOrEqual(4);
            const goalIds = t.goals.map(g => g.id);
            expect(new Set(goalIds).size).toBe(goalIds.length);
            for (const id of goalIds) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(startTask(t).isSolved(), t.id).toBe(false);
        }
    });

    it("starts every task in the same place on every reset", () => {
        for (const t of advancedExamTasks) {
            const session = startTask(t);
            const before = metGoals(session);
            session.run("git status");
            session.reset();
            expect(metGoals(session), t.id).toEqual(before);
        }
    });

    it("prints no errors for the commands a player looks around with", () => {
        for (const t of advancedExamTasks) {
            const session = solve(t, ["git status", "git log --oneline --all", "git branch -a", "git stash list"]);
            expect(transcript(session), t.id).not.toMatch(/^(error|fatal):/m);
        }
    });
});

// --------------------------------------------------------------------------------- slot 0

describe("advanced-merge-conflict", () => {
    const mergeConflict = task("advanced-merge-conflict");
    const RESOLVED = `<section class="pricing">
  <h2>Plans for growing teams</h2>
  <p class="price">Pro: $12 / month</p>
  <a class="button" href="/signup">Start free trial</a>
</section>
`;
    const withoutMarkers = (current: string) =>
        current
            .split("\n")
            .filter(line => !/^(<{7}|={7}|>{7})/.test(line))
            .join("\n");

    it("starts unsolved: nothing merged yet", () => {
        const session = startTask(mergeConflict);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is solved by merging, resolving by hand and committing", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with the merge concluded through the commit dialog", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            "git add .",
            "git commit",
            { commitMessage: "Merge branch 'feature/pricing'" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getCommit(session.gitRepository.getBranchTip("main")!)?.parents).toHaveLength(2);
    });

    it("is solved by taking the feature's side, restoring the heading and continuing the merge", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            "git checkout --theirs pricing.html",
            {
                edit: "pricing.html",
                content: current => current.replace("Simple pricing", "Plans for growing teams"),
            },
            "git add pricing.html",
            "git merge --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by committing the merge with -a and deleting the merged branch", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            'git commit -am "Merge feature/pricing into main"',
            "git branch -d feature/pricing",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getBranches()).not.toContain("feature/pricing");
    });

    it("is solved by merging main into the feature first and fast-forwarding main", () => {
        const session = solve(mergeConflict, [
            "git switch feature/pricing",
            "git merge main",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            'git commit -m "Merge main into feature/pricing"',
            "git switch main",
            "git merge feature/pricing",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by rebasing the feature onto main and fast-forwarding main", () => {
        const session = solve(mergeConflict, [
            "git switch feature/pricing",
            "git rebase main",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            "git rebase --continue",
            "git switch main",
            "git merge feature/pricing",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is still solved when the rebased feature branch is deleted afterwards", () => {
        const session = solve(mergeConflict, [
            "git checkout feature/pricing",
            "git rebase main",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            "git rebase --continue",
            "git checkout main",
            "git merge feature/pricing",
            "git branch -d feature/pricing",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by cherry-picking the feature's commit and resolving", () => {
        const session = solve(mergeConflict, [
            "git cherry-pick feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            "git cherry-pick --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the conflict markers are committed", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            "git add pricing.html",
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("content");
    });

    it("is not solved when the feature's version simply wins", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            "git checkout --theirs pricing.html",
            "git add pricing.html",
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when main's version simply wins and the new price is lost", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            "git checkout --ours pricing.html",
            "git add pricing.html",
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when only the markers are deleted and both versions stay", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: withoutMarkers },
            "git add pricing.html",
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when main is merged into the feature branch instead", () => {
        const session = solve(mergeConflict, [
            "git switch feature/pricing",
            "git merge main",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            'git commit -m "Merge main"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("merged");
    });

    it("is not solved while the resolved merge is not committed", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved when the resolved file is never staged, so the commit is refused", () => {
        const session = solve(mergeConflict, [
            "git merge feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            'git commit -m "Merge feature/pricing"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.isMerging()).toBe(true);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved by a squash merge, which leaves the feature's commit out of main", () => {
        const session = solve(mergeConflict, [
            "git merge --squash feature/pricing",
            { edit: "pricing.html", content: RESOLVED },
            "git add pricing.html",
            'git commit -m "Raise Pro price to $12"',
            "git branch -D feature/pricing",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["content", "finished"]);
    });
});

describe("advanced-finish-merge", () => {
    const finishMerge = task("advanced-finish-merge");
    const RESOLVED = `{
  "apiUrl": "https://api.shopfront.dev",
  "timeout": 30,
  "retries": 3,
  "logLevel": "info"
}
`;

    it("starts unsolved, in the middle of a conflicted merge", () => {
        const session = startTask(finishMerge);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.isMerging()).toBe(true);
        expect(session.gitRepository.getUnmergedPaths()).toEqual(["config.json"]);
        expect(metGoals(session)).toEqual([]);
    });

    it("is solved by resolving config.json and committing", () => {
        const session = solve(finishMerge, [
            { edit: "config.json", content: RESOLVED },
            "git add config.json",
            'git commit -m "Merge hotfix/timeout"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by taking the hotfix's side, adding retries back and continuing the merge", () => {
        const session = solve(finishMerge, [
            "git checkout --theirs config.json",
            {
                edit: "config.json",
                content: current => current.replace('"timeout": 30,', '"timeout": 30,\n  "retries": 3,'),
            },
            "git add .",
            "git merge --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by taking main's side, raising the timeout and committing with -a", () => {
        const session = solve(finishMerge, [
            "git checkout --ours config.json",
            { edit: "config.json", content: current => current.replace('"timeout": 10', '"timeout": 30') },
            'git commit -am "Merge hotfix/timeout into main"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by aborting, merging again and resolving with the commit dialog", () => {
        const session = solve(finishMerge, [
            "git merge --abort",
            "git merge hotfix/timeout",
            { edit: "config.json", content: RESOLVED },
            "git add config.json",
            "git commit",
            { commitMessage: "Merge branch 'hotfix/timeout'" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is still solved when the merged hotfix branch is deleted afterwards", () => {
        const session = solve(finishMerge, [
            { edit: "config.json", content: RESOLVED },
            "git add config.json",
            'git commit -m "Merge hotfix/timeout"',
            "git branch -d hotfix/timeout",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by aborting and rebasing the unpushed main onto the hotfix", () => {
        const session = solve(finishMerge, [
            "git merge --abort",
            "git rebase hotfix/timeout",
            { edit: "config.json", content: RESOLVED },
            "git add config.json",
            "git rebase --continue",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the hotfix's file wins and main's retries are lost", () => {
        const session = solve(finishMerge, [
            "git checkout --theirs config.json",
            "git add config.json",
            'git commit -m "Merge hotfix/timeout"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when the resolved file is no longer valid JSON", () => {
        const session = solve(finishMerge, [
            { edit: "config.json", content: RESOLVED.replace('"timeout": 30,', '"timeout": 30') },
            "git add config.json",
            'git commit -m "Merge hotfix/timeout"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when the timeout becomes a string", () => {
        const session = solve(finishMerge, [
            { edit: "config.json", content: RESOLVED.replace('"timeout": 30', '"timeout": "30"') },
            "git add config.json",
            'git commit -m "Merge hotfix/timeout"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });

    it("is not solved when the conflict markers are committed", () => {
        const session = solve(finishMerge, ["git add config.json", 'git commit -m "Merge hotfix/timeout"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("config");
    });

    it("is not solved while the resolution is only staged", () => {
        const session = solve(finishMerge, [{ edit: "config.json", content: RESOLVED }, "git add config.json"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved by aborting the merge", () => {
        const session = solve(finishMerge, ["git merge --abort"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is not solved by aborting and resetting main onto the hotfix", () => {
        const session = solve(finishMerge, ["git merge --abort", "git reset --hard hotfix/timeout"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "finished"]);
    });
});

// --------------------------------------------------------------------------------- slot 1

describe("advanced-revert-public", () => {
    const revertPublic = task("advanced-revert-public");

    it("starts unsolved: the cache is on, locally and on origin", () => {
        const session = startTask(revertPublic);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept", "health"]);
    });

    it("is solved by reverting the commit and pushing", () => {
        const session = solve(revertPublic, ["git revert HEAD", "git push"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a revert committed separately and pushed by name", () => {
        const session = solve(revertPublic, [
            "git log --oneline",
            "git revert --no-commit HEAD",
            'git commit -m "Disable experimental cache again"',
            "git push origin main",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by reverting the commit by name and pushing with -u", () => {
        const session = solve(revertPublic, ["git revert --no-edit main", "git push -u origin main"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by undoing the change by hand in a new commit", () => {
        const session = solve(revertPublic, [
            {
                edit: "src/config.js",
                content: current => current.replace("experimentalCache: true", "experimentalCache: false"),
            },
            "git rm src/cache.js",
            'git commit -am "Turn the experimental cache off"',
            "git push",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by restoring the old config, deleting the cache and committing through the dialog", () => {
        const session = solve(revertPublic, [
            "git restore --source=HEAD~1 src/config.js",
            "rm src/cache.js",
            "git add -A",
            "git commit",
            { commitMessage: "Turn the experimental cache off" },
            "git push origin HEAD",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by checking the old config out of the previous commit", () => {
        const session = solve(revertPublic, [
            "git checkout HEAD~1 -- src/config.js",
            "git rm src/cache.js",
            'git commit -m "Turn the experimental cache off"',
            "git push",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by resetting and force-pushing over published history", () => {
        const session = solve(revertPublic, ["git reset --hard HEAD~1", "git push --force"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("kept");
    });

    it("is not solved while the revert is only local", () => {
        const session = solve(revertPublic, ["git revert HEAD"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept", "undone", "health"]);
    });

    it("is not solved when the reset cannot even be pushed", () => {
        const session = solve(revertPublic, ["git reset --hard HEAD~1", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["undone", "health"]);
    });

    it("is not solved when the wrong commit is reverted and pushed", () => {
        const session = solve(revertPublic, ["git revert HEAD~1", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept"]);
    });

    it("is not solved when the health check is reverted along with the cache", () => {
        const session = solve(revertPublic, ["git revert --no-edit HEAD~2..HEAD", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept", "undone", "pushed"]);
    });

    it("is not solved when only the config flag is turned off and cache.js stays", () => {
        const session = solve(revertPublic, [
            {
                edit: "src/config.js",
                content: current => current.replace("experimentalCache: true", "experimentalCache: false"),
            },
            'git commit -am "Turn the experimental cache off"',
            "git push",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["kept", "health"]);
    });
});

describe("advanced-undo-local-commit", () => {
    const undoLocal = task("advanced-undo-local-commit");

    it("starts unsolved: secrets.env is in the newest commit", () => {
        const session = startTask(undoLocal);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["change"]);
    });

    it("is solved by a soft reset, unstaging the secret and committing again", () => {
        const session = solve(undoLocal, [
            "git reset --soft HEAD~1",
            "git restore --staged secrets.env",
            'git commit -m "Retry failed product requests"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a soft reset, unstaging with reset and committing through the dialog", () => {
        const session = solve(undoLocal, [
            "git reset --soft HEAD^",
            "git reset HEAD secrets.env",
            "git commit",
            { commitMessage: "Retry failed product requests" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by untracking the secret and amending the commit", () => {
        const session = solve(undoLocal, ["git rm --cached secrets.env", "git commit --amend --no-edit"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a mixed reset and committing only app.js", () => {
        const session = solve(undoLocal, [
            "git reset HEAD~1",
            "git add src/app.js",
            'git commit -m "Retry failed product requests"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by a mixed reset, ignoring the secret and committing everything else", () => {
        const session = solve(undoLocal, [
            "git reset HEAD~1",
            { edit: ".gitignore", content: current => `${current}secrets.env\n` },
            "git add .",
            "git commit",
            { commitMessage: "Retry product requests and ignore secrets" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by untracking and ignoring the secret in an amended commit, then pushing", () => {
        const session = solve(undoLocal, [
            "git rm --cached secrets.env",
            { edit: ".gitignore", content: current => `${current}secrets.env\n` },
            "git add .gitignore",
            'git commit --amend -m "Retry failed product requests"',
            "git push",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by deleting the secret in a new commit", () => {
        const session = solve(undoLocal, ["git rm secrets.env", 'git commit -m "Remove secrets"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["change"]);
    });

    it("is not solved by untracking the secret in a new commit, which leaves it in history", () => {
        const session = solve(undoLocal, ["git rm --cached secrets.env", 'git commit -m "Stop tracking secrets"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["change", "on-disk"]);
    });

    it("is not solved when the amend also deletes the secret from disk", () => {
        const session = solve(undoLocal, ["git rm secrets.env", "git commit --amend --no-edit"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-secret", "change"]);
    });

    it("is not solved when the secret is left staged for the next commit", () => {
        const session = solve(undoLocal, ["git reset --soft HEAD~1", 'git commit src/app.js -m "Retry"']);
        expect(session.isSolved()).toBe(false);
        expect(session.gitRepository.isFileTracked("secrets.env")).toBe(true);
        expect(metGoals(session)).toEqual(["no-secret", "change"]);
    });

    it("is not solved by ignoring the secret while the commit still tracks it", () => {
        const session = solve(undoLocal, [
            { edit: ".gitignore", content: current => `${current}secrets.env\n` },
            "git add .gitignore",
            "git commit --amend --no-edit",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["change"]);
    });

    it("is not solved by reverting the commit", () => {
        const session = solve(undoLocal, ["git revert HEAD"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved by a hard reset, which throws the wanted change away", () => {
        const session = solve(undoLocal, ["git reset --hard HEAD~1"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-secret"]);
    });

    it("is not solved when the commit is undone but never made again", () => {
        const session = solve(undoLocal, ["git reset HEAD~1"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["no-secret", "on-disk"]);
    });
});

// --------------------------------------------------------------------------------- slot 2

describe("advanced-stash-hotfix", () => {
    const stashHotfix = task("advanced-stash-hotfix");
    const fixTypo = (current: string) => current.replace("## Instalation", "## Installation");

    it("starts unsolved: the typo is still on main", () => {
        const session = startTask(stashHotfix);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["back", "work"]);
    });

    it("is solved by stash, fix on main, switch back, pop", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
            "git stash pop",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with a named stash applied (and kept) and checkout", () => {
        const session = solve(stashHotfix, [
            'git stash push -m "profile avatar"',
            "git checkout main",
            { edit: "README.md", content: fixTypo },
            "git add README.md",
            "git commit",
            { commitMessage: "Fix README typo" },
            "git checkout feature/profile",
            "git stash apply",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getStashEntries()).toHaveLength(1);
    });

    it("is solved by switching back with 'switch -' and applying then dropping the stash", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            "git add README.md",
            'git commit -m "Fix typo"',
            "git switch -",
            "git stash apply",
            "git stash drop",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getStashEntries()).toHaveLength(0);
    });

    it("is solved through a short-lived hotfix branch merged into main", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            "git switch -c hotfix/readme-typo",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch main",
            "git merge hotfix/readme-typo",
            "git branch -d hotfix/readme-typo",
            "git switch feature/profile",
            "git stash pop",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved with staged work stashed and popped back with its index", () => {
        const session = solve(stashHotfix, [
            "git add src/profile.js",
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo"',
            "git switch feature/profile",
            "git stash pop --index",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved without a stash: a WIP commit undone with a mixed reset", () => {
        const session = solve(stashHotfix, [
            'git commit -am "WIP profile"',
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
            "git reset HEAD~1",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved without a stash: a WIP commit undone with a soft reset", () => {
        const session = solve(stashHotfix, [
            'git commit -am "WIP profile"',
            "git checkout main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git checkout feature/profile",
            "git reset --soft HEAD~1",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the typo is fixed on the feature branch", () => {
        const session = solve(stashHotfix, [{ edit: "README.md", content: fixTypo }, 'git commit -am "Fix typo"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is not solved when the stashed work is never brought back", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fixed", "back"]);
    });

    it("is not solved when the stash is dropped instead of applied", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
            "git stash drop",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fixed", "back"]);
    });

    it("is not solved when the fix on main is never committed", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            { edit: "README.md", content: fixTypo },
            "git switch feature/profile",
            "git stash pop",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["back", "work"]);
    });

    it("is not solved when the stash is popped on main and committed with the fix", () => {
        const session = solve(stashHotfix, [
            "git stash",
            "git switch main",
            "git stash pop",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("fixed");
        expect(metGoals(session)).not.toContain("back");
    });

    it("is not solved when the WIP commit stays on the feature branch", () => {
        const session = solve(stashHotfix, [
            'git commit -am "WIP profile"',
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fixed"]);
    });

    it("is not solved when the WIP commit is thrown away with a hard reset", () => {
        const session = solve(stashHotfix, [
            'git commit -am "WIP profile"',
            "git switch main",
            { edit: "README.md", content: fixTypo },
            'git commit -am "Fix typo in README"',
            "git switch feature/profile",
            "git reset --hard HEAD~1",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["fixed", "back"]);
    });
});

describe("advanced-stash-apply-branch", () => {
    const stashApply = task("advanced-stash-apply-branch");

    it("starts unsolved: the work is still in the stash", () => {
        const session = startTask(stashApply);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "clean", "debug-kept"]);
    });

    it("is solved by switch -c, popping the right entry and committing", () => {
        const session = solve(stashApply, [
            "git stash list",
            "git switch -c feature/search-filter",
            "git stash pop stash@{1}",
            'git commit -am "Add search filters"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by turning the stash entry into the branch", () => {
        const session = solve(stashApply, [
            "git stash branch feature/search-filter stash@{1}",
            "git add src/search.js",
            "git commit",
            { commitMessage: "Filter search results" },
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by checkout -b and applying the entry by number", () => {
        const session = solve(stashApply, [
            "git checkout -b feature/search-filter",
            "git stash apply 1",
            "git add .",
            'git commit -m "Search filters"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by applying on main and taking the changes onto the new branch", () => {
        const session = solve(stashApply, [
            "git stash apply stash@{1}",
            "git switch -c feature/search-filter",
            'git commit -am "Add search filters"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by branch + checkout, a quoted pop, and dropping nothing else", () => {
        const session = solve(stashApply, [
            "git branch feature/search-filter",
            "git checkout feature/search-filter",
            "git stash pop 'stash@{1}'",
            'git commit -am "Search filters"',
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
        expect(session.gitRepository.getStashEntries()).toHaveLength(1);
    });

    it("is solved by applying, committing and then dropping only the used entry", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search-filter",
            "git stash apply stash@{1}",
            "git add src/search.js",
            'git commit -m "Search filters"',
            "git stash drop stash@{1}",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the newest entry (the debug logging) is popped instead", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search-filter",
            "git stash pop",
            'git commit -am "Add search filters"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "clean"]);
    });

    it("is not solved when the newest entry is turned into the branch", () => {
        const session = solve(stashApply, ["git stash branch feature/search-filter", 'git commit -am "Search"']);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "clean"]);
    });

    it("is not solved when both entries end up in the commit", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search-filter",
            "git stash apply stash@{1}",
            "git stash apply stash@{0}",
            'git commit -am "Add search filters"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "clean", "debug-kept"]);
    });

    it("is not solved when the work is committed on main", () => {
        const session = solve(stashApply, [
            "git stash pop stash@{1}",
            'git commit -am "Add search filters"',
            "git branch feature/search-filter",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("main");
    });

    it("is not solved while the applied work is uncommitted", () => {
        const session = solve(stashApply, ["git switch -c feature/search-filter", "git stash pop stash@{1}"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "debug-kept"]);
    });

    it("is not solved when the stash is cleared afterwards", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search-filter",
            "git stash pop stash@{1}",
            'git commit -am "Add search filters"',
            "git stash clear",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["branch", "main", "clean"]);
    });

    it("is not solved when the debug logging is popped into the working tree afterwards", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search-filter",
            "git stash pop stash@{1}",
            'git commit -am "Add search filters"',
            "git stash pop",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["branch", "main"]);
    });

    it("is not solved on a branch with a different name", () => {
        const session = solve(stashApply, [
            "git switch -c feature/search",
            "git stash pop stash@{1}",
            'git commit -am "Add search filters"',
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["main", "clean", "debug-kept"]);
    });
});

// --------------------------------------------------------------------------------- slot 3

describe("advanced-pull-before-push", () => {
    const pullFirst = task("advanced-pull-before-push");

    it("starts unsolved: the push is rejected", () => {
        const session = startTask(pullFirst);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is solved by pull (merge) and push", () => {
        const session = solve(pullFirst, ["git push", "git pull", "git push"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pulling origin main explicitly and pushing", () => {
        const session = solve(pullFirst, ["git pull origin main", "git push"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pull --no-rebase and push by name", () => {
        const session = solve(pullFirst, ["git pull --no-rebase", "git push origin main"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pull --rebase and push by name", () => {
        const session = solve(pullFirst, ["git pull --rebase", "git push origin main"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by pull --rebase and a force-with-lease push that loses nothing", () => {
        const session = solve(pullFirst, ["git pull --rebase", "git push --force-with-lease"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by fetch, rebase onto origin/main and push", () => {
        const session = solve(pullFirst, ["git fetch", "git rebase origin/main", "git push"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by fetch, merge origin/main and push", () => {
        const session = solve(pullFirst, ["git fetch origin", "git merge origin/main", "git push"]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved by force-pushing over the colleague's commit", () => {
        const session = solve(pullFirst, ["git push --force"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["synced", "finished"]);
    });

    it("is not solved when the pulled result is never pushed", () => {
        const session = solve(pullFirst, ["git pull"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is not solved by fetching and pushing again, which is still rejected", () => {
        const session = solve(pullFirst, ["git fetch", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is not solved by pushing the commit to a new branch instead of main", () => {
        const session = solve(pullFirst, ["git switch -c feature/coupons", "git push -u origin feature/coupons"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["finished"]);
    });

    it("is not solved when the own commit is thrown away to match origin", () => {
        const session = solve(pullFirst, ["git fetch", "git reset --hard origin/main", "git push"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["synced", "finished"]);
    });
});

describe("advanced-release-tag", () => {
    const release = task("advanced-release-tag");

    it("starts unsolved: the release is not on main yet", () => {
        const session = startTask(release);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual([]);
    });

    it("is solved by merge, annotated tag and branch -d", () => {
        const session = solve(release, [
            "git switch main",
            "git merge release/2.0",
            'git tag -a v2.0.0 -m "Release 2.0.0"',
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by checkout, merge --no-ff with a message, lightweight tag and branch --delete", () => {
        const session = solve(release, [
            "git checkout main",
            'git merge --no-ff release/2.0 -m "Release 2.0.0"',
            "git tag v2.0.0",
            "git branch --delete release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by rebasing the release onto main and fast-forwarding", () => {
        const session = solve(release, [
            "git rebase main",
            "git switch main",
            "git merge release/2.0",
            "git tag v2.0.0 main",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved by merging main into the release first and fast-forwarding main", () => {
        const session = solve(release, [
            "git merge main",
            "git switch main",
            "git merge release/2.0",
            "git tag v2.0.0",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when an early tag is moved to the merge afterwards", () => {
        const session = solve(release, [
            "git tag v2.0.0",
            "git switch main",
            "git merge release/2.0",
            "git tag -f v2.0.0",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is solved when an early tag is deleted and created again, and the merged branch is force-deleted", () => {
        const session = solve(release, [
            "git tag v2.0.0",
            "git switch main",
            "git merge release/2.0",
            "git tag -d v2.0.0",
            'git tag -a v2.0.0 -m "Version 2.0.0"',
            "git branch -D release/2.0",
        ]);
        expect(session.isSolved(), transcript(session)).toBe(true);
    });

    it("is not solved when the release branch is tagged before the merge commit", () => {
        const session = solve(release, [
            "git tag v2.0.0",
            "git switch main",
            "git merge release/2.0",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "deleted"]);
    });

    it("is not solved when the release branch is force-deleted without merging", () => {
        const session = solve(release, ["git switch main", "git tag v2.0.0", "git branch -D release/2.0"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["tagged", "deleted"]);
    });

    it("is not solved when main is reset to the release, losing its own fix", () => {
        const session = solve(release, [
            "git switch main",
            "git reset --hard release/2.0",
            "git tag v2.0.0",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).not.toContain("merged");
    });

    it("is not solved when the release is merged into develop instead of main", () => {
        const session = solve(release, [
            "git switch develop",
            "git merge release/2.0",
            "git tag v2.0.0",
            "git branch -d release/2.0",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["deleted"]);
    });

    it("is not solved when develop is merged into main instead of the release", () => {
        const session = solve(release, [
            "git switch main",
            "git merge develop",
            "git tag v2.0.0",
            "git branch -D release/2.0",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["tagged", "deleted"]);
    });

    it("is not solved when the release branch is left behind", () => {
        const session = solve(release, ["git switch main", "git merge release/2.0", "git tag v2.0.0"]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "tagged"]);
    });

    it("is not solved when develop is deleted instead of the release branch", () => {
        const session = solve(release, [
            "git switch main",
            "git merge release/2.0",
            "git tag v2.0.0",
            "git branch -d develop",
        ]);
        expect(session.isSolved()).toBe(false);
        expect(metGoals(session)).toEqual(["merged", "tagged"]);
    });
});
