import { beforeEach, describe, expect, it } from "vitest";
import { pushRejected } from "~/simulation/scenarios/pushRejected";
import type { SimulationSession } from "~/simulation/session";
import { missingStrings, play, said, sit } from "./sim-test-utils";

/** The id Git would print for Malik's original commit, for routes that name it. */
function malikCommit(session: SimulationSession): string {
    return session.gitRepository.abbrev(session.gitRepository.getBranchTip("main")!);
}

function originMain(session: SimulationSession): string | undefined {
    return session.gitRepository.getRemoteBranches("origin").main;
}

describe("case: push rejected (Malik)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Malik's rejected push, with nothing done yet", () => {
        const session = sit(pushRejected);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git push");
        expect(scrollback).toContain(" ! [rejected]        main -> main (fetch first)");
        expect(scrollback).toContain("hint: Updates were rejected because the remote contains work that you do not");
        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");

        // Aylin's two commits are on GitHub and nowhere on Malik's laptop yet.
        const repo = session.gitRepository;
        expect(repo.revList([originMain(session)!], [repo.getBranchTip("main")!])).toHaveLength(2);
        expect(repo.getRemoteTrackingRefs()["origin/main"]).not.toBe(originMain(session));
    });

    it("is solved by pull --rebase and push, twice, with all three stars", () => {
        const session = sit(pushRejected);
        const first = play(session, "git pull --rebase");
        expect(session.status).toBe("playing");

        const rejected = play(session, "git push");
        expect(said(rejected)).toEqual(["sim.pushRejected.jonasHotfix", "sim.pushRejected.r.rejectedAgain"]);
        expect(session.goals().every(goal => !goal.done)).toBe(true);

        const fetched = play(session, "git pull --rebase");
        expect(said(fetched)).toContain("sim.pushRejected.r.fetchedAgain");
        const done = play(session, "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(done)).toContain("sim.pushRejected.outro1");
        expect(said([...first, ...done])).not.toContain("sim.pushRejected.r.mergeCommit");
    });

    it("lets Jonas push exactly once, and never before Malik's main has Aylin's work", () => {
        const session = sit(pushRejected);
        expect(said(play(session, "git push"))).not.toContain("sim.pushRejected.jonasHotfix");
        expect(said(play(session, "git fetch", "git push"))).not.toContain("sim.pushRejected.jonasHotfix");

        play(session, "git rebase origin/main");
        expect(said(play(session, "git push"))).toContain("sim.pushRejected.jonasHotfix");
        expect(said(play(session, "git push"))).not.toContain("sim.pushRejected.jonasHotfix");
    });

    it("is never solved by Jonas's push alone", () => {
        const session = sit(pushRejected);
        play(session, "git pull --rebase", "git push", "git push", "git status");
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([false, false, false]);
    });

    it("accepts plain pull and push twice, but the merge commits cost the bonus", () => {
        const session = sit(pushRejected);
        expect(said(play(session, "git pull"))).toContain("sim.pushRejected.r.mergeCommit");
        expect(said(play(session, "git push"))).toContain("sim.pushRejected.r.rejectedAgain");
        expect(said(play(session, "git pull"))).toContain("sim.pushRejected.r.fetchedAgain");
        play(session, "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("accepts chained pull -r && push, the way people type it", () => {
        const session = sit(pushRejected);
        play(session, "git pull -r && git push");
        expect(session.status).toBe("playing");
        play(session, "git pull -r && git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts fetch and rebase onto origin/main, twice", () => {
        const session = sit(pushRejected);
        play(session, "git fetch", "git rebase origin/main", "git push");
        play(session, "git fetch", "git rebase origin/main", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("accepts fetch and merge origin/main, without the bonus", () => {
        const session = sit(pushRejected);
        play(session, "git fetch", "git merge origin/main", "git push");
        play(session, "git fetch", "git merge origin/main", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false });
    });

    it("keeps the bonus when the unpushed merge commit is redone as a rebase", () => {
        const session = sit(pushRejected);
        expect(said(play(session, "git pull"))).toContain("sim.pushRejected.r.mergeCommit");
        play(session, "git rebase origin/main", "git push", "git pull --rebase", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts reset --hard origin/main and cherry-picking Malik's commit back", () => {
        const session = sit(pushRejected);
        const lost = play(session, "git fetch", "git reset --hard origin/main");
        expect(said(lost)).toContain("sim.pushRejected.r.malikGone");
        expect(session.goals().map(goal => goal.done)).toEqual([false, false, false]);

        const back = play(session, "git cherry-pick ORIG_HEAD");
        expect(said(back)).toContain("sim.pushRejected.r.malikBack");
        play(session, "git push");
        play(session, "git fetch", "git reset --hard origin/main", "git cherry-pick ORIG_HEAD", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts cherry-picking Malik's commit by its id", () => {
        const session = sit(pushRejected);
        const id = malikCommit(session);
        play(session, "git fetch", "git reset --hard origin/main", `git cherry-pick ${id}`, "git push");
        play(session, "git pull --rebase", "git push");
        expect(session.status).toBe("solved");
    });

    it("accepts squashing a merge into one commit with reset --soft (judged by content)", () => {
        const session = sit(pushRejected);
        play(session, "git fetch", "git merge origin/main", "git reset --soft origin/main");
        play(session, "git commit -m 'Add rate limiting to /login'", "git push");
        play(session, "git pull --rebase", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts uncommitting, stashing, pulling and committing again", () => {
        const session = sit(pushRejected);
        play(session, "git reset --soft HEAD~1", "git stash", "git pull", "git stash pop");
        play(session, "git add .", "git commit -m 'Add rate limiting to /login'", "git push");
        play(session, "git pull --rebase", "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("does not take reset --soft origin/main straight from Malik's commit: that undoes Aylin's work", () => {
        const session = sit(pushRejected);
        const events = play(session, "git fetch", "git reset --soft origin/main");
        expect(said(events)).toContain("sim.pushRejected.r.aylinUndone");

        play(session, "git commit -m 'Add rate limiting to /login'", "git push", "git pull --rebase", "git push");
        // Malik's change is up and nothing was force-pushed, but Aylin's files are back to the old version.
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([false, true, true]);
    });

    it("fails when a force push drops Aylin's commits", () => {
        const session = sit(pushRejected);
        const events = play(session, "git push --force");
        expect(session.status).toBe("failed");
        expect(session.getFailure()?.id).toBe("aylinLost");
        expect(said(events)).toContain("sim.pushRejected.f.aylinLost.line1");
    });

    it("fails when --force-with-lease runs right after a fetch, without integrating", () => {
        const session = sit(pushRejected);
        play(session, "git fetch", "git push --force-with-lease");
        expect(session.getFailure()?.id).toBe("aylinLost");
    });

    it("fails when deleting main on GitHub", () => {
        const session = sit(pushRejected);
        play(session, "git push origin --delete main");
        expect(session.getFailure()?.id).toBe("aylinLost");
    });

    it("does not count removing the remote on the laptop as losing work on GitHub", () => {
        const session = sit(pushRejected);
        play(session, "git remote remove origin");
        expect(session.status).toBe("playing");
    });

    it("stays playable and solvable after pointing origin at GitHub's SSH address", () => {
        const session = sit(pushRejected);
        play(session, "git remote set-url origin git@github.com:lumo/lumo-api.git");
        expect(session.status).toBe("playing");
        expect(said(play(session, "git pull --rebase", "git push"))).toContain("sim.pushRejected.jonasHotfix");
        expect(said(play(session, "git pull --rebase"))).toContain("sim.pushRejected.r.fetchedAgain");
        play(session, "git push");
        expect(session.status).toBe("solved");
    });

    it("lets Jonas's push count when origin goes by another name", () => {
        const session = sit(pushRejected);
        play(session, "git remote rename origin gh", "git pull --rebase");
        const rejected = play(session, "git push");
        expect(said(rejected)).toEqual(["sim.pushRejected.jonasHotfix", "sim.pushRejected.r.rejectedAgain"]);
        const repo = session.gitRepository;
        expect(repo.getCommit(repo.getRemoteBranches("gh").main!)?.author).toMatch(/^Jonas/);
        expect(said(play(session, "git pull --rebase"))).toContain("sim.pushRejected.r.fetchedAgain");
        play(session, "git push");
        expect(session.status).toBe("solved");

        const forced = sit(pushRejected);
        play(forced, "git remote rename origin gh", "git pull --rebase", "git push --force");
        expect(forced.getFailure()?.id).toBe("jonasLost");
    });

    it("fails when a force push after integrating Aylin's work drops Jonas's hotfix", () => {
        const session = sit(pushRejected);
        const events = play(session, "git pull --rebase", "git push -f");
        expect(said(events)).toContain("sim.pushRejected.jonasHotfix");
        expect(session.status).toBe("failed");
        expect(session.getFailure()?.id).toBe("jonasLost");
        expect(said(events)).toContain("sim.pushRejected.f.jonasLost.line1");
    });

    it("praises --force-with-lease for refusing to drop commits it never fetched", () => {
        const session = sit(pushRejected);
        const start = session.gitRepository.getRemoteBranches("origin").main;
        const atStart = play(session, "git push --force-with-lease");
        expect(said(atStart)).toContain("sim.pushRejected.r.leaseSaved");
        expect(originMain(session)).toBe(start);
        expect(session.status).toBe("playing");

        // And again when Jonas sneaks in: the lease still expects Aylin's tip.
        const fresh = sit(pushRejected);
        const events = play(fresh, "git pull --rebase", "git push --force-with-lease");
        expect(said(events)).toContain("sim.pushRejected.jonasHotfix");
        expect(said(events)).toContain("sim.pushRejected.r.leaseSaved");
        expect(fresh.status).toBe("playing");
    });

    it("does not fail a force push that happens to be a fast-forward", () => {
        const session = sit(pushRejected);
        play(session, "git pull --rebase", "git push", "git pull --rebase", "git push --force");
        expect(session.status).toBe("solved");
    });

    it("comments on a force push that went well but leaves the case open", () => {
        const session = sit(pushRejected);
        play(session, "git pull --rebase", "git push", "git fetch");
        play(session, "git switch --detach origin/main", "git cherry-pick main");
        const forced = play(session, "git push --force origin HEAD:main");
        expect(said(forced)).toContain("sim.pushRejected.r.forcedOk");
        expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);

        play(session, "git switch main", "git reset --hard origin/main");
        expect(session.status).toBe("solved");
    });

    it("reminds Malik that lumo-api has no pull requests when the work goes to another branch", () => {
        const session = sit(pushRejected);
        const events = play(session, "git push origin main:malik/rate-limit");
        expect(said(events)).toContain("sim.pushRejected.r.otherBranch");
        expect(session.status).toBe("playing");
        expect(session.goals().every(goal => !goal.done)).toBe(true);
    });

    it("answers a change to his git config itself, and looks first on status or log", () => {
        // Reading the config is fine, in every spelling, Git 2.46's `get` and `list` included.
        for (const command of [
            "git config --get user.name",
            "git config --global --get-all user.name",
            "git config --get-regexp user",
            "git config --list",
            "git config -l",
            "git config --global --list",
            "git config get user.name",
            "git config get --global user.name",
            "git config list",
            "git config list --global",
            "git config user.name",
        ]) {
            expect(said(play(sit(pushRejected), command)), command).not.toContain("sim.pushRejected.r.config");
        }
        for (const command of [
            "git config pull.rebase true",
            "git config --global pull.rebase true",
            "git config --unset pull.rebase",
            "git config set pull.rebase true",
            "git config set --global pull.rebase true",
            "git config unset pull.rebase",
        ]) {
            expect(said(play(sit(pushRejected), command)), command).toContain("sim.pushRejected.r.config");
        }
        const session = sit(pushRejected);
        expect(said(play(session, "git status"))).toContain("sim.pushRejected.r.look");
        expect(said(play(session, "git log --oneline"))).not.toContain("sim.pushRejected.r.look");
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(pushRejected);
        expect(said(session.hint())).toEqual(["sim.pushRejected.hint1"]);
        expect(said(session.hint())).toEqual(["sim.pushRejected.hint2"]);
        play(session, "git pull --rebase");
        expect(said(session.hint())).toEqual(["sim.pushRejected.hint3"]);
        play(session, "git push", "git pull --rebase", "git push");
        expect(session.stars()).toMatchObject({ noHints: false, total: 2 });
    });

    it("skips the fetch hints once Malik's main has everything, and brings them back after Jonas's push", () => {
        const session = sit(pushRejected);
        play(session, "git pull --rebase");
        expect(said(session.hint())).toEqual(["sim.pushRejected.hint3"]);
        play(session, "git push");
        expect(said(session.hint())).toEqual(["sim.pushRejected.hint1"]);
    });

    it("answers each question once", () => {
        const session = sit(pushRejected);
        expect(said(session.ask("rules"))).toEqual(["sim.pushRejected.q.rules", "sim.pushRejected.a.rules"]);
        expect(session.ask("rules")).toEqual([]);
        expect(said(session.ask("pr"))).toEqual(["sim.pushRejected.q.pr", "sim.pushRejected.a.pr"]);
        expect(said(session.ask("aylin"))).toEqual(["sim.pushRejected.q.aylin", "sim.pushRejected.a.aylin"]);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(pushRejected, "en")).toEqual([]);
        expect(missingStrings(pushRejected, "de")).toEqual([]);
    });
});
