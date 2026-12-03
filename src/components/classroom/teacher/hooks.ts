"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { useLanguage } from "~/contexts/LanguageContext";
import { translations } from "~/translations";
import { pluralKey } from "./format";
import { fillTemplate } from "~/lib/fillTemplate";

/** Small hooks the teacher screens share. None of them knows about classes. */

function subscribeMedia(query: string) {
    return (onChange: () => void) => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
        const list = window.matchMedia(query);
        list.addEventListener("change", onChange);
        return () => list.removeEventListener("change", onChange);
    };
}

/**
 * Whether a media query matches, kept live. `false` on the server and wherever `matchMedia` is
 * missing, so the first paint is the small-screen, full-motion layout and never a blank one.
 */
export function useMediaQuery(query: string): boolean {
    const subscribe = useMemo(() => subscribeMedia(query), [query]);
    return useSyncExternalStore(
        subscribe,
        () => typeof window.matchMedia === "function" && window.matchMedia(query).matches,
        () => false,
    );
}

export function usePrefersReducedMotion(): boolean {
    return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** The current time, re-read every `intervalMs`, so "5 minutes ago" keeps telling the truth. */
export function useNow(intervalMs = 30_000): number {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), intervalMs);
        return () => window.clearInterval(id);
    }, [intervalMs]);
    return now;
}

/**
 * A ref that always holds the latest value. Timers and listeners read through it, so they can be
 * set up once instead of being torn down and restarted on every render (which would reset an
 * interval before it ever fired).
 */
export function useLatest<T>(value: T) {
    const ref = useRef(value);
    useLayoutEffect(() => {
        ref.current = value;
    });
    return ref;
}

/**
 * Ask the browser to confirm before the tab is closed or reloaded while `active`. In-app links
 * do not fire `beforeunload`; the dashboard guards its own links separately.
 */
export function useUnsavedChangesWarning(active: boolean): void {
    useEffect(() => {
        if (!active) return;
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            // Older browsers only show the prompt when returnValue is set.
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [active]);
}

export type CopyState = { key: string; ok: boolean } | null;

/**
 * Copy text to the clipboard and remember, for a moment, which button did it and whether it
 * worked, so that button can say "Copied" and a status line can announce it.
 */
export function useCopy(resetMs = 2_000) {
    const [state, setState] = useState<CopyState>(null);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const copy = useCallback(
        async (key: string, text: string) => {
            let ok = false;
            try {
                await navigator.clipboard.writeText(text);
                ok = true;
            } catch {
                // Denied permission or an insecure context. The caller shows the text itself, so
                // the failure message only has to say "copy it by hand".
            }
            window.clearTimeout(timer.current);
            setState({ key, ok });
            timer.current = window.setTimeout(() => setState(null), resetMs);
        },
        [resetMs],
    );

    return { copied: state, copy };
}

/**
 * `t()` for counted strings: picks `base.one` / `base.other` by the language's plural rules and
 * fills in `{count}`.
 */
export function usePlural() {
    const { t, language } = useLanguage();
    return useCallback(
        (base: string, count: number) => {
            const strings = translations[language] as Record<string, string>;
            const english = translations.en as Record<string, string>;
            const key = pluralKey(language, base, count, candidate => candidate in strings || candidate in english);
            return fillTemplate(t(key), { count: count.toLocaleString(language) });
        },
        [t, language],
    );
}
