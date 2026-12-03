import { describe, expect, it } from "vitest";
import { createFileStructure, createGitState, createInitialState } from "~/levels/LevelCreator";
import {
    commitWithSubject,
    commitsAheadOf,
    fileNeverOnBranch,
    fileNotOnBranch,
    fileOnBranchExactly,
    jsonOnBranch,
    markOrCopyOnBranch,
    messageOnBranch,
    noBranchHoldsMark,
    remoteUrlIs,
    sameFilesAsMark,
    tipParentIsMark,
} from "~/lib/exam/checks";
import type { ExamCheck, ExamTask } from "~/lib/exam/types";
import { play, startTask } from "./helpers";

/**
 * The shared checks on small, hand-made repositories. The task tests cover them through whole
 * scenarios; these pin down the edge each check exists for.
 */

const base = createInitialState({
    files: [
        createFileStructure("/app.js", "console.log('v1');\n"),
        createFileStructure("/config.json", '{ "retries": 1 }\n'),
    ],
    git: createGitState({ initialized: false }),
});

/** A task with no goals: the checks are asked directly. */
function repo(prepare?: ExamTask["prepare"]) {
    const session = startTask({ id: "checks", course: "beginner", slot: 0, initialState: base, prepare, goals: [] });
    if (!prepare) play(session, ["git init -b main", "git add .", "git commit -m 'Start'"]);
    return {
        session,
        run: (...steps: string[]) => play(session, steps),
        holds: (check: ExamCheck) => check(session.env),
    };
}

/** Marks are recorded during setup, so these scenarios build their history in `prepare`. */
function withFeature() {
    return repo(env => {
        env.run("git init -b main");
        env.run("git add .");
        env.run("git commit -m 'Start'");
        env.run("git switch -c feature");
        env.fs.writeFile("/feature.js", "export const on = true;\n");
        env.run("git add feature.js");
        env.run("git commit -m 'Add feature flag'");
        env.mark("feature", env.repo.getBranchTip("feature") ?? undefined);
        env.run("git switch main");
        env.fs.writeFile("/main.txt", "main moved on\n");
        env.run("git add main.txt");
        env.run("git commit -m 'Main moves on'");
        env.mark("main-before", env.repo.getBranchTip("main") ?? undefined);
    });
}

describe("markOrCopyOnBranch", () => {
    it("holds after a merge, even once the merged branch is deleted", () => {
        const { run, holds } = withFeature();
        expect(holds(markOrCopyOnBranch("main", "feature"))).toBe(false);
        run("git merge feature -m 'Merge feature'", "git branch -d feature");
        expect(holds(markOrCopyOnBranch("main", "feature"))).toBe(true);
    });

    it("accepts a cherry-picked or rebased copy, but not a hand-made commit with the same message", () => {
        const picked = withFeature();
        picked.run("git cherry-pick feature", "git branch -D feature");
        expect(picked.holds(markOrCopyOnBranch("main", "feature"))).toBe(true);

        const lookalike = withFeature();
        lookalike.session.saveFile("/feature.js", "export const on = true;\n");
        lookalike.run("git add feature.js", "git commit -m 'Add feature flag'");
        expect(lookalike.holds(markOrCopyOnBranch("main", "feature"))).toBe(false);
    });
});

describe("commit shape", () => {
    it("tells two commits apart from one squashed commit that mentions both", () => {
        const { session, run, holds } = repo();
        session.saveFile("/app.js", "console.log('v2');\n");
        run("git commit -am 'First fix'");
        session.saveFile("/app.js", "console.log('v3');\n");
        run("git commit -am 'Second fix'");
        expect(holds(commitWithSubject("main", "first fix"))).toBe(true);

        run("git reset --soft HEAD~2");
        session.commit("Both fixes\n\nFirst fix\nSecond fix");
        expect(holds(messageOnBranch("main", "First fix"))).toBe(true);
        expect(holds(commitWithSubject("main", "First fix"))).toBe(false);
        expect(holds(commitWithSubject("main", "Both fixes"))).toBe(true);
    });

    it("counts the commits on top of a base and checks an amend left no extra commit", () => {
        const { run, holds, session } = withFeature();
        run("git switch feature");
        expect(holds(commitsAheadOf("feature", "main", 1))).toBe(false); // not on top of main yet
        run("git rebase main");
        expect(holds(commitsAheadOf("feature", "main", 1))).toBe(true);

        run("git switch main");
        expect(holds(tipParentIsMark("main", "main-before"))).toBe(false);
        session.saveFile("/main.txt", "main moved on, fixed\n");
        run("git commit -am 'Typo fix'");
        expect(holds(tipParentIsMark("main", "main-before"))).toBe(true);
        run("git reset --hard HEAD~1", "git commit --amend -m 'Main moves on (reworded)'");
        expect(holds(tipParentIsMark("main", "main-before"))).toBe(false);
        expect(holds(sameFilesAsMark("main", "main-before"))).toBe(true);
    });
});

describe("files across history", () => {
    it("remembers a file that was committed and removed again", () => {
        const { session, run, holds } = repo();
        session.saveFile("/secret.env", "TOKEN=1\n");
        run("git add secret.env", "git commit -m 'Oops'", "git rm --cached secret.env", "git commit -m 'Untrack'");
        expect(holds(fileNotOnBranch("main", "secret.env"))).toBe(true);
        expect(holds(fileNeverOnBranch("main", "/secret.env"))).toBe(false);
        expect(holds(fileNeverOnBranch("main", "app.js"))).toBe(false);
        expect(holds(fileNeverOnBranch("main", "never.txt"))).toBe(true);
    });

    it("compares content exactly, surrounding whitespace aside", () => {
        const { holds } = repo();
        expect(holds(fileOnBranchExactly("main", "app.js", "console.log('v1');"))).toBe(true);
        expect(holds(fileOnBranchExactly("main", "app.js", "console.log('v1'); // changed"))).toBe(false);
        expect(holds(fileOnBranchExactly("main", "missing.js", ""))).toBe(false);
    });

    it("parses JSON and refuses conflict markers or broken syntax", () => {
        const { session, run, holds } = repo();
        const retries = jsonOnBranch("main", "config.json", value => value.retries === 3);
        expect(holds(retries)).toBe(false);

        session.saveFile("/config.json", '{ "retries": 3, }\n');
        run("git commit -am 'Broken'");
        expect(holds(retries)).toBe(false);

        session.saveFile("/config.json", '{ "retries": 3 }\n');
        run("git commit -am 'Three retries'");
        expect(holds(retries)).toBe(true);
    });
});

describe("work gone for good, and remotes", () => {
    it("fails while any local or remote branch still holds the commit", () => {
        const { run, holds } = withFeature();
        expect(holds(noBranchHoldsMark("feature"))).toBe(false);
        run("git branch -m feature archive/feature");
        expect(holds(noBranchHoldsMark("feature"))).toBe(false);
        run("git branch -D archive/feature");
        expect(holds(noBranchHoldsMark("feature"))).toBe(true);
        expect(holds(noBranchHoldsMark("no-such-mark"))).toBe(false);
    });

    it("matches a remote URL exactly", () => {
        const { run, holds } = repo();
        expect(holds(remoteUrlIs("origin", "https://example.com/app.git"))).toBe(false);
        run("git remote add origin https://example.com/app");
        expect(holds(remoteUrlIs("origin", "https://example.com/app.git"))).toBe(false);
        run("git remote set-url origin https://example.com/app.git");
        expect(holds(remoteUrlIs("origin", "https://example.com/app.git"))).toBe(true);
    });
});
