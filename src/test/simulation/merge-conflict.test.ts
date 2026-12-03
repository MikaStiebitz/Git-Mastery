import { beforeEach, describe, expect, it } from "vitest";
import { OPEN_MERGETOOL_MARKER, currentMergetoolPath, mergetoolResolved } from "~/commands/git/MergetoolCommand";
import { mergeConflict } from "~/simulation/scenarios/mergeConflict";
import type { SimulationSession } from "~/simulation/session";
import type { SimEvent } from "~/simulation/types";
import { missingStrings, play, said, save, sit } from "./sim-test-utils";

const NEW_HEADLINE = '    <h2 class="banner-title">Meet the new Lumo collection</h2>';
const OLD_HEADLINE = '    <h2 class="banner-title">Welcome to Lumo</h2>';
const COUPON = '    <a class="banner-coupon" href="/coupon">10% off your first order</a>';
const MARKERS = /^(<{7}|={7}|>{7})( |$)/m;

function banner(session: SimulationSession): string {
    return session.fileSystem.getFileContents("/src/banner.js") ?? "";
}

/**
 * What a person does in the editor: replace the whole conflict block, markers included, with the
 * lines they decided to keep. Works for a merge and a rebase alike (only the sides are swapped).
 */
function resolveBanner(session: SimulationSession, ...keep: string[]): SimEvent[] {
    const conflict = /^<{7} .*\n[\s\S]*?^>{7} .*\n/m;
    expect(banner(session)).toMatch(conflict);
    return save(session, "src/banner.js", banner(session).replace(conflict, keep.map(line => `${line}\n`).join("")));
}

function tipOnGitHub(session: SimulationSession): string | undefined {
    return session.gitRepository.getRemoteBranches("origin")["feature/new-banner"];
}

describe("case: merge conflict in the pull request (Sofia)", () => {
    beforeEach(() => localStorage.clear());

    it("opens in the middle of Sofia's merge, with only the banner script in conflict", () => {
        const session = sit(mergeConflict);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git fetch");
        expect(scrollback).toContain("main       -> origin/main");
        expect(scrollback).toContain("$ git merge origin/main");
        expect(scrollback).toContain("Auto-merging src/banner.css");
        expect(scrollback).toContain("CONFLICT (content): Merge conflict in src/banner.js");
        expect(scrollback).toContain("Automatic merge failed; fix conflicts and then commit the result.");

        const repo = session.gitRepository;
        expect(repo.getCurrentBranch()).toBe("feature/new-banner");
        expect(repo.isMerging()).toBe(true);
        expect(repo.getUnmergedPaths()).toEqual(["src/banner.js"]);
        expect(banner(session)).toMatch(MARKERS);
        // Her branch (the pull request) is already on GitHub, exactly as she last pushed it.
        expect(tipOnGitHub(session)).toBe(repo.getBranchTip("feature/new-banner"));

        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
    });

    it("has no teammate events: only the player's own steps can solve it", () => {
        expect(mergeConflict.interrupts ?? []).toEqual([]);
        expect(mergeConflict.reactions.every(reaction => !reaction.apply)).toBe(true);
        expect(mergeConflict.failures).toEqual([]);
    });

    it("is solved by the textbook route, with all three stars", () => {
        const session = sit(mergeConflict);
        resolveBanner(session, NEW_HEADLINE, COUPON);
        const events = play(session, "git add src/banner.js", "git merge --continue", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.mergeConflict.outro1");

        const repo = session.gitRepository;
        const merge = repo.getCommit(repo.getBranchTip("feature/new-banner")!)!;
        expect(merge.parents).toHaveLength(2);
        expect(tipOnGitHub(session)).toBe(merge.id);
    });

    it("accepts the commit dialog (git commit, then a message) instead of merge --continue", () => {
        const session = sit(mergeConflict);
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, "git add .");
        // Without -m, the page opens the message dialog; nothing is committed yet.
        const head = session.gitRepository.getHeadCommitId();
        expect(session.run("git commit").output).toEqual([]);
        expect(session.gitRepository.getHeadCommitId()).toBe(head);
        play(session, 'git commit -m "Merge origin/main into feature/new-banner"', "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("accepts commit -a on the edited file, which also marks the conflict as solved", () => {
        const session = sit(mergeConflict);
        resolveBanner(session, "  " + COUPON.trim(), NEW_HEADLINE); // order and indentation do not matter
        play(session, 'git commit -am "Merge main into the banner branch"', "git push origin feature/new-banner");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("accepts aborting the merge and starting it again (also with pull)", () => {
        for (const again of ["git merge origin/main", "git pull origin main"]) {
            const session = sit(mergeConflict);
            const aborted = play(session, "git merge --abort");
            expect(said(aborted)).toContain("sim.mergeConflict.r.mergeUndone");
            expect(banner(session)).not.toMatch(MARKERS);

            play(session, again);
            resolveBanner(session, NEW_HEADLINE, COUPON);
            play(session, "git add src/banner.js", 'git commit -m "Merge main"', "git push");
            expect(session.status, again).toBe("solved");
            expect(session.stars(), again).toMatchObject({ bonus: true, total: 3 });
        }
    });

    it("accepts a rebase onto origin/main and a force-push to her own branch", () => {
        for (const [rebase, push] of [
            ["git rebase origin/main", "git push --force-with-lease"],
            ["git pull --rebase origin main", "git push -f origin feature/new-banner"],
        ] as const) {
            const session = sit(mergeConflict);
            play(session, "git merge --abort", rebase);
            expect(session.gitRepository.getRebaseState(), rebase).not.toBeNull();
            resolveBanner(session, NEW_HEADLINE, COUPON);
            play(session, "git add src/banner.js", "git rebase --continue");
            expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);

            // Her commits were rewritten, so a plain push is turned down, and nothing is lost by it.
            const rejected = session.run("git push");
            expect(rejected.output.join("\n")).toMatch(/rejected/);
            expect(session.status).toBe("playing");

            play(session, push);
            expect(session.status, push).toBe("solved");
            expect(session.stars(), push).toMatchObject({ bonus: true, total: 3 });
            // A linear branch: her two commits, rewritten on top of main, and no merge commit.
            const tip = session.gitRepository.getCommit(tipOnGitHub(session)!)!;
            expect(tip.parents).toHaveLength(1);
        }
    });

    it("pushes back when one side is lost with --ours or --theirs, and is not solved by it", () => {
        const ours = sit(mergeConflict);
        expect(said(play(ours, "git checkout --ours src/banner.js"))).toContain("sim.mergeConflict.r.couponLost");
        play(ours, "git add src/banner.js", 'git commit -m "Merge main"', "git push");
        expect(ours.status).toBe("playing");
        expect(ours.goals().map(goal => goal.done)).toEqual([true, false, true]);

        const theirs = sit(mergeConflict);
        expect(said(play(theirs, "git restore --theirs src/banner.js"))).toContain("sim.mergeConflict.r.headlineLost");
        play(theirs, "git add src/banner.js", "git merge --continue", "git push");
        expect(theirs.status).toBe("playing");

        // Fixing it in a follow-up commit is fine: no markers were ever committed.
        save(theirs, "src/banner.js", banner(theirs).replace(OLD_HEADLINE, NEW_HEADLINE));
        play(theirs, 'git commit -am "Bring back the new headline"', "git push");
        expect(theirs.status).toBe("solved");
        expect(theirs.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("notices a line deleted by hand, the old headline kept next to the new one, or a doubled line", () => {
        const deleted = sit(mergeConflict);
        expect(said(resolveBanner(deleted, NEW_HEADLINE))).toContain("sim.mergeConflict.r.couponLost");

        const both = sit(mergeConflict);
        // Only the three marker lines deleted: both blocks stay, the old headline with them.
        const events = save(both, "src/banner.js", banner(both).replace(/^(<{7}|={7}|>{7}).*\n/gm, ""));
        expect(said(events)).toContain("sim.mergeConflict.r.twoHeadlines");
        play(both, "git add src/banner.js", "git merge --continue", "git push");
        expect(both.status).toBe("playing");
        expect(both.goals().map(goal => goal.done)).toEqual([true, false, true]);

        // Each change exactly once: a doubled headline is not what Sofia asked for either.
        const twice = sit(mergeConflict);
        resolveBanner(twice, NEW_HEADLINE, NEW_HEADLINE, COUPON);
        play(twice, "git add src/banner.js", "git merge --continue", "git push");
        expect(twice.status).toBe("playing");
        expect(twice.goals().map(goal => goal.done)).toEqual([true, false, true]);
    });

    it("asks whether Git has to be told, when committing before git add", () => {
        for (const command of ['git commit -m "Merge main"', "git merge --continue"]) {
            const fresh = sit(mergeConflict);
            resolveBanner(fresh, NEW_HEADLINE, COUPON);
            expect(said(play(fresh, command)), command).toContain("sim.mergeConflict.r.notMarked");
        }
        // With the markers still in the file, Git's own words say enough.
        const early = sit(mergeConflict);
        expect(said(play(early, "git merge --continue"))).not.toContain("sim.mergeConflict.r.notMarked");
    });

    it("loses the bonus when markers are committed, pushed and then fixed in a second commit", () => {
        const session = sit(mergeConflict);
        const committed = play(session, 'git commit -am "Merge main"');
        expect(said(committed)).toEqual([
            "sim.mergeConflict.r.markersCommitted1",
            "sim.mergeConflict.r.markersCommitted2",
        ]);
        play(session, "git push");
        expect(session.goals().map(goal => goal.done)).toEqual([true, false, true]);

        // The fix in the editor alone is not enough: it is not committed yet.
        resolveBanner(session, NEW_HEADLINE, COUPON);
        expect(session.goals().map(goal => goal.done)).toEqual([false, false, true]);
        play(session, 'git commit -am "Remove conflict markers"', "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("loses the bonus too when the second commit comes before the push: both go up", () => {
        const session = sit(mergeConflict);
        play(session, "git add src/banner.js", "git merge --continue");
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, 'git commit -am "Remove conflict markers"', "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("keeps the bonus when the marker commit is amended before anything reaches GitHub", () => {
        const session = sit(mergeConflict);
        const committed = play(session, "git add src/banner.js", "git merge --continue");
        expect(said(committed)).toContain("sim.mergeConflict.r.markersCommitted1");
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, "git commit -a --amend --no-edit", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("does not count a squash merge: Tim's lines are copied, but GitHub still sees the conflict", () => {
        const session = sit(mergeConflict);
        play(session, "git merge --abort", "git merge --squash origin/main");
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, "git add src/banner.js", 'git commit -m "Bring in main"', "git push");
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([false, true, false]);
    });

    it("does not count a merge that loses one side of another file (Tim's coupon style)", () => {
        const session = sit(mergeConflict);
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, "git checkout HEAD -- src/banner.css");
        play(session, "git add src/banner.js", "git merge --continue", "git push");
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([true, false, true]);
    });

    it("does not count throwing Sofia's work away for main's version", () => {
        const session = sit(mergeConflict);
        play(session, "git reset --hard origin/main", "git push --force");
        expect(session.status).toBe("playing");
        expect(session.goals().find(goal => goal.id === "merged")!.done).toBe(false);
    });

    it("does not take a push to main (it is protected)", () => {
        const session = sit(mergeConflict);
        resolveBanner(session, NEW_HEADLINE, COUPON);
        play(session, "git add src/banner.js", "git merge --continue");
        const mainBefore = session.gitRepository.getRemoteBranches("origin").main;
        const events = play(session, "git push origin feature/new-banner:main");
        expect(said(events)).toContain("sim.mergeConflict.r.pushMain");
        expect(session.gitRepository.getRemoteBranches("origin").main).toBe(mainBefore);
        expect(session.status).toBe("playing");
    });

    it("solves through `git mergetool`, which opens the conflict editor and stages the file", () => {
        const session = sit(mergeConflict);
        const { output } = session.run("git mergetool");
        expect(output).toContain(`${OPEN_MERGETOOL_MARKER}src/banner.js`);
        expect(currentMergetoolPath(session.gitRepository)).toBe("src/banner.js");
        // What the page does when the conflict editor is saved with every conflict resolved.
        const conflict = /^<{7} .*\n[\s\S]*?^>{7} .*\n/m;
        session.fileSystem.writeFile(
            "/src/banner.js",
            banner(session).replace(conflict, `${NEW_HEADLINE}\n${COUPON}\n`),
        );
        mergetoolResolved(session.gitRepository);
        session.afterEdit();
        expect(session.gitRepository.getUnmergedPaths()).toEqual([]);
        play(session, "git merge --continue", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ total: 3 });
    });

    it("points to nano when another editor is not there", () => {
        for (const command of ["vim src/banner.js", "code src/banner.js"]) {
            const session = sit(mergeConflict);
            expect(said(play(session, command)), command).toContain("sim.mergeConflict.r.editor");
        }
    });

    it("comments on the first status during the conflict, once", () => {
        const session = sit(mergeConflict);
        expect(said(play(session, "git status"))).toContain("sim.mergeConflict.r.status");
        expect(said(play(session, "git status"))).not.toContain("sim.mergeConflict.r.status");
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(mergeConflict);
        expect(said(session.hint())).toEqual(["sim.mergeConflict.hint2"]);
        resolveBanner(session, NEW_HEADLINE, COUPON);
        expect(said(session.hint())).toEqual(["sim.mergeConflict.hint3"]);
        play(session, "git add src/banner.js", "git merge --continue", "git push");
        expect(session.stars()).toMatchObject({ noHints: false, total: 2 });

        const aborted = sit(mergeConflict);
        play(aborted, "git merge --abort");
        expect(said(aborted.hint())).toEqual(["sim.mergeConflict.hint1"]);
        play(aborted, "git merge origin/main");
        expect(said(aborted.hint())).toEqual(["sim.mergeConflict.hint2"]);
        expect(said(aborted.hint())).toEqual(["sim.mergeConflict.hint4"]);
        expect(aborted.hasHint()).toBe(false);
    });

    it("answers each question once", () => {
        const session = sit(mergeConflict);
        for (const question of mergeConflict.questions) {
            expect(said(session.ask(question.id))).toEqual([question.askKey, ...question.answer.map(l => l.key)]);
            expect(session.ask(question.id)).toEqual([]);
        }
        expect(mergeConflict.questions).toHaveLength(3);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(mergeConflict, "en")).toEqual([]);
        expect(missingStrings(mergeConflict, "de")).toEqual([]);
    });
});
