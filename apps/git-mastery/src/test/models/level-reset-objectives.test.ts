import { describe, it, expect } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { LevelManager } from "~/models/LevelManager";
import { getObjectiveStates } from "~/lib/visualCards";

/**
 * Setting a level up again — a reset, or coming back to it later in the same page — must clear what
 * the previous run checked off. Levels that group requirements by `objectiveId` track their
 * checklist in `completedObjectives`, which used to survive a reset: the checklist then showed
 * objectives as done that the fresh repository had not done, and the level funnel reported the
 * player as further along than they were.
 */
describe("setting a level up again", () => {
    it("clears the objectives the previous run completed", () => {
        const fileSystem = new FileSystem();
        const gitRepository = new GitRepository(fileSystem);
        const levelManager = new LevelManager();

        expect(levelManager.setupLevel("workflow", 1, fileSystem, gitRepository)).toBe(true);
        gitRepository.createBranch("feature/login");
        levelManager.checkLevelCompletion("workflow", 1, "git", ["switch", "-c", "feature/login"], gitRepository);
        expect(getObjectiveStates(levelManager.getLevel("workflow", 1)!)[0]?.completed).toBe(true);

        levelManager.setupLevel("workflow", 1, fileSystem, gitRepository);
        const states = getObjectiveStates(levelManager.getLevel("workflow", 1)!);
        expect(states.every(state => !state.completed)).toBe(true);
    });
});
