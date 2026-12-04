"use client";

import { useCallback, useRef, useState } from "react";
import { MINIGAMES } from "~/components/minigames/registry";
import { recordMinigameRun, type MinigameRun } from "~/components/minigames/MinigameResult";

type Progress = Parameters<typeof recordMinigameRun>[0];

/**
 * The arcade's game loop: which game is open, the round being played, and its result.
 *
 * Every round gets a number, and a game may report a score once, for its own round only. The games
 * end on timers they do not clear, so a game the player has already left can still call
 * `onComplete` a moment later; without the round check that late score would be banked and its
 * result screen would greet the player in the next game they open.
 */
export function useMinigameSession(progressManager: Progress) {
    const [activeMinigame, setActiveMinigame] = useState<string | null>(null);
    const [run, setRun] = useState<MinigameRun | null>(null);
    const [round, setRound] = useState(0);
    const roundRef = useRef(0);
    const settledRef = useRef(-1);

    const nextRound = useCallback(() => {
        roundRef.current += 1;
        setRound(roundRef.current);
    }, []);

    const play = useCallback(
        (gameId: string) => {
            nextRound();
            setRun(null);
            setActiveMinigame(gameId);
        },
        [nextRound],
    );

    /** Remounts the same game on its start screen. */
    const playAgain = useCallback(() => {
        nextRound();
        setRun(null);
    }, [nextRound]);

    const leave = useCallback(() => {
        nextRound();
        setRun(null);
        setActiveMinigame(null);
    }, [nextRound]);

    /** The `onComplete` for the game mounted in `round`. */
    const complete = useCallback(
        (gameId: string, forRound: number, score: number) => {
            if (forRound !== roundRef.current || settledRef.current === forRound) return;
            settledRef.current = forRound;
            // The coins are the arcade's advertised reward from the registry; `score` is what the
            // player just scored. Passing `score` as the reward paid out a time-dependent number
            // many times larger than the "+10" on the card.
            const reward = MINIGAMES.find(game => game.id === gameId)?.coins ?? 0;
            setRun(recordMinigameRun(progressManager, gameId, reward, score));
        },
        [progressManager],
    );

    const activeDef = MINIGAMES.find(game => game.id === activeMinigame) ?? null;

    return { activeDef, run, round, play, playAgain, leave, complete };
}
