"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useGameContext } from "~/contexts/GameContext";
import { getActiveClass, subscribeActiveClass } from "~/lib/classroom";
import {
    afterClick,
    afterShown,
    ensureFirstSeen,
    isNudgeDue,
    readNudgeState,
    useNudgeState,
    writeNudgeState,
} from "~/lib/support/nudge";
import { useSupporter } from "~/lib/supporter/store";

/** How long to wait before trying again when a dialog is in the way. */
const RETRY_MS = 3000;

/**
 * One ask for support, shared by the home-page dialog and the card under a solved level.
 *
 * Both read the same schedule (lib/support/nudge.ts), so showing either one counts as an ask and
 * pushes the other back: a player who saw the card after their fifth level is not also greeted by the
 * dialog on the home page an hour later. The ask is latched open once it appears, because putting it
 * on screen is what moves the schedule on, and the schedule would otherwise close it again at once.
 */
export function useSupportAsk({ enabled, delayMs = 0 }: { enabled: boolean; delayMs?: number }) {
    const { progressManager } = useGameContext();
    const supporter = useSupporter();
    const state = useNudgeState();
    const inClass = useSyncExternalStore(
        subscribeActiveClass,
        () => getActiveClass() !== null,
        () => false,
    );
    const [open, setOpen] = useState(false);

    const completedLevels = Object.values(progressManager.getProgress().completedLevels).reduce(
        (sum, levels) => sum + levels.length,
        0,
    );
    const isSupporter = supporter !== null;

    // Start the "not in the first minutes" clock the first time this browser gets here.
    useEffect(() => {
        if (enabled) ensureFirstSeen();
    }, [enabled]);

    const due = enabled && isNudgeDue({ completedLevels, isSupporter, inClass, state, now: new Date() });

    useEffect(() => {
        if (!due || open) return;
        let timer: number;
        const attempt = () => {
            // Look again at the moment of asking: a tab left open for an hour, a code redeemed meanwhile.
            const current = readNudgeState();
            if (!isNudgeDue({ completedLevels, isSupporter, inClass, state: current, now: new Date() })) return;
            // Never on top of a dialog the player opened (a story, the shop, the first-visit welcome),
            // and not in a hidden tab: try again shortly, without having counted it as an ask.
            if (document.visibilityState !== "visible" || document.querySelector('[role="dialog"]')) {
                timer = window.setTimeout(attempt, RETRY_MS);
                return;
            }
            writeNudgeState(afterShown(current, new Date()));
            setOpen(true);
        };
        timer = window.setTimeout(attempt, delayMs);
        return () => window.clearTimeout(timer);
    }, [due, open, delayMs, completedLevels, isSupporter, inClass]);

    const close = useCallback(() => setOpen(false), []);
    /** The player opened a sponsor link: they are on their way, so the next ask waits two months. */
    const followed = useCallback(() => writeNudgeState(afterClick(readNudgeState(), new Date())), []);

    return { open: open && !isSupporter, close, followed, completedLevels };
}
