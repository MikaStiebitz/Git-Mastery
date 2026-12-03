import { beforeEach, describe, expect, it } from "vitest";
import { hotfixStash } from "~/simulation/scenarios/hotfixStash";
import type { SimulationSession } from "~/simulation/session";
import { missingStrings, play, said, save, sit } from "./sim-test-utils";

/** `src/price.js` with the fix: what saving it in nano after changing the one digit leaves behind. */
const FIXED_PRICE = `// Prices are stored in cents: 1990 means 19.90 €.
export function formatPrice(cents) {
  return \`\${(cents / 100).toFixed(2)} €\`;
}
`;

const PRICE = "src/price.js";
const WISHLIST = "src/wishlist.js";
const STYLES = "src/wishlist.css";

/** Kenji's half-done files as they are right now. */
function wip(session: SimulationSession): { js: string | null; css: string | null } {
    return {
        js: session.fileSystem.getFileContents(`/${WISHLIST}`),
        css: session.fileSystem.getFileContents(`/${STYLES}`),
    };
}

function originMain(session: SimulationSession): string | undefined {
    return session.gitRepository.getRemoteBranches("origin").main;
}

/** Change the one digit in nano. */
function fixPrice(session: SimulationSession): string[] {
    return said(save(session, PRICE, FIXED_PRICE));
}

/** Everything is back the way Kenji left it: same branch, same files. */
function expectWorkBack(session: SimulationSession, before: ReturnType<typeof wip>) {
    expect(session.gitRepository.getCurrentBranch()).toBe("feature/wishlist");
    expect(wip(session)).toEqual(before);
}

describe("case: hotfix in the middle of a feature (Kenji)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Kenji's status and the refused switch, with nothing done yet", () => {
        const session = sit(hotfixStash);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git status");
        expect(scrollback).toContain("On branch feature/wishlist");
        expect(scrollback).toMatch(/modified:\s+src\/wishlist\.js/);
        expect(scrollback).toContain("Untracked files:");
        expect(scrollback).toContain("\tsrc/wishlist.css");
        expect(scrollback).toContain("$ git switch main");
        expect(scrollback).toContain(
            "error: Your local changes to the following files would be overwritten by checkout:",
        );
        expect(scrollback).toContain("Aborting");

        // The bug is the same on both branches, and GitHub's main is exactly Kenji's main.
        const repo = session.gitRepository;
        const main = repo.getBranchTip("main")!;
        expect(repo.getCurrentBranch()).toBe("feature/wishlist");
        expect(repo.treeOf(main)[PRICE]).toContain("toFixed(1)");
        expect(repo.treeOf(repo.getBranchTip("feature/wishlist")!)[PRICE]).toBe(repo.treeOf(main)[PRICE]);
        expect(originMain(session)).toBe(main);

        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
    });

    it("is solved by the textbook route, with all three stars", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, "git stash -u", "git switch main");
        expect(wip(session)).toEqual({ js: null, css: null });
        fixPrice(session);
        const pushed = play(session, 'git commit -am "Fix: show prices with two decimals"', "git push");
        expect(said(pushed)).toContain("sim.hotfixStash.r.deployed");
        expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);

        expect(said(play(session, "git switch feature/wishlist"))).toContain("sim.hotfixStash.r.whereIsMyWork");
        const events = play(session, "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.hotfixStash.outro1");
        expectWorkBack(session, before);
    });

    it("accepts a stash without -u and only price.js added on main (the stylesheet just comes along)", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, "git stash", "git checkout main");
        expect(wip(session)).toEqual({ js: null, css: before.css });
        fixPrice(session);
        play(session, `git add ${PRICE}`, 'git commit -m "Fix price format"', "git push origin main");
        play(session, "git checkout feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
        expectWorkBack(session, before);
    });

    it("accepts a stash without -u and commit -a, which leaves the untracked stylesheet out", () => {
        const session = sit(hotfixStash);
        play(session, "git stash", "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push", "git switch -", "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts stashing only wishlist.js", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, `git stash push ${WISHLIST}`, "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push", "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expectWorkBack(session, before);
    });

    it("accepts a hotfix branch made from origin/main and pushed to main", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, "git stash -u", "git switch -c hotfix origin/main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push origin hotfix:main");
        expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);
        play(session, "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
        expectWorkBack(session, before);
    });

    it("accepts reverting yesterday's commit instead of editing by hand", () => {
        const session = sit(hotfixStash);
        play(session, "git stash -u", "git switch main");
        const tims = session.gitRepository.abbrev(session.gitRepository.resolveCommit("HEAD")!);
        play(session, `git revert --no-edit ${tims}`, "git push", "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("accepts a work-in-progress commit that is taken back afterwards", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, "git add -A", 'git commit -m "WIP wishlist"', "git switch main");
        expect(wip(session)).toEqual({ js: null, css: null });
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push");
        expect(said(play(session, "git switch feature/wishlist"))).toContain("sim.hotfixStash.r.wipCommitted");
        // The files are all there, but Kenji's half-done code is still a commit.
        expect(wip(session)).toEqual(before);
        expect(session.status).toBe("playing");

        play(session, "git reset HEAD~1");
        expect(session.status).toBe("solved");
        expectWorkBack(session, before);
    });

    it("accepts a WIP commit of the tracked file only, taken back with a soft reset", () => {
        const session = sit(hotfixStash);
        play(session, 'git commit -am "WIP"', "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push", "git switch feature/wishlist");
        expect(session.status).toBe("playing");
        play(session, "git reset --soft HEAD~1");
        expect(session.status).toBe("solved");
    });

    it.each(["git merge --no-edit main", "git rebase main"])(
        "accepts bringing the fix into the feature branch too, with `%s`",
        integrate => {
            const session = sit(hotfixStash);
            const before = wip(session);
            play(session, "git stash -u", "git switch main");
            fixPrice(session);
            play(session, 'git commit -am "Fix price format"', "git push", "git switch feature/wishlist", integrate);
            expect(session.status).toBe("playing");
            play(session, "git stash pop");
            expect(session.status).toBe("solved");
            expectWorkBack(session, before);
        },
    );

    it("lets the fix go out last, once Kenji already has his wishlist back", () => {
        const session = sit(hotfixStash);
        play(session, "git stash -u", "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"');
        expect(said(play(session, "git switch feature/wishlist"))).toContain("sim.hotfixStash.r.whereIsMyWork");
        expect(said(play(session, "git stash pop"))).toContain("sim.hotfixStash.r.workBack");
        expect(session.goals().map(goal => goal.done)).toEqual([false, false, false]);
        const events = play(session, "git push origin main");
        expect(session.status).toBe("solved");
        expect(said(events)).toContain("sim.hotfixStash.outro1");
    });

    it("stops the stylesheet on its way into the hotfix, and costs the bonus if it went out anyway", () => {
        const session = sit(hotfixStash);
        play(session, "git stash", "git switch main");
        fixPrice(session);
        expect(said(play(session, "git add ."))).toContain("sim.hotfixStash.r.stylesInHotfix");

        play(session, 'git commit -m "Fix price format"', "git push");
        expect(session.goals().map(goal => goal.done)).toEqual([true, false, false]);
        expect(session.gitRepository.treeOf(originMain(session)!)[STYLES]).toBeDefined();

        // Taken out again with a second commit: the goal is met, the one clean commit is not.
        play(session, `git rm --cached ${STYLES}`, 'git commit -m "Remove wishlist.css"', "git push");
        expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);
        play(session, "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("does not take git add -A on main either", () => {
        const session = sit(hotfixStash);
        play(session, "git stash", "git switch main");
        fixPrice(session);
        expect(said(play(session, "git add -A"))).toContain("sim.hotfixStash.r.stylesInHotfix");
        play(session, 'git commit -m "Fix price format"', "git push");
        // Now tracked on main and unknown on the feature branch, the stylesheet stays behind on switching.
        expect(said(play(session, "git switch feature/wishlist", "git stash pop"))).toContain(
            "sim.hotfixStash.r.whereIsMyWork",
        );
        expect(session.fileSystem.getFileContents(`/${STYLES}`)).toBeNull();
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([true, false, false]);
    });

    it("notices the fix landing on top of the feature branch, which does not ship it", () => {
        const session = sit(hotfixStash);
        fixPrice(session);
        const events = play(session, `git add ${PRICE}`, 'git commit -m "Fix price format"');
        expect(said(events)).toContain("sim.hotfixStash.r.fixOnFeature");
        play(session, "git push");
        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
    });

    it("does not take a hotfix branch made from the feature branch: Kenji's commits would go live", () => {
        const session = sit(hotfixStash);
        play(session, "git stash -u", "git switch -c hotfix");
        fixPrice(session);
        expect(said(play(session, 'git commit -am "Fix price format"'))).toContain("sim.hotfixStash.r.fixOnFeature");
        play(session, "git push origin hotfix:main", "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([true, false, true]);
    });

    it("objects to a stash popped on main, which keeps the entry and can be cleaned up", () => {
        const session = sit(hotfixStash);
        const before = wip(session);
        play(session, "git stash", "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push");
        expect(said(play(session, "git stash pop"))).toContain("sim.hotfixStash.r.workOnMain");
        expect(session.gitRepository.getStashEntries()).toHaveLength(1);
        expect(session.status).toBe("playing");

        play(session, "git reset --hard", "git switch feature/wishlist", "git stash pop");
        expect(session.status).toBe("solved");
        expectWorkBack(session, before);
    });

    it.each([
        "git switch -f main",
        "git checkout -f main",
        "git switch --discard-changes main",
        `git restore ${WISHLIST}`,
        "git checkout -- .",
        "git reset --hard",
    ])("fails when `%s` throws the uncommitted wishlist away", command => {
        const session = sit(hotfixStash);
        const events = play(session, command);
        expect(session.status).toBe("failed");
        expect(session.getFailure()).toMatchObject({ id: "workLost", command });
        expect(said(events)).toContain("sim.hotfixStash.f.workLost.line1");
    });

    it("fails when the hunk picker of `git restore -p` discards the wishlist, and names that command", () => {
        const session = sit(hotfixStash);
        const command = `git restore -p ${WISHLIST}`;
        play(session, command);
        expect(session.status).toBe("playing");
        const pending = session.gitRepository.getPatchSession()!;
        expect(pending.command).toBe(command);
        const answers = pending.files.flatMap(file => file.hunks.map(() => "y" as const));
        const { applied } = session.gitRepository.finishPatchSession(answers);
        expect(applied).toBe(true);
        const events = session.afterEdit(pending.command);
        expect(session.getFailure()).toMatchObject({ id: "workLost", command });
        expect(said(events)).toContain("sim.hotfixStash.f.workLost.line1");
    });

    it("fails when the stash is dropped or cleared before it was popped", () => {
        const dropped = sit(hotfixStash);
        play(dropped, "git stash -u", "git stash drop");
        expect(dropped.getFailure()).toMatchObject({ id: "workLost", command: "git stash drop" });

        const cleared = sit(hotfixStash);
        play(cleared, "git stash", "git switch main", "git stash clear");
        expect(cleared.getFailure()).toMatchObject({ id: "workLost", command: "git stash clear" });
    });

    it("fails when the new stylesheet is deleted", () => {
        const session = sit(hotfixStash);
        play(session, "git stash", "git switch main", `rm ${STYLES}`);
        expect(session.getFailure()).toMatchObject({ id: "workLost" });
    });

    it("fails when `git clean` sweeps the untracked stylesheet away, and not on a dry run", () => {
        const dryRun = sit(hotfixStash);
        play(dryRun, "git clean -n");
        expect(dryRun.status).toBe("playing");

        const session = sit(hotfixStash);
        play(session, "git stash", "git clean -fd");
        expect(session.getFailure()).toMatchObject({ id: "workLost", command: "git clean -fd" });
    });

    it("does not fail a WIP commit undone with reset --hard: the reflog still has it", () => {
        const session = sit(hotfixStash);
        play(session, "git add -A", 'git commit -m "WIP"', "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push", "git switch feature/wishlist");
        const lost = play(session, "git reset --hard HEAD~1");
        expect(session.status).toBe("playing");
        expect(said(lost)).toContain("sim.hotfixStash.r.whereIsMyWork");
        expect(said(play(session, "git reset --hard HEAD@{1}"))).toContain("sim.hotfixStash.r.workBack");
        play(session, "git reset HEAD~1");
        expect(session.status).toBe("solved");
    });

    it("fails when main on GitHub is rewritten or deleted", () => {
        const rewritten = sit(hotfixStash);
        play(rewritten, "git stash -u", "git switch main", "git reset --hard HEAD~1");
        fixPrice(rewritten);
        play(rewritten, 'git commit -am "Fix price format"', "git push --force");
        expect(rewritten.getFailure()).toMatchObject({ id: "mainRewritten", command: "git push --force" });

        const deleted = sit(hotfixStash);
        play(deleted, "git push origin --delete main");
        expect(deleted.getFailure()).toMatchObject({ id: "mainRewritten" });
    });

    it("fails when a hotfix that already went out is amended and force-pushed over", () => {
        const session = sit(hotfixStash);
        play(session, "git stash", "git switch main");
        fixPrice(session);
        play(session, "git add .", 'git commit -m "Fix price format"', "git push");
        play(session, `git rm --cached ${STYLES}`, 'git commit --amend -m "Fix price format"');
        expect(session.status).toBe("playing");
        play(session, "git push --force");
        expect(session.getFailure()).toMatchObject({ id: "mainRewritten" });
    });

    it("does not fail a force push that only adds the fix", () => {
        const session = sit(hotfixStash);
        play(session, "git stash -u", "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push --force", "git switch feature/wishlist");
        play(session, "git stash pop");
        expect(session.status).toBe("solved");
    });

    it("is not solved by stashing and popping on the spot, or by looking around", () => {
        const session = sit(hotfixStash);
        play(
            session,
            "git stash -u",
            "git stash pop",
            "git status",
            "git log --oneline",
            "git fetch",
            "git stash list",
        );
        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
    });

    it("answers the refused switch, git worktree and other editors", () => {
        const session = sit(hotfixStash);
        expect(said(play(session, "git switch main"))).toContain("sim.hotfixStash.r.switchRefused");
        expect(said(play(session, "git worktree add ../hotfix main"))).toContain("sim.hotfixStash.r.worktree");
        expect(said(play(session, "sed -i s/toFixed(1)/toFixed(2)/ src/price.js"))).toContain(
            "sim.hotfixStash.r.editor",
        );
        expect(session.status).toBe("playing");
    });

    it("comments on the first look at status once", () => {
        const session = sit(hotfixStash);
        expect(said(play(session, "git status"))).toContain("sim.hotfixStash.r.status");
        expect(said(play(session, "git status"))).not.toContain("sim.hotfixStash.r.status");
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(hotfixStash);
        expect(said(session.hint())).toEqual(["sim.hotfixStash.hint1"]);
        play(session, "git stash -u", "git switch main");
        expect(said(session.hint())).toEqual(["sim.hotfixStash.hint2"]);
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push");
        expect(said(session.hint())).toEqual(["sim.hotfixStash.hint3"]);
        expect(said(session.hint())).toEqual(["sim.hotfixStash.hint4"]);
        expect(session.hint()).toEqual([]);
        play(session, "git switch feature/wishlist", "git stash pop");
        expect(session.stars()).toMatchObject({ noHints: false, total: 2 });
    });

    it("skips the hints that no longer fit", () => {
        const session = sit(hotfixStash);
        play(session, "git stash -u", "git switch main");
        fixPrice(session);
        play(session, 'git commit -am "Fix price format"', "git push");
        expect(said(session.hint())).toEqual(["sim.hotfixStash.hint3"]);
    });

    it("answers each question once", () => {
        const session = sit(hotfixStash);
        expect(said(session.ask("commit"))).toEqual(["sim.hotfixStash.q.commit", "sim.hotfixStash.a.commit"]);
        expect(session.ask("commit")).toEqual([]);
        expect(said(session.ask("main"))).toEqual(["sim.hotfixStash.q.main", "sim.hotfixStash.a.main"]);
        expect(said(session.ask("ship"))).toEqual(["sim.hotfixStash.q.ship", "sim.hotfixStash.a.ship"]);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(hotfixStash, "en")).toEqual([]);
        expect(missingStrings(hotfixStash, "de")).toEqual([]);
    });
});
