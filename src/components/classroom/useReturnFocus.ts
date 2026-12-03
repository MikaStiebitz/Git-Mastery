"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Hands focus back to whatever opened a dialog, once it closes.
 *
 * The classroom's dialogs are opened from state (a grid cell, a menu action, an intercepted link)
 * rather than through a Radix `DialogTrigger`, so Radix has nothing to return focus to and drops it
 * on `<body>`: a keyboard user would start again at the top of the page after every dialog.
 *
 * The opener is read in a layout effect when `open` turns true, which runs before Radix moves focus
 * into the dialog. If that element is gone by the time the dialog closes (the row of a student who
 * was just removed), `fallback` names where to go instead.
 *
 * Returns the handler for `DialogContent`'s `onCloseAutoFocus`.
 */
export function useReturnFocus(open: boolean, fallback?: () => HTMLElement | null | undefined) {
    const opener = useRef<HTMLElement | null>(null);
    const latestFallback = useRef(fallback);

    useLayoutEffect(() => {
        latestFallback.current = fallback;
    });

    useLayoutEffect(() => {
        if (!open) return;
        const active = document.activeElement;
        opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
    }, [open]);

    return useCallback((event: Event) => {
        const target = opener.current?.isConnected ? opener.current : latestFallback.current?.();
        opener.current = null;
        if (!target) return;
        event.preventDefault();
        target.focus();
    }, []);
}
