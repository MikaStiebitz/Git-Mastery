import { beforeEach, describe, expect, it } from "vitest";
import { revertPushed } from "~/simulation/scenarios/revertPushed";
import type { SimulationSession } from "~/simulation/session";
import type { SimEvent } from "~/simulation/types";
import { missingStrings, play, said, save, sit } from "./sim-test-utils";

const CART = "src/cart.js";
const TODO = "/.git/rebase-merge/git-rebase-todo";
const BUG_LINE = "    total = item.price * item.quantity;";

/** A commit's short id by its subject, the way a player reads it off `git log --oneline`. */
function commitId(session: SimulationSession, subject: string): string {
    const repo = session.gitRepository;
    const found = Object.entries(repo.getAllCommits()).find(([, commit]) => commit.message.split("\n")[0] === subject);
    if (!found) throw new Error(`no commit "${subject}"`);
    return repo.abbrev(found[0]);
}

/** Jonas's "Simplify cart total", the commit that broke checkout. */
function bad(session: SimulationSession): string {
    return commitId(session, "Simplify cart total");
}

function cart(session: SimulationSession): string {
    return session.fileSystem.getFileContents(`/${CART}`)!;
}

function cartOnGitHub(session: SimulationSession): string {
    const repo = session.gitRepository;
    return repo.treeOf(repo.getRemoteBranches("origin").main!)[CART]!;
}

function goalsDone(session: SimulationSession): boolean[] {
    return session.goals().map(goal => goal.done);
}

/** Save a file the editor opened, and run what Git was waiting for (a rebase todo list). */
function saveInEditor(session: SimulationSession, path: string, content: string): SimEvent[] {
    session.fileSystem.writeFile(path, content);
    const followUp = session.gitRepository.takeEditorFollowUp(path);
    const events = followUp ? session.run(followUp).events : [];
    return [...events, ...session.afterEdit()];
}

describe("case: a pushed commit broke checkout (Jonas)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Jonas's status and log, with nothing done yet", () => {
        const session = sit(revertPushed);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git status");
        expect(scrollback).toContain("Your branch is up to date with 'origin/main'.");
        expect(scrollback).toContain("$ git log --oneline -5");
        expect(scrollback).toMatch(
            /^[0-9a-f]{7} \(HEAD -> main, origin\/main\) Log failed payments with the order id$/m,
        );
        expect(scrollback).toMatch(/^[0-9a-f]{7} Add coupon codes$/m);
        expect(scrollback).toMatch(/^[0-9a-f]{7} Simplify cart total$/m);
        expect(cart(session)).toContain(BUG_LINE);
        expect(cart(session)).toContain("COUPONS[couponCode]");
        expect(goalsDone(session)).toEqual([false, false, false]);
        expect(session.status).toBe("playing");
    });

    it("tells the story in log and blame: authors, times, and who wrote the broken line", () => {
        const session = sit(revertPushed);
        const log = session.run("git log --format='%an %ar %s' -- src/cart.js").output.join("\n");
        expect(log).toMatch(/Tim .*Add coupon codes/);
        expect(log).toMatch(/Jonas .*Simplify cart total/);
        expect(log).toMatch(/Priya .*Count items for the cart badge/);
        const blame = session.run("git blame src/cart.js").output;
        const line = blame.find(row => row.endsWith(BUG_LINE))!;
        expect(line.startsWith(bad(session))).toBe(true);
        expect(line).toContain("(Jonas");
    });

    it("is solved by finding the commit and reverting it, with all three stars", () => {
        const session = sit(revertPushed);
        expect(said(play(session, "git log -p -- src/cart.js"))).toContain("sim.revertPushed.r.culprit");
        play(session, `git revert ${bad(session)}`);
        expect(session.status).toBe("playing");
        const events = play(session, "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.revertPushed.outro2");
        expect(cartOnGitHub(session)).not.toContain(BUG_LINE);
        expect(cartOnGitHub(session)).toContain("COUPONS[couponCode]");
    });

    it("accepts `revert --no-edit` after finding the line with blame", () => {
        const session = sit(revertPushed);
        expect(said(play(session, "git blame src/cart.js"))).toContain("sim.revertPushed.r.culprit");
        play(session, `git revert --no-edit ${bad(session)}`, "git push origin main");
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("accepts `revert -n` with a message of its own, pro goal included", () => {
        const session = sit(revertPushed);
        expect(said(play(session, `git show ${bad(session)}`))).toContain("sim.revertPushed.r.culprit");
        play(session, `git revert -n ${bad(session)}`);
        expect(session.status).toBe("playing");
        play(session, 'git commit -m "Fix cart total: add up every item again"', "git push");
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("accepts fixing the line by hand, but a hand-written `+=` is not the revert Jonas wanted", () => {
        const session = sit(revertPushed);
        play(session, "nano src/cart.js");
        const events = save(session, CART, cart(session).replace(BUG_LINE, "    total += item.price * item.quantity;"));
        expect(said(events)).not.toContain("sim.revertPushed.r.couponsGone");
        play(session, "git add src/cart.js", 'git commit -m "Fix cart total"', "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });

    it("is not finished while something is left uncommitted on Jonas's laptop", () => {
        const session = sit(revertPushed);
        save(session, CART, cart(session).replace(BUG_LINE, "    total = total + item.price * item.quantity;"));
        save(session, "README.md", "# lumo-shop\n\nTODO: incident notes\n");
        play(session, "git add src/cart.js", 'git commit -m "Fix cart total"', "git push");
        expect(goalsDone(session)).toEqual([true, true, false]);
        play(session, "git restore README.md");
        // The same line as before Jonas's commit, in one commit on top: as good as a revert.
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("accepts finding the commit with a bisect by hand, without false alarms on the way", () => {
        const session = sit(revertPushed);
        const root = commitId(session, "Set up checkout service");
        const events = play(session, "git bisect start", "git bisect bad", `git bisect good ${root}`);
        const found = () => session.commands.at(-1)!.output.some(line => line.includes("is the first bad commit"));
        let stoodOnAGoodOldCart = false;
        for (let step = 0; step < 8 && !found(); step++) {
            const broken = cart(session).includes(BUG_LINE);
            if (!broken && !cart(session).includes("COUPONS")) stoodOnAGoodOldCart = true;
            events.push(...play(session, broken ? "git bisect bad" : "git bisect good"));
        }
        expect(found()).toBe(true);
        // Checking out yesterday's cart to test it is not the trap of committing it on top of today.
        expect(stoodOnAGoodOldCart).toBe(true);
        expect(said(events)).toContain("sim.revertPushed.r.culprit");
        expect(said(events)).not.toContain("sim.revertPushed.r.couponsGone");
        expect(said(events)).not.toContain("sim.revertPushed.r.mainLostCommits");
        play(session, "git bisect reset", `git revert ${bad(session)}`, "git push");
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("tells you to bisect by hand when `git bisect run` is tried", () => {
        const session = sit(revertPushed);
        play(session, "git bisect start");
        expect(said(play(session, "git bisect run npm test"))).toContain("sim.revertPushed.r.bisectRun");
    });

    it("accepts a revert on a side branch, pushed to main, with main caught up afterwards", () => {
        const session = sit(revertPushed);
        play(session, "git switch -c fix/cart-total", `git revert ${bad(session)}`, "git push origin HEAD:main");
        expect(session.status).toBe("playing");
        expect(goalsDone(session)).toEqual([true, true, false]);
        play(session, "git switch main", "git pull");
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("solves, but without the pro goal, when the revert comes in through a merge commit", () => {
        const session = sit(revertPushed);
        play(
            session,
            "git switch -c fix/cart-total",
            `git revert ${bad(session)}`,
            "git switch main",
            'git merge --no-ff fix/cart-total -m "Merge fix/cart-total"',
            "git push",
        );
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false });
    });

    it("rejects yesterday's copy of cart.js: the total adds up, but Tim's coupons are gone", () => {
        const session = sit(revertPushed);
        expect(said(play(session, `git checkout ${bad(session)}^ -- src/cart.js`))).toContain(
            "sim.revertPushed.r.couponsGone",
        );
        play(session, 'git commit -m "Fix cart total"');
        const pushed = play(session, "git push");
        // It deployed: Tim notices on prod.
        expect(said(pushed)).toContain("sim.revertPushed.r.couponsLive");
        expect(session.status).toBe("playing");
        expect(goalsDone(session)).toEqual([true, false, false]);

        // Taken back the same way, on top: solved, but three commits are not one clean revert.
        play(session, "git revert --no-edit HEAD", `git revert --no-edit ${bad(session)}`, "git push");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false });
        expect(cartOnGitHub(session)).toContain("COUPONS[couponCode]");
    });

    it("sees `git restore --source` as the same trap", () => {
        const session = sit(revertPushed);
        const events = play(session, `git restore --source=${bad(session)}^ src/cart.js`);
        expect(said(events)).toContain("sim.revertPushed.r.couponsGone");
        expect(session.status).toBe("playing");
    });

    it("lets Tim notice when his own commit is reverted instead", () => {
        const session = sit(revertPushed);
        play(session, `git revert --no-edit ${commitId(session, "Add coupon codes")}`);
        expect(cart(session)).toContain(BUG_LINE);
        expect(said(play(session, "git push"))).toContain("sim.revertPushed.r.couponsLive");
        expect(session.status).toBe("playing");
    });

    it("fails when main is reset and force-pushed over everyone's history", () => {
        const session = sit(revertPushed);
        expect(said(play(session, `git reset --hard ${bad(session)}^`))).toContain(
            "sim.revertPushed.r.mainLostCommits",
        );
        play(session, "git push");
        expect(session.status).toBe("playing");
        const events = play(session, "git push --force");
        expect(session.status).toBe("failed");
        expect(session.getFailure()).toMatchObject({ id: "historyRewritten", command: "git push --force" });
        expect(said(events)).toContain("sim.revertPushed.f.historyRewritten.line1");
    });

    it("forgives a reset that never left the laptop, once main is back", () => {
        const session = sit(revertPushed);
        play(session, `git reset --hard ${bad(session)}^`);
        expect(goalsDone(session)).toEqual([false, false, false]);
        play(session, "git reset --hard origin/main", `git revert ${bad(session)}`, "git push");
        expect(session.stars()).toMatchObject({ solved: true, bonus: true });
    });

    it("fails when the commit is dropped with an interactive rebase and force-pushed", () => {
        const session = sit(revertPushed);
        play(session, "git rebase -i HEAD~4");
        const todo = session.fileSystem.getFileContents(TODO)!;
        expect(todo).toMatch(/^pick [0-9a-f]+ Simplify cart total$/m);
        const events = saveInEditor(session, TODO, todo.replace(/^pick( [0-9a-f]+ Simplify cart total)$/m, "drop$1"));
        expect(said(events)).toContain("sim.revertPushed.r.mainLostCommits");
        // The files are right, but the history is not the one everyone has.
        expect(cart(session)).not.toContain(BUG_LINE);
        expect(cart(session)).toContain("COUPONS[couponCode]");
        play(session, "git push --force-with-lease");
        expect(session.getFailure()).toMatchObject({ id: "historyRewritten" });
    });

    it("stays playable and solvable after pointing origin at GitHub's SSH address", () => {
        const session = sit(revertPushed);
        play(session, "git remote set-url origin git@github.com:lumo/lumo-shop.git");
        expect(session.status).toBe("playing");
        play(session, `git revert --no-edit ${bad(session)}`, "git push");
        expect(session.status).toBe("solved");

        // And GitHub is still watched under that address: a force push over main fails as before.
        const forced = sit(revertPushed);
        play(
            forced,
            "git remote set-url origin ssh://git@github.com/lumo/lumo-shop",
            `git reset --hard ${bad(forced)}^`,
        );
        play(forced, "git push --force");
        expect(forced.getFailure()).toMatchObject({ id: "historyRewritten" });
    });

    it("fails when main is deleted on GitHub", () => {
        const session = sit(revertPushed);
        play(session, "git push origin --delete main");
        expect(session.getFailure()).toMatchObject({ id: "historyRewritten" });
    });

    it("does not fail a force push that only adds the revert on top", () => {
        const session = sit(revertPushed);
        play(session, `git revert ${bad(session)}`, "git push --force");
        expect(session.status).toBe("solved");
    });

    it("comments on a force push even when it lost nothing", () => {
        const session = sit(revertPushed);
        play(session, "git switch -c fix/cart-total", `git revert ${bad(session)}`);
        const events = play(session, "git push -f origin HEAD:main");
        expect(session.status).toBe("playing");
        expect(said(events)).toContain("sim.revertPushed.r.forced");
    });

    it("points to nano when another editor or a shell edit is tried", () => {
        const session = sit(revertPushed);
        expect(said(play(session, "vim src/cart.js"))).toContain("sim.revertPushed.r.editor");
        expect(said(play(session, "sed -i s/=/+=/ src/cart.js"))).not.toContain("sim.revertPushed.r.editor");
    });

    it("says “look first” once, on a first status or log before anything was changed", () => {
        const session = sit(revertPushed);
        expect(said(play(session, "git status"))).toContain("sim.revertPushed.r.look");
        expect(said(play(session, "git log --oneline"))).not.toContain("sim.revertPushed.r.look");

        const late = sit(revertPushed);
        play(late, `git revert ${bad(late)}`);
        expect(said(play(late, "git status"))).not.toContain("sim.revertPushed.r.look");
    });

    it("is never solved by looking around, fetching or pulling", () => {
        const session = sit(revertPushed);
        play(session, "git fetch", "git pull", "git status", "git log --oneline -10", "git diff HEAD~3");
        expect(session.status).toBe("playing");
        expect(goalsDone(session)).toEqual([false, false, false]);
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(revertPushed);
        expect(said(session.hint())).toEqual(["sim.revertPushed.hint1"]);
        play(session, `git revert ${bad(session)}`);
        // The fix is committed here; what is left is getting it out.
        expect(said(session.hint())).toEqual(["sim.revertPushed.hint3"]);
        play(session, "git push");
        expect(session.stars()).toMatchObject({ solved: true, noHints: false, total: 2 });
    });

    it("answers each question once", () => {
        const session = sit(revertPushed);
        expect(said(session.ask("pushed"))).toEqual(["sim.revertPushed.q.pushed", "sim.revertPushed.a.pushed"]);
        expect(session.ask("pushed")).toEqual([]);
        expect(said(session.ask("coupons"))).toEqual(["sim.revertPushed.q.coupons", "sim.revertPushed.a.coupons"]);
        expect(said(session.ask("rollback"))).toEqual(["sim.revertPushed.q.rollback", "sim.revertPushed.a.rollback"]);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(revertPushed, "en")).toEqual([]);
        expect(missingStrings(revertPushed, "de")).toEqual([]);
    });
});
