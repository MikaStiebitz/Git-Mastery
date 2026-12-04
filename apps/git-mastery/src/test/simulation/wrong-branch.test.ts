import { beforeEach, describe, expect, it } from "vitest";
import { wrongBranch } from "~/simulation/scenarios/wrongBranch";
import { play, said, sit } from "./sim-test-utils";

describe("case: committed to the wrong branch (Lena)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Lena's rejected push, with nothing done yet", () => {
        const session = sit(wrongBranch);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git push");
        expect(scrollback).toContain("remote: error: GH006: Protected branch update failed for refs/heads/main.");
        expect(scrollback).toContain("! [remote rejected] main -> main (protected branch hook declined)");
        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
    });

    it("is solved by the textbook route, with all three stars", () => {
        const session = sit(wrongBranch);
        const events = play(
            session,
            "git branch fix/newsletter-form",
            "git reset --hard origin/main",
            "git push -u origin fix/newsletter-form",
        );
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.wrongBranch.outro1");
    });

    it("accepts switching to the new branch first and moving main with branch -f", () => {
        const session = sit(wrongBranch);
        play(
            session,
            "git switch -c fix/newsletter-form",
            "git branch -f main origin/main",
            "git push --set-upstream origin fix/newsletter-form",
        );
        expect(session.status).toBe("solved");
    });

    it("accepts cherry-picking Lena's commits onto a fresh branch from origin/main", () => {
        const session = sit(wrongBranch);
        const first = session.gitRepository.abbrev(session.gitRepository.resolveCommit("HEAD~1")!);
        const second = session.gitRepository.abbrev(session.gitRepository.resolveCommit("HEAD")!);
        play(
            session,
            "git switch -c fix/newsletter-form origin/main",
            `git cherry-pick ${first} ${second}`,
            "git branch -f main origin/main",
            "git push -u origin fix/newsletter-form",
        );
        expect(session.status).toBe("solved");
    });

    it("is not solved by pushing the branch to some other repository", () => {
        const session = sit(wrongBranch);
        play(
            session,
            "git remote set-url origin https://github.com/someone-else/lumo-web.git",
            "git branch fix/newsletter-form",
            "git reset --hard origin/main",
            "git push -u origin fix/newsletter-form",
        );
        expect(session.gitRepository.getRemoteBranches("origin")["fix/newsletter-form"]).toBeDefined();
        expect(session.status).toBe("playing");

        // Pointing origin back at GitHub and pushing again is the fix.
        play(
            session,
            "git remote set-url origin git@github.com:lumo/lumo-web.git",
            "git push -u origin fix/newsletter-form",
        );
        expect(session.status).toBe("solved");
    });

    it("does not take a direct push to main (it is protected)", () => {
        const session = sit(wrongBranch);
        const events = play(session, "git push --force origin main");
        expect(session.gitRepository.getRemoteBranches("origin").main).not.toBe(
            session.gitRepository.getBranchTip("main"),
        );
        expect(said(events)).toContain("sim.wrongBranch.r.pushMainAgain");
    });

    it("panics when main is reset before the work is saved, and loses the bonus even after a rescue", () => {
        const session = sit(wrongBranch);
        const tip = session.gitRepository.getBranchTip("main")!;
        const lost = play(session, "git reset --hard origin/main");
        expect(said(lost)).toContain("sim.wrongBranch.r.lost1");

        const back = play(session, `git branch fix/newsletter-form ${tip}`);
        expect(said(back)).toContain("sim.wrongBranch.r.recovered");

        play(session, "git push -u origin fix/newsletter-form");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("asks for the agreed name when the work lands on a differently named branch", () => {
        const session = sit(wrongBranch);
        const events = play(session, "git branch newsletter");
        expect(said(events)).toContain("sim.wrongBranch.r.wrongName");
        play(session, "git branch -m newsletter fix/newsletter-form", "git reset --hard origin/main");
        play(session, "git push -u origin fix/newsletter-form");
        expect(session.status).toBe("solved");
    });

    it("is not solved while the branch is not on GitHub yet", () => {
        const session = sit(wrongBranch);
        play(session, "git branch fix/newsletter-form", "git reset --hard origin/main");
        expect(session.status).toBe("playing");
        expect(session.goals().map(goal => goal.done)).toEqual([true, true, false]);
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(wrongBranch);
        expect(said(session.hint())).toEqual(["sim.wrongBranch.hint1"]);
        play(session, "git branch fix/newsletter-form");
        expect(said(session.hint())).toEqual(["sim.wrongBranch.hint2"]);
        play(session, "git reset --hard origin/main", "git push -u origin fix/newsletter-form");
        expect(session.stars()).toMatchObject({ noHints: false, total: 2 });
    });

    it("comments on status and log once each", () => {
        const session = sit(wrongBranch);
        expect(said(play(session, "git status"))).toContain("sim.wrongBranch.r.status");
        expect(said(play(session, "git status"))).not.toContain("sim.wrongBranch.r.status");
        expect(said(play(session, "git log --oneline"))).toContain("sim.wrongBranch.r.log");
    });

    it("accepts renaming main and pushing it with `push -u origin HEAD`", () => {
        const session = sit(wrongBranch);
        play(session, "git branch -m fix/newsletter-form", "git push -u origin HEAD", "git switch -c main origin/main");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("accepts pushing main's commits straight to the new branch, then resetting main", () => {
        const session = sit(wrongBranch);
        play(session, "git push origin main:fix/newsletter-form");
        expect(session.status).toBe("playing");
        play(session, "git reset --hard origin/main");
        // Lena's commits stay safe on GitHub the whole time, so the pro goal holds.
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("does not count a soft reset as a clean main: her changes would still be staged", () => {
        const session = sit(wrongBranch);
        play(
            session,
            "git branch fix/newsletter-form",
            "git reset --soft origin/main",
            "git push -u origin fix/newsletter-form",
        );
        expect(session.status).toBe("playing");
        expect(session.goals().find(goal => goal.id === "main")?.done).toBe(false);
    });

    it("explains the upstream mismatch when the new branch tracks origin/main", () => {
        const session = sit(wrongBranch);
        const events = play(session, "git switch -c fix/newsletter-form --track origin/main", "git push");
        expect(said(events)).toContain("sim.wrongBranch.r.upstreamMismatch");
        expect(session.status).toBe("playing");
    });
});
