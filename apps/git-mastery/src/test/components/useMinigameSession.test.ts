import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useMinigameSession } from "~/components/minigames/useMinigameSession";

/**
 * The arcade's game loop. The games end on timers they do not clear, so a score can arrive late,
 * twice, or for a game the player already left; only the first score of the open round may count.
 */

function fakeProgress() {
    let best = 0;
    let coins = 0;
    return {
        getMinigameScore: () => best,
        getCoins: () => coins,
        completeMinigame: vi.fn((_id: string, reward: number, score = reward) => {
            coins += reward;
            best = Math.max(best, score);
        }),
    };
}

function session() {
    const progress = fakeProgress();
    const hook = renderHook(() => useMinigameSession(progress));
    return { progress, hook, current: () => hook.result.current };
}

describe("useMinigameSession", () => {
    it("opens a game and banks its score with the registry's reward", () => {
        const { progress, current } = session();
        act(() => current().play("commit-champion"));
        expect(current().activeDef?.id).toBe("commit-champion");
        expect(current().run).toBeNull();

        const round = current().round;
        act(() => current().complete("commit-champion", round, 480));
        expect(progress.completeMinigame).toHaveBeenCalledWith("commit-champion", 20, 480);
        expect(current().run).toEqual({ gameId: "commit-champion", score: 480, previousBest: 0, coinsEarned: 20 });
    });

    it("counts a round's score once, however often the game reports it", () => {
        const { progress, current } = session();
        act(() => current().play("branch-master"));
        const round = current().round;
        act(() => current().complete("branch-master", round, 100));
        act(() => current().complete("branch-master", round, 900));
        expect(progress.completeMinigame).toHaveBeenCalledOnce();
        expect(current().run?.score).toBe(100);
    });

    it("ignores a score that arrives after the player left the game", () => {
        const { progress, current } = session();
        act(() => current().play("merge-master"));
        const round = current().round;
        act(() => current().leave());
        expect(current().activeDef).toBeNull();

        act(() => current().complete("merge-master", round, 300));
        expect(progress.completeMinigame).not.toHaveBeenCalled();
        expect(current().run).toBeNull();
    });

    it("does not greet the next game with the last game's late score", () => {
        const { progress, current } = session();
        act(() => current().play("merge-master"));
        const oldRound = current().round;
        act(() => current().play("graph-puzzle"));

        act(() => current().complete("merge-master", oldRound, 300));
        expect(current().run).toBeNull();
        expect(current().activeDef?.id).toBe("graph-puzzle");
        expect(progress.completeMinigame).not.toHaveBeenCalled();
    });

    it("starts a fresh round on play again, which can be scored again", () => {
        const { progress, current } = session();
        act(() => current().play("commit-champion"));
        const first = current().round;
        act(() => current().complete("commit-champion", first, 50));

        act(() => current().playAgain());
        expect(current().run).toBeNull();
        expect(current().activeDef?.id).toBe("commit-champion");
        const second = current().round;
        expect(second).not.toBe(first);

        act(() => current().complete("commit-champion", first, 999));
        expect(current().run).toBeNull();
        act(() => current().complete("commit-champion", second, 70));
        expect(current().run).toMatchObject({ score: 70, previousBest: 50 });
        expect(progress.completeMinigame).toHaveBeenCalledTimes(2);
    });
});
