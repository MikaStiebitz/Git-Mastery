"use client";

import { useEffect, useState } from "react";

/**
 * The current time, refreshed every `intervalMs` while `active`, and immediately whenever the tab
 * becomes visible again — a background tab's timers are throttled, so coming back must not show a
 * stale clock for up to a second.
 */
export function useNow(active: boolean, intervalMs = 250): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!active) return;
        const tick = () => setNow(Date.now());
        tick();
        const id = window.setInterval(tick, intervalMs);
        document.addEventListener("visibilitychange", tick);
        window.addEventListener("focus", tick);
        return () => {
            window.clearInterval(id);
            document.removeEventListener("visibilitychange", tick);
            window.removeEventListener("focus", tick);
        };
    }, [active, intervalMs]);

    return now;
}
