"use client";

import { useEffect, useState } from "react";
import { loadSimProgress, SIM_PROGRESS_EVENT, SIM_PROGRESS_KEY, type SimProgress } from "~/simulation/progress";

/**
 * The player's best stars per case, kept current: a case solved in another tab (storage event) or
 * on this page (our own event) shows up without a reload. Null until mounted, so the server render
 * and the first client render agree and the page can show placeholders instead of guessing.
 */
export function useSimProgress(): SimProgress | null {
    const [progress, setProgress] = useState<SimProgress | null>(null);

    useEffect(() => {
        const refresh = () => setProgress(loadSimProgress());
        const onStorage = (event: StorageEvent) => {
            if (event.key === null || event.key === SIM_PROGRESS_KEY) refresh();
        };
        refresh();
        window.addEventListener(SIM_PROGRESS_EVENT, refresh);
        window.addEventListener("storage", onStorage);
        return () => {
            window.removeEventListener(SIM_PROGRESS_EVENT, refresh);
            window.removeEventListener("storage", onStorage);
        };
    }, []);

    return progress;
}
