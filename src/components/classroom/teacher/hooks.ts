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

/**
 * While `active`, a click on any link that would take the page somewhere else in the site (the top
 * bar, the footer, the dashboard's own links) is held back and handed to `onAttempt`, which asks
 * first. Client-side navigation never fires `beforeunload`, so without this only reloads and closed
 * tabs would ask. `onAttempt` gets a `proceed` that follows the very same link, so a Next.js link
 * stays a client-side navigation with the right base path.
 *
 * Captured on the document, ahead of React's own listeners, so a link's handler never runs for a
 * click that was held back. New-tab clicks, downloads, other origins and same-page anchors pass.
 */
export function useLeaveGuard(active: boolean, onAttempt: (proceed: () => void) => void): void {
    const attempt = useRef(onAttempt);
    useLayoutEffect(() => {
        attempt.current = onAttempt;
    }, [onAttempt]);

    useEffect(() => {
        if (!active) return;
        let bypass = false;
        const onClick = (event: MouseEvent) => {
            if (bypass || event.defaultPrevented || event.button !== 0) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
            if (!(anchor instanceof HTMLAnchorElement)) return;
            if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
            const to = new URL(anchor.href, window.location.href);
            if (to.origin !== window.location.origin) return;
            if (to.pathname === window.location.pathname && to.search === window.location.search) return;

            event.preventDefault();
            event.stopPropagation();
            attempt.current(() => {
                bypass = true;
                try {
                    if (anchor.isConnected) anchor.click();
                    else window.location.assign(to.href);
                } finally {
                    bypass = false;
                }
            });
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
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
