import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { LevelManager } from "~/models/LevelManager";

/**
 * The level page's wiring to the funnel. The tracker's own rules are tested on their own; this pins
 * what the page tells it and when: no visit before the URL is read, the visit's context, a clear,
 * the hints panel, a level change, and a replay.
 */

const calls: string[] = [];
const funnel = {
    setContext: vi.fn((context: { lang: string; mode: string; course: string }) =>
        calls.push(`context:${context.lang}/${context.mode}/${context.course}`),
    ),
    beginVisit: vi.fn((options: { stage: string; level: number; completedAtStart: boolean }) =>
        calls.push(`begin:${options.stage}/${options.level}${options.completedAtStart ? ":replay" : ""}`),
    ),
    endVisit: vi.fn(() => calls.push("end")),
    complete: vi.fn((stars: number) => calls.push(`complete:${stars}`)),
    noteHintsOpened: vi.fn(() => calls.push("hints")),
    noteReset: vi.fn(() => calls.push("reset")),
};

vi.mock("~/lib/levelTelemetry", () => ({ getLevelFunnel: () => funnel }));

const levelManager = new LevelManager();
const game = {
    currentStage: "Intro",
    currentLevel: 2,
    isLevelCompleted: false,
    isVisualMode: false,
    currentDifficulty: "beginner",
    levelManager,
    progressManager: {
        getLevelStars: vi.fn(() => 2),
        getProgress: vi.fn(() => ({ completedLevels: save.completedLevels })),
    },
};
/** What the save holds, keyed the way ProgressManager stores it. */
const save: { completedLevels: Record<string, number[]> } = { completedLevels: {} };
vi.mock("~/contexts/GameContext", () => ({ useGameContext: () => game }));
vi.mock("~/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "tr" }) }));

const { useLevelTelemetry, firstUnmetObjective, clearedInSave } = await import("~/hooks/useLevelTelemetry");

function render(props: { ready: boolean; hintsOpen: boolean }) {
    return renderHook(current => useLevelTelemetry(current), { initialProps: props });
}

beforeEach(() => {
    calls.length = 0;
    Object.assign(game, { currentStage: "Intro", currentLevel: 2, isLevelCompleted: false, isVisualMode: false });
    save.completedLevels = {};
});

describe("useLevelTelemetry", () => {
    it("waits for the page to settle on its level before starting a visit", () => {
        const hook = render({ ready: false, hintsOpen: false });
        expect(calls).toEqual(["context:tr/terminal/beginner"]);

        hook.rerender({ ready: true, hintsOpen: false });
        expect(calls).toEqual(["context:tr/terminal/beginner", "begin:intro/2"]);
    });

    it("reports the clear with the stored stars, and the hints panel when it opens", () => {
        const hook = render({ ready: true, hintsOpen: false });
        hook.rerender({ ready: true, hintsOpen: true });
        game.isLevelCompleted = true;
        hook.rerender({ ready: true, hintsOpen: true });

        expect(calls.slice(-2)).toEqual(["hints", "complete:2"]);
        expect(game.progressManager.getLevelStars).toHaveBeenCalledWith("intro", 2);
    });

    it("ends the visit on a level change and starts the next", () => {
        const hook = render({ ready: true, hintsOpen: false });
        Object.assign(game, { currentStage: "Files", currentLevel: 1 });
        hook.rerender({ ready: true, hintsOpen: false });

        expect(calls).toEqual(["context:tr/terminal/beginner", "begin:intro/2", "end", "begin:files/1"]);
    });

    // The funnel asks which levels make players reach for the hints. A panel that simply stayed
    // open from the previous level is not the player reaching for them again.
    it("counts the hints only when the player opens the panel, not when it was left open", () => {
        const hook = render({ ready: true, hintsOpen: false });
        hook.rerender({ ready: true, hintsOpen: true });
        Object.assign(game, { currentStage: "Files", currentLevel: 1 });
        hook.rerender({ ready: true, hintsOpen: true });
        expect(calls.filter(call => call === "hints")).toHaveLength(1);

        hook.rerender({ ready: true, hintsOpen: false });
        hook.rerender({ ready: true, hintsOpen: true });
        expect(calls.slice(-1)).toEqual(["hints"]);
        expect(calls.filter(call => call === "hints")).toHaveLength(2);
    });

    it("marks a level that was already cleared as a replay", () => {
        game.isLevelCompleted = true;
        render({ ready: true, hintsOpen: false });
        expect(calls).toContain("begin:intro/2:replay");
    });

    // In-app navigation stores progress under "Intro", while the sitemap and shared links open
    // "?stage=intro". GameContext's own flag looks the level up under the URL's spelling only, so a
    // cleared level opened from a search result would otherwise count as a fresh attempt.
    it("recognises a replay whatever spelling the URL and the save use for the stage", () => {
        game.currentStage = "intro";
        save.completedLevels = { Intro: [1, 2] };
        render({ ready: true, hintsOpen: false });
        expect(calls).toContain("begin:intro/2:replay");

        calls.length = 0;
        game.currentStage = "Intro";
        save.completedLevels = { intro: [2] };
        render({ ready: true, hintsOpen: false });
        expect(calls).toContain("begin:intro/2:replay");
    });

    it("does not mistake another level's clear for a replay", () => {
        save.completedLevels = { Intro: [1, 3], Files: [2] };
        render({ ready: true, hintsOpen: false });
        expect(calls).toContain("begin:intro/2");
        expect(calls).not.toContain("begin:intro/2:replay");
    });

    it("updates the context when the player switches to the visual board", () => {
        const hook = render({ ready: true, hintsOpen: false });
        game.isVisualMode = true;
        hook.rerender({ ready: true, hintsOpen: false });
        expect(calls.at(-1)).toBe("context:tr/visual/beginner");
    });

    it("ends the visit when the page goes away, and passes resets through", () => {
        const hook = render({ ready: true, hintsOpen: false });
        act(() => hook.result.current.noteReset());
        hook.unmount();
        expect(calls.slice(-2)).toEqual(["reset", "end"]);
    });

    it("finds a clear in the save under any spelling of the stage", () => {
        expect(clearedInSave({ Intro: [2] }, "intro", 2)).toBe(true);
        expect(clearedInSave({ intro: [2] }, "Intro", 2)).toBe(true);
        expect(clearedInSave({ TeamWork: [1] }, "teamwork", 1)).toBe(true);
        expect(clearedInSave({ Intro: [1] }, "intro", 2)).toBe(false);
        expect(clearedInSave({ Files: [2] }, "intro", 2)).toBe(false);
        expect(clearedInSave({}, "intro", 2)).toBe(false);
    });

    it("finds the first open objective the way the checklist shows it", () => {
        const level = levelManager.getLevel("intro", 1)!;
        expect(firstUnmetObjective(level)).toBe(0);
        expect(firstUnmetObjective(null)).toBe(-1);
        expect(
            firstUnmetObjective({
                ...level,
                completedRequirements: level.requirements.map(requirement => requirement.id),
            }),
        ).toBe(-1);
    });
});
