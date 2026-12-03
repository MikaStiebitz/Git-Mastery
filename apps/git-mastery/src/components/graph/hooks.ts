"use client";

import { useCallback, useEffect, useState } from "react";

/** The player's `prefers-reduced-motion` setting, live. */
export function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return;
        const query = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReduced(query.matches);
        update();
        query.addEventListener?.("change", update);
        return () => query.removeEventListener?.("change", update);
    }, []);
    return reduced;
}

/** Width of one character of the graph's label font: Geist Mono at 11px. */
const FALLBACK_CHAR_W = 6.6;

/**
 * Pills are laid out by the graph itself (they travel between rows), so their width is computed
 * from the label length. The font is monospace; measuring one run of characters once the web font
 * has loaded gives the exact advance.
 */
export function useMonoCharWidth(): number {
    const [width, setWidth] = useState(FALLBACK_CHAR_W);
    useEffect(() => {
        if (typeof document === "undefined") return;
        let cancelled = false;
        const measure = () => {
            const probe = document.createElement("span");
            probe.textContent = "0123456789abcdefghij";
            probe.style.cssText =
                "position:absolute;visibility:hidden;white-space:pre;font-size:11px;font-weight:600;font-family:var(--font-code);";
            document.body.appendChild(probe);
            const measured = probe.getBoundingClientRect().width / 20;
            probe.remove();
            if (!cancelled && measured > 3 && measured < 12) setWidth(Math.round(measured * 100) / 100);
        };
        measure();
        void document.fonts?.ready.then(measure);
        return () => {
            cancelled = true;
        };
    }, []);
    return width;
}

const EXPLAIN_KEY = "gm-graph-explain";

/**
 * Explain mode is on unless the player switched it off. Remembered per browser; storage can be
 * blocked (private mode, embedded previews), so every access is guarded and the default wins.
 */
export function useExplainPreference(): [boolean, (on: boolean) => void] {
    const [on, setOn] = useState(true);
    useEffect(() => {
        try {
            if (window.localStorage.getItem(EXPLAIN_KEY) === "off") setOn(false);
        } catch {
            // Storage blocked: keep the default.
        }
    }, []);
    const update = useCallback((next: boolean) => {
        setOn(next);
        try {
            window.localStorage.setItem(EXPLAIN_KEY, next ? "on" : "off");
        } catch {
            // Storage blocked: the choice lasts for this visit.
        }
    }, []);
    return [on, update];
}
