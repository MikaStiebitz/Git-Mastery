import { beforeEach, describe, expect, it } from "vitest";
import { leakedSecret } from "~/simulation/scenarios/leakedSecret";
import type { SimulationSession } from "~/simulation/session";
import type { SimEvent } from "~/simulation/types";
import { missingStrings, play, said, save, sit } from "./sim-test-utils";

const BRANCH = "feature/payment-webhook";
const TODO = "/.git/rebase-merge/git-rebase-todo";
const KEY_PREFIX = "lumo_pay_live_";
const IGNORE_ENV = "node_modules/\n.env\n";

/** Save a file Git opened in the editor, the way the page does: write it, hand back to Git, judge. */
function saveInEditor(session: SimulationSession, path: string, content: string): SimEvent[] {
    session.fileSystem.writeFile(path, content);
    const followUp = session.gitRepository.takeEditorFollowUp(path);
    const events = followUp ? session.run(followUp).events : [];
    return [...events, ...session.afterFileSave()];
}

/** `git rebase -i HEAD~2`, with `edit` in front of the config commit: Git stops right after it. */
function stopAtConfigCommit(session: SimulationSession): SimEvent[] {
    const events = play(session, "git rebase -i HEAD~2");
    const todo = session.fileSystem.getFileContents(TODO)!;
    expect(todo).toMatch(/^pick \w+ Add payment provider config$/m);
    return [
        ...events,
        ...saveInEditor(
            session,
            TODO,
            todo.replace(/^pick (\w+) Add payment provider config$/m, "edit $1 Add payment provider config"),
        ),
    ];
}

function subject(session: SimulationSession, id: string): string {
    return session.gitRepository.getCommit(id)!.message.split("\n")[0]!;
}

/** The subjects on the branch since main, newest first. */
function branchSubjects(session: SimulationSession): string[] {
    const repo = session.gitRepository;
    return repo.revList([repo.getBranchTip(BRANCH)!], [repo.getBranchTip("main")!]).map(id => subject(session, id));
}

function goal(session: SimulationSession, id: string): boolean | undefined {
    return session.goals().find(g => g.id === id)?.done;
}

describe("case: live key in a commit (Aylin)", () => {
    beforeEach(() => localStorage.clear());

    it("opens on Aylin's two commits and the .env she spotted in the older one, with nothing done yet", () => {
        const session = sit(leakedSecret);
        const scrollback = session.scrollback.join("\n");
        expect(scrollback).toContain("$ git log --oneline");
        expect(scrollback).toMatch(/[0-9a-f]{7} \(HEAD -> feature\/payment-webhook\) Add checkout webhook/);
        expect(scrollback).toMatch(/[0-9a-f]{7} Add payment provider config/);
        expect(scrollback).toMatch(/[0-9a-f]{7} \(origin\/main, main\) Add orders endpoint/);
        const show = scrollback.slice(scrollback.indexOf("$ git show --stat HEAD~1"));
        expect(show).toContain("Add payment provider config");
        expect(show).toMatch(/^ \.env +\| 3 \+\+\+$/m);
        expect(show).toMatch(/^ config\/payments\.js +\| \d+ \++$/m);

        const repo = session.gitRepository;
        const config = repo.resolveCommit("HEAD~1")!;
        expect(repo.treeOf(config)[".env"]).toContain(`LUMO_PAY_SECRET=${KEY_PREFIX}`);
        expect(repo.treeOf(repo.resolveCommit("HEAD~2")!)[".gitignore"]).toBe("node_modules/\n");
        expect(repo.getRemoteBranches("origin")[BRANCH]).toBeUndefined();
        expect(session.fileSystem.getFileContents("/.env")).toContain(KEY_PREFIX);

        expect(session.goals().every(g => !g.done)).toBe(true);
        expect(session.status).toBe("playing");
        // No teammate does anything in this case, so nothing but the player can solve it.
        expect(leakedSecret.interrupts ?? []).toEqual([]);
        expect(leakedSecret.reactions.some(reaction => reaction.apply)).toBe(false);
    });

    it("is solved by an interactive rebase that edits the old commit, with all three stars", () => {
        const session = sit(leakedSecret);
        stopAtConfigCommit(session);
        expect(session.gitRepository.getRebaseState()).not.toBeNull();
        play(session, "git rm --cached .env");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", "git commit --amend --no-edit", "git rebase --continue");
        expect(session.goals().map(g => g.done)).toEqual([true, true, true, true, false]);

        const events = play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(said(events)).toContain("sim.leakedSecret.outro1");
        expect(branchSubjects(session)).toEqual(["Add checkout webhook", "Add payment provider config"]);
        // The .env is still on her laptop, and Git does not see it.
        expect(session.fileSystem.getFileContents("/.env")).toContain(KEY_PREFIX);
        expect(session.gitRepository.statusEntries()).toEqual([]);
    });

    it.each([["git restore --staged .env"], ["git reset .env"], ["git rm --cached .env"]])(
        "accepts a soft reset with `%s` and one new commit, without the bonus",
        unstage => {
            const session = sit(leakedSecret);
            play(session, "git reset --soft HEAD~2", unstage);
            save(session, ".gitignore", IGNORE_ENV);
            play(session, "git add .gitignore", 'git commit -m "Add payment webhook"');
            expect(session.status).toBe("playing");
            play(session, `git push -u origin ${BRANCH}`);
            expect(session.status).toBe("solved");
            expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
        },
    );

    it("accepts a mixed reset and two commits again: `add .` skips the now ignored .env", () => {
        const session = sit(leakedSecret);
        play(session, "git reset HEAD~2");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add config/payments.js .gitignore", 'git commit -m "Add payment provider config"');
        play(session, "git add .", 'git commit -m "Add checkout webhook"');
        expect(session.gitRepository.isFileTracked(".env")).toBe(false);
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it("loses the bonus when the mixed reset ends in a single commit", () => {
        const session = sit(leakedSecret);
        play(session, "git reset HEAD~2");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .", 'git commit -m "Add payment provider config"', `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false });
    });

    it("accepts the .gitignore as its own commit after the rebase, and keeps the bonus", () => {
        const session = sit(leakedSecret);
        stopAtConfigCommit(session);
        play(session, "git rm --cached .env", "git commit --amend --no-edit", "git rebase --continue");
        expect(goal(session, "key")).toBe(true);
        expect(goal(session, "ignore")).toBe(false);
        save(session, ".gitignore", "node_modules/\n/.env\n");
        play(session, "git add .gitignore", 'git commit -m "Ignore .env"', `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true, total: 3 });
    });

    it.each([["*.env"], [".env*"], ["/.env"]])("takes `%s` in the .gitignore as ignoring .env", pattern => {
        const session = sit(leakedSecret);
        play(session, "git reset HEAD~2");
        save(session, ".gitignore", `node_modules/\n${pattern}\n`);
        play(session, "git add .", 'git commit -m "Add payment webhook"', `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
    });

    it("does not take a .gitignore that ignores .env and then un-ignores it again", () => {
        const session = sit(leakedSecret);
        play(session, "git reset HEAD~2");
        save(session, ".gitignore", "node_modules/\n.env*\n!.env\n");
        play(session, "git add config src .gitignore", 'git commit -m "Add payment webhook"');
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("playing");
        expect(goal(session, "ignore")).toBe(false);
        expect(goal(session, "env")).toBe(false);
    });

    it("does not take a commit that deletes .env on top, and ends the case when that branch is pushed", () => {
        const session = sit(leakedSecret);
        const removed = play(session, "git rm --cached .env", 'git commit -m "Remove .env"');
        expect(said(removed)).toContain("sim.leakedSecret.r.removedOnTop");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", 'git commit -m "Ignore .env"');
        expect(goal(session, "key")).toBe(false);
        expect(goal(session, "work")).toBe(false);
        expect(goal(session, "ignore")).toBe(true);
        expect(goal(session, "env")).toBe(true);

        const events = play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("failed");
        expect(session.getFailure()).toMatchObject({
            id: "keyOnGitHub",
            explanationKey: "sim.leakedSecret.f.keyOnGitHub.explanation",
            rescueKey: "sim.leakedSecret.f.keyOnGitHub.rescue",
            command: `git push -u origin ${BRANCH}`,
        });
        expect(said(events)).toEqual(["sim.leakedSecret.f.keyOnGitHub.line1", "sim.leakedSecret.f.keyOnGitHub.line2"]);
    });

    it("does not take an amend of the newest commit alone: the key is in the one before", () => {
        const session = sit(leakedSecret);
        const events = play(session, "git rm --cached .env", "git commit --amend --no-edit");
        expect(said(events)).toContain("sim.leakedSecret.r.removedOnTop");
        expect(goal(session, "key")).toBe(false);
    });

    it("does not take renaming .env: the key is judged by content, not by file name", () => {
        const session = sit(leakedSecret);
        stopAtConfigCommit(session);
        const moved = play(session, "git mv .env config/secrets.env");
        expect(said(moved)).toContain("sim.leakedSecret.r.envGone");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", "git commit --amend --no-edit", "git rebase --continue");
        expect(session.gitRepository.treeOf(session.gitRepository.getBranchTip(BRANCH)!)).not.toHaveProperty(".env");
        expect(goal(session, "key")).toBe(false);
        expect(goal(session, "env")).toBe(false);
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("failed");
    });

    it("does not count the fix while a backup branch still has the old commits, and solves once it is gone", () => {
        const session = sit(leakedSecret);
        play(session, "git branch backup");
        stopAtConfigCommit(session);
        play(session, "git rm --cached .env");
        save(session, ".gitignore", IGNORE_ENV);
        const done = play(session, "git add .gitignore", "git commit --amend --no-edit", "git rebase --continue");
        expect(said(done)).toContain("sim.leakedSecret.r.keyElsewhere");
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("playing");
        expect(goal(session, "key")).toBe(false);

        play(session, "git branch -D backup");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("ends the case when the backup branch goes to GitHub", () => {
        const session = sit(leakedSecret);
        play(session, "git branch backup", "git reset --soft HEAD~2", "git rm --cached .env");
        play(session, "git push origin backup");
        expect(session.status).toBe("failed");
        expect(session.getFailure()?.id).toBe("keyOnGitHub");
    });

    it("ends the case when a tag on the old commit goes to GitHub", () => {
        const session = sit(leakedSecret);
        play(session, "git tag before-cleanup", "git reset --soft HEAD~2");
        expect(goal(session, "key")).toBe(false);
        play(session, "git push origin --tags");
        expect(session.status).toBe("failed");
    });

    it("ignores the reflog and ORIG_HEAD: the old commits only live there after the rewrite", () => {
        const session = sit(leakedSecret);
        const oldTip = session.gitRepository.getBranchTip(BRANCH)!;
        play(session, "git reset --soft HEAD~2");
        expect(goal(session, "key")).toBe(true);
        expect(session.gitRepository.resolveCommit("ORIG_HEAD")).toBe(oldTip);
        expect(session.gitRepository.getReflog().some(entry => entry.commitHash === oldTip)).toBe(true);
    });

    it("is puzzled when .env is in the committed .gitignore but still tracked", () => {
        const session = sit(leakedSecret);
        save(session, ".gitignore", IGNORE_ENV);
        const events = play(session, "git add .gitignore", 'git commit -m "Ignore .env"');
        expect(said(events)).toContain("sim.leakedSecret.r.ignoredButTracked");
        expect(goal(session, "ignore")).toBe(true);
        expect(goal(session, "env")).toBe(false);
        expect(goal(session, "key")).toBe(false);
    });

    it("is puzzled when the old commit is amended with the .gitignore but .env is still in it", () => {
        const session = sit(leakedSecret);
        stopAtConfigCommit(session);
        save(session, ".gitignore", IGNORE_ENV);
        const events = play(session, "git add .gitignore", "git commit --amend --no-edit");
        expect(said(events)).toContain("sim.leakedSecret.r.ignoredButTracked");
        // Not too late: take it out, amend once more, and carry on.
        play(session, "git rm --cached .env", "git commit --amend --no-edit", "git rebase --continue");
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
    });

    it("worries when the local .env is deleted, and is fine once it is back", () => {
        const session = sit(leakedSecret);
        stopAtConfigCommit(session);
        const events = play(session, "git rm .env");
        expect(said(events)).toContain("sim.leakedSecret.r.envGone");
        expect(session.fileSystem.getFileContents("/.env")).toBeNull();

        // The stopped commit still has it: bring the file back to disk only, then carry on.
        play(session, "git restore --source=HEAD .env");
        expect(session.gitRepository.isFileTracked(".env")).toBe(false);
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", "git commit --amend --no-edit", "git rebase --continue");
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
    });

    it("loses her work and her .env with a hard reset, and does not count that as solved", () => {
        const session = sit(leakedSecret);
        const events = play(session, "git reset --hard HEAD~2");
        // Her code is the bigger loss, so that is what she says; the .env goal shows the rest.
        expect(said(events)).toEqual(["sim.leakedSecret.r.workGone"]);
        expect(goal(session, "key")).toBe(true);
        expect(goal(session, "work")).toBe(false);
        expect(goal(session, "env")).toBe(false);
    });

    it("misses her work when the old commit is dropped, and is fine after going back with ORIG_HEAD", () => {
        const session = sit(leakedSecret);
        play(session, "git rebase -i HEAD~2");
        const todo = session.fileSystem.getFileContents(TODO)!;
        const dropped = saveInEditor(session, TODO, todo.replace(/^pick (\w+) Add payment/m, "drop $1 Add payment"));
        expect(said(dropped)).toContain("sim.leakedSecret.r.workGone");
        expect(goal(session, "key")).toBe(true);
        expect(goal(session, "work")).toBe(false);

        play(session, "git reset --hard ORIG_HEAD");
        expect(session.fileSystem.getFileContents("/config/payments.js")).not.toBeNull();
        stopAtConfigCommit(session);
        play(session, "git rm --cached .env");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", "git commit --amend --no-edit", "git rebase --continue");
        play(session, `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: true });
    });

    it("lets a push without upstream fail harmlessly while the key is still in", () => {
        const session = sit(leakedSecret);
        play(session, "git push");
        expect(session.gitRepository.getRemoteBranches("origin")[BRANCH]).toBeUndefined();
        expect(session.status).toBe("playing");
    });

    it("does not mind a force-push of her own branch once it is clean", () => {
        const session = sit(leakedSecret);
        play(session, "git reset --soft HEAD~2", "git rm --cached .env");
        play(session, 'git commit -m "Add payment provider config"', `git push -u origin ${BRANCH}`);
        expect(session.status).toBe("playing");
        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", "git commit --amend --no-edit", "git push --force");
        expect(session.status).toBe("solved");
    });

    it("answers `echo` with nano, and filter-repo or BFG with 'nothing is pushed yet'", () => {
        const session = sit(leakedSecret);
        expect(said(play(session, 'echo ".env" >> .gitignore'))).toContain("sim.leakedSecret.r.nano");
        expect(said(play(session, "git filter-repo --path .env --invert-paths"))).toContain(
            "sim.leakedSecret.r.filterRepo",
        );

        const other = sit(leakedSecret);
        expect(said(play(other, "bfg --delete-files .env"))).toContain("sim.leakedSecret.r.filterRepo");
        expect(said(play(other, "vim .gitignore"))).toContain("sim.leakedSecret.r.nano");
    });

    it("comments on the first look at the history, once", () => {
        const session = sit(leakedSecret);
        expect(said(play(session, "git log --oneline"))).toContain("sim.leakedSecret.r.look");
        expect(said(play(session, "git show --stat HEAD~1"))).not.toContain("sim.leakedSecret.r.look");

        const other = sit(leakedSecret);
        expect(said(play(other, "git show HEAD~1"))).toContain("sim.leakedSecret.r.look");
    });

    it("gives hints that fit where the repository stands, and a hint costs a star", () => {
        const session = sit(leakedSecret);
        expect(said(session.hint())).toEqual(["sim.leakedSecret.hint1"]);
        expect(said(session.hint())).toEqual(["sim.leakedSecret.hint2"]);
        play(session, "git reset --soft HEAD~2", "git rm --cached .env");
        expect(said(session.hint())).toEqual(["sim.leakedSecret.hint3"]);
        expect(said(session.hint())).toEqual(["sim.leakedSecret.hint4"]);
        expect(session.hasHint()).toBe(false);

        save(session, ".gitignore", IGNORE_ENV);
        play(session, "git add .gitignore", 'git commit -m "Add payment webhook"', `git push -u origin ${BRANCH}`);
        expect(session.stars()).toMatchObject({ noHints: false, total: 1 });
    });

    it("skips to the full route once the nudges are used up and the key is still in", () => {
        const session = sit(leakedSecret);
        session.hint();
        session.hint();
        expect(said(session.hint())).toEqual(["sim.leakedSecret.hint4"]);
    });

    it("answers each question once", () => {
        const session = sit(leakedSecret);
        expect(said(session.ask("pushed"))).toEqual(["sim.leakedSecret.q.pushed", "sim.leakedSecret.a.pushed"]);
        expect(session.ask("pushed")).toEqual([]);
        expect(said(session.ask("env"))).toEqual(["sim.leakedSecret.q.env", "sim.leakedSecret.a.env"]);
        expect(said(session.ask("commits"))).toEqual(["sim.leakedSecret.q.commits", "sim.leakedSecret.a.commits"]);
        expect(session.hintsUsed).toBe(0);
    });

    it("has every line in English and German", () => {
        expect(missingStrings(leakedSecret, "en")).toEqual([]);
        expect(missingStrings(leakedSecret, "de")).toEqual([]);
    });
});
