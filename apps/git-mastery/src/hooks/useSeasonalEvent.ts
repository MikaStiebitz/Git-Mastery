"use client";

import { useEffect, useState } from "react";
import { useGameContext } from "~/contexts/GameContext";
import { activeEventAt, type LiveEvent } from "~/lib/seasonalEvents";
import { ProgressManager } from "~/models/ProgressManager";

export interface SeasonalState {
    /** The event running now, or null. Always null until `ready`. */
    live: LiveEvent | null;
    /** The instant `live` was read at, in epoch ms. Drives every "time left". */
    now: number;
    /** False on the server and in the first client render, true once the clock has been read. */
    ready: boolean;
}

/** Often enough that "3 hours left" never goes stale, rarely enough to cost nothing. */
const REFRESH_MS = 60_000;

const NOT_READ: SeasonalState = { live: null, now: 0, ready: false };

/**
 * The seasonal event running right now.
 *
 * The site is a static export, so the date it was built on means nothing: anything that depends on
 * today waits until after hydration (`ready`) and renders nothing before it, which keeps the server
 * markup and the first client render identical. The clock is then re-read once a minute, so a tab
 * left open over midnight UTC on New Year's Eve closes Code Freeze on its own and the time left
 * keeps counting down.
 */
export function useSeasonalEvent(): SeasonalState {
    const [state, setState] = useState<SeasonalState>(NOT_READ);

    useEffect(() => {
        const read = () => {
            const now = Date.now();
            setState({ live: activeEventAt(now), now, ready: true });
        };
        read();
        const id = window.setInterval(read, REFRESH_MS);
        return () => window.clearInterval(id);
    }, []);

    return state;
}

/**
 * What an earned coin is worth right now — 2 under Double XP or a seasonal event, never more — for
 * every place that prints a reward before it is earned (an arcade tile's "+10"). Read from the
 * ProgressManager, the thing that actually pays, so the label can never promise a different number.
 * Re-read whenever progress changes (buying Double XP) and once a minute with the season.
 */
export function useCoinMultiplier(): 1 | 2 {
    const { progressManager } = useGameContext();
    const { now } = useSeasonalEvent();
    const [multiplier, setMultiplier] = useState<1 | 2>(1);

    useEffect(() => {
        const read = () => setMultiplier(progressManager.getCoinMultiplier());
        read();
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        return () => window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
    }, [progressManager, now]);

    return multiplier;
}
