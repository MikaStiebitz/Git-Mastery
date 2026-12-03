import { beforeEach, describe, expect, it } from "vitest";
import { lostCommits } from "~/simulation/scenarios/lostCommits";
import type { SimulationSession } from "~/simulation/session";
import type { SimEvent } from "~/simulation/types";
import { missingStrings, play, said, save, sit } from "./sim-test-utils";

const BRANCH = "feature/dark-mode";
const THEME = "src/styles/theme.css";
const TODO = "/.git/rebase-merge/git-rebase-todo";

/**
 * Priya's three commits, found the way a player finds them: in the reflog the case opens on
 * (HEAD@{0..2} are her three resets, so HEAD@{1} is the toggle, HEAD@{2} the surfaces, HEAD@{3} the neon).
 */
function lostIds(session: SimulationSession) {
    const repo = session.gitRepository;
    const id = (spec: string) => repo.resolveCommit(spec)!;
    return { base: id("HEAD"), toggle: id("HEAD@{1}"), surfaces: id("HEAD@{2}"), neon: id("HEAD@{3}") };
}

function short(session: SimulationSession, id: string): string {
    return session.gitRepository.abbrev(id);
}

function subject(session: SimulationSession, id: string): string {
    return session.gitRepository.getCommit(id)!.message.split("\n")[0]!;
}

/** The subjects on the branch since main, newest first. */
function branchSubjects(session: SimulationSession, base: string): string[] {
    const repo = session.gitRepository;
    return repo.revList([repo.getBranchTip(BRANCH)!], [base]).map(id => subject(session, id));
}

/** Save a file Git opened in the editor, the way the page does: write it, hand back to Git, judge. */
function saveInEditor(session: SimulationSession, path: string, content: string): SimEvent[] {
    session.fileSystem.writeFile(path, content);
    const followUp = session.gitRepository.takeEditorFollowUp(path);
    const events = followUp ? session.run(followUp).events : [];
    return [...events, ...session.afterFileSave()];
}

describe("case: three commits lost to reset --hard (Priya)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Priya's three resets and a log without her work, with nothing done yet", () => {
        const session = sit(lostCommits);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback.match(/^\$ git reset --hard HEAD~1$/gm)).toHaveLength(3);
        expect(scrollback).toMatch(/HEAD is now at [0-9a-f]{7} Add dark surface colors/);
        expect(scrollback).toMatch(/HEAD is now at [0-9a-f]{7} Add dark mode toggle/);
        expect(scrollback).toMatch(/HEAD is now at [0-9a-f]{7} Add product grid/);
        const log = scrollback.slice(scrollback.indexOf("$ git log --oneline"));
        expect(log).toContain("(HEAD -> feature/dark-mode, origin/main, main) Add product grid");
        expect(log).not.toMatch(/dark mode toggle|dark surface|neon/);

        // Nothing is deleted: the reflog still knows all three, in the order she made them.
        const lost = lostIds(session);
        expect(subject(session, lost.toggle)).toBe("Add dark mode toggle");
        expect(subject(session, lost.surfaces)).toBe("Add dark surface colors");
        expect(subject(session, lost.neon)).toBe("Add neon accent color");
        expect(session.gitRepository.getRemoteBranches("origin")[BRANCH]).toBeUndefined();

        expect(session.goals().every(goal => !goal.done)).toBe(true);
        expect(session.status).toBe("playing");
        // No teammate does anything in this case, so nothing but the player can solve it.
        expect(lostCommits.interrupts ?? []).toEqual([]);
        expect(lostCommits.reactions.some(reaction => reaction.apply)).toBe(false);
    });

    it("is solved by reading the reflog and resetting to the commit before the neon, with all three stars", () => {
        const session = sit(lostCommits);
        const { base, surfaces } = lostIds(session);
        expect(said(play(session, "git reflog"))).toContain("sim.lostCommits.r.reflog");
        const events = play(session, "git reset --hard HEAD@{2}");
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.lostCommits.outro1");
        expect(session.gitRepository.getBranchTip(BRANCH)).toBe(surfaces);
        expect(branchSubjects(session, base)).toEqual(["Add dark surface colors", "Add dark mode toggle"]);
    });

    describe("accepts every way Git gets the branch back to right before the neon", () => {
        it("the id from the scrollback's “HEAD is now at” line", () => {
            const session = sit(lostCommits);
            play(session, `git reset --hard ${short(session, lostIds(session).surfaces)}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("one before the neon, counted from the reflog", () => {
            const session = sit(lostCommits);
            play(session, "git reset --hard HEAD@{3}~1");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("the branch's own reflog", () => {
            const session = sit(lostCommits);
            play(session, `git reflog show ${BRANCH}`, `git reset --hard ${BRANCH}@{2}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("all three back first, then the neon off the top with a single HEAD~1", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git reset --hard HEAD@{3}"))).toContain("sim.lostCommits.r.allBack");
            expect(session.goals().map(goal => goal.done)).toEqual([true, false]);
            play(session, "git reset --hard HEAD~1");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a fast-forward merge of the lost commit", () => {
            const session = sit(lostCommits);
            play(session, `git merge ${short(session, lostIds(session).surfaces)}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a rescue branch on the neon, then resetting to the one below it", () => {
            const session = sit(lostCommits);
            play(session, "git branch rescue HEAD@{3}", "git reset --hard rescue~1");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("cherry-picking the two good commits back (new ids, same changes)", () => {
            const session = sit(lostCommits);
            const { base, toggle, surfaces } = lostIds(session);
            play(session, `git cherry-pick ${short(session, toggle)} ${short(session, surfaces)}`);
            expect(session.gitRepository.getBranchTip(BRANCH)).not.toBe(surfaces);
            expect(branchSubjects(session, base)).toEqual(["Add dark surface colors", "Add dark mode toggle"]);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("ORIG_HEAD brings back only the toggle; picking the surfaces on top finishes it", () => {
            const session = sit(lostCommits);
            const { surfaces } = lostIds(session);
            expect(said(play(session, "git reset --hard ORIG_HEAD"))).toContain("sim.lostCommits.r.oneBack");
            expect(session.status).toBe("playing");
            play(session, `git cherry-pick ${short(session, surfaces)}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("all three back, then an interactive rebase that drops the neon", () => {
            const session = sit(lostCommits);
            play(session, "git reset --hard HEAD@{3}", "git rebase -i HEAD~3");
            const todo = session.fileSystem.getFileContents(TODO)!;
            expect(todo).toMatch(/^pick [0-9a-f]+ Add neon accent color$/m);
            // Opening the todo list detaches HEAD for the rebase; Priya does not panic about that.
            expect(session.status).toBe("playing");
            const events = saveInEditor(
                session,
                TODO,
                todo.replace(/^pick( [0-9a-f]+ Add neon accent color)$/m, "drop$1"),
            );
            expect(said(events)).not.toContain("sim.lostCommits.r.detached");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a detached HEAD on the right commit, with the branch moved there afterwards", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git checkout HEAD@{2}"))).toContain("sim.lostCommits.r.detached");
            expect(session.goals().map(goal => goal.done)).toEqual([false, false]);
            play(session, `git switch -C ${BRANCH}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a detached HEAD, then branch -f and switching back", () => {
            const session = sit(lostCommits);
            play(session, `git checkout ${short(session, lostIds(session).surfaces)}`);
            play(session, `git branch -f ${BRANCH} HEAD`);
            expect(session.status).toBe("playing");
            play(session, `git switch ${BRANCH}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("`git switch -C` on the branch itself, straight to the good commit", () => {
            const session = sit(lostCommits);
            play(session, `git switch -C ${BRANCH} ${short(session, lostIds(session).surfaces)}`);
            expect(session.gitRepository.statusEntries()).toEqual([]);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("`git checkout -B` on the branch itself, from the reflog", () => {
            const session = sit(lostCommits);
            play(session, `git checkout -B ${BRANCH} HEAD@{2}`);
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });
    });

    describe("a revert works, but costs the pro goal", () => {
        it("all three back, then git revert: solved without the bonus", () => {
            const session = sit(lostCommits);
            const { base } = lostIds(session);
            play(session, "git reset --hard HEAD@{3}", "git revert HEAD");
            expect(session.status).toBe("solved");
            expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: false, total: 2 });
            expect(branchSubjects(session, base)[0]).toBe('Revert "Add neon accent color"');
        });

        it("Priya questions a revert in progress, and backing out of it keeps the bonus", () => {
            const session = sit(lostCommits);
            play(session, "git reset --hard HEAD@{3}");
            expect(said(play(session, "git revert --no-commit HEAD"))).toEqual(["sim.lostCommits.r.revert"]);
            expect(session.status).toBe("playing");
            play(session, "git revert --abort", "git reset --hard HEAD~1");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("removing the neon by hand in a new commit: solved without the bonus", () => {
            const session = sit(lostCommits);
            const { surfaces } = lostIds(session);
            play(session, "git reset --hard HEAD@{3}");
            save(session, THEME, session.gitRepository.treeOf(surfaces)[THEME]!);
            play(session, 'git commit -am "Remove neon accent"');
            expect(session.stars()).toMatchObject({ solved: true, bonus: false });
        });
    });

    describe("does not take what only looks fixed", () => {
        it("the copy-pasted HEAD@{1} brings back one commit, and a second one takes it away again", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git reset --hard HEAD@{1}"))).toEqual(["sim.lostCommits.r.oneBack"]);
            expect(session.goals().map(goal => goal.done)).toEqual([false, false]);
            expect(said(play(session, "git reset --hard HEAD@{1}"))).toEqual(["sim.lostCommits.r.goneAgain"]);
            expect(session.status).toBe("playing");
            // The reflog still has everything; it just has two more lines now.
            play(session, "git reflog", "git reset --hard HEAD@{4}");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("all three back is not enough: the neon is still there", () => {
            const session = sit(lostCommits);
            play(session, "git reset --hard HEAD@{3}");
            expect(session.status).toBe("playing");
            expect(session.goals().map(goal => goal.done)).toEqual([true, false]);
        });

        it("a soft reset moves the branch but leaves the old files staged: committing them undoes her work", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git reset --soft HEAD@{2}"))).toEqual(["sim.lostCommits.r.filesChanged"]);
            expect(session.goals().map(goal => goal.done)).toEqual([true, false]);
            play(session, "git commit -m wip");
            expect(session.status).toBe("playing");
            expect(session.goals().map(goal => goal.done)).toEqual([true, false]);
            play(session, "git reset --hard HEAD~1");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a mixed reset leaves the files changed, until they are restored", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git reset HEAD@{2}"))).toEqual(["sim.lostCommits.r.filesChanged"]);
            expect(session.status).toBe("playing");
            play(session, "git status");
            expect(session.status).toBe("playing");
            play(session, "git restore .");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("a soft reset is fixed with a plain reset --hard", () => {
            const session = sit(lostCommits);
            play(session, "git reset --soft HEAD@{2}", "git reset --hard");
            expect(session.stars()).toMatchObject({ solved: true, bonus: true });
        });

        it("the files restored from the reflog as one new commit: right content, but her two commits are not back", () => {
            const session = sit(lostCommits);
            play(session, "git checkout HEAD@{2} -- .", 'git commit -m "Dark mode"');
            expect(session.goals().map(goal => goal.done)).toEqual([false, true]);
            expect(session.status).toBe("playing");
        });

        it("staying on a detached HEAD at the right commit", () => {
            const session = sit(lostCommits);
            expect(said(play(session, "git checkout HEAD@{2}"))).toEqual(["sim.lostCommits.r.detached"]);
            // Not "back at the start": she is looking at her work, just not on her branch.
            expect(said(play(session, "git status", "git log --oneline"))).toEqual([]);
            expect(session.goals().map(goal => goal.done)).toEqual([false, false]);
            expect(session.status).toBe("playing");
        });
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(lostCommits);
        expect(said(session.hint())).toEqual(["sim.lostCommits.hint1"]);
        expect(said(session.hint())).toEqual(["sim.lostCommits.hint2"]);
        play(session, "git reset --hard HEAD@{3}");
        expect(said(session.hint())).toEqual(["sim.lostCommits.hint3"]);
        expect(said(session.hint())).toEqual(["sim.lostCommits.hint4"]);
        expect(session.hasHint()).toBe(false);
        play(session, "git reset --hard HEAD~1");
        expect(session.stars()).toEqual({ solved: true, noHints: false, bonus: true, total: 2 });
    });

    it("skips the reflog hints on a detached HEAD and gives the full route", () => {
        const session = sit(lostCommits);
        play(session, "git checkout HEAD@{2}");
        expect(said(session.hint())).toEqual(["sim.lostCommits.hint4"]);
    });

    it("answers each question once", () => {
        const session = sit(lostCommits);
        expect(said(session.ask("pushed"))).toEqual(["sim.lostCommits.q.pushed", "sim.lostCommits.a.pushed"]);
        expect(session.ask("pushed")).toEqual([]);
        expect(said(session.ask("intent"))).toEqual(["sim.lostCommits.q.intent", "sim.lostCommits.a.intent"]);
        expect(said(session.ask("urgent"))).toEqual(["sim.lostCommits.q.urgent", "sim.lostCommits.a.urgent"]);
    });

    it("comments on looking first, on the first reflog, and on tools this laptop does not have, once each", () => {
        const session = sit(lostCommits);
        expect(said(play(session, "git status"))).toEqual(["sim.lostCommits.r.look"]);
        expect(said(play(session, "git log --oneline"))).toEqual([]);
        expect(said(play(session, "git reflog"))).toEqual(["sim.lostCommits.r.reflog"]);
        expect(said(play(session, "git reflog"))).toEqual([]);
        expect(said(play(session, "git fsck --lost-found"))).toEqual(["sim.lostCommits.r.noSuchTool"]);
        expect(said(play(session, "code ."))).toEqual([]);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(lostCommits, "en")).toEqual([]);
        expect(missingStrings(lostCommits, "de")).toEqual([]);
    });
});
