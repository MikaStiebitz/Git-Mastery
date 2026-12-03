"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes } from "react";
import { cn } from "~/lib/utils";

/**
 * A row that scrolls sideways when it holds more than fits: it fades at an edge that hides more,
 * a mouse wheel scrolls it (a wheel only goes up and down), and whatever takes the keyboard
 * scrolls into view. Room all round keeps focus rings and keycap shadows from being clipped.
 * Works in right-to-left too.
 */
export function ScrollRow({ className, style, onScroll, onFocus, children, ...props }: HTMLAttributes<HTMLDivElement>) {
    const rowRef = useRef<HTMLDivElement>(null);
    const [hidden, setHidden] = useState({ left: false, right: false });

    const measure = useCallback(() => {
        const row = rowRef.current;
        if (!row) return;
        const rtl = getComputedStyle(row).direction === "rtl";
        // scrollLeft runs negative in right-to-left; the distance from the start is what counts.
        const fromStart = Math.abs(row.scrollLeft);
        const rest = row.scrollWidth - row.clientWidth - fromStart;
        const start = fromStart > 1;
        const end = rest > 1;
        const next = { left: rtl ? end : start, right: rtl ? start : end };
        setHidden(previous => (previous.left === next.left && previous.right === next.right ? previous : next));
    }, []);

    // After every render (what is in the row may have changed) and whenever the row changes size.
    useLayoutEffect(measure);
    useEffect(() => {
        const row = rowRef.current;
        if (!row || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(row);
        return () => observer.disconnect();
    }, [measure]);

    useEffect(() => {
        const row = rowRef.current;
        if (!row) return;
        const onWheel = (event: WheelEvent) => {
            if (row.scrollWidth <= row.clientWidth || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
            const direction = getComputedStyle(row).direction === "rtl" ? -1 : 1;
            const before = row.scrollLeft;
            row.scrollLeft += event.deltaY * direction;
            // At either end, the page scrolls on as usual.
            if (row.scrollLeft !== before) event.preventDefault();
        };
        row.addEventListener("wheel", onWheel, { passive: false });
        return () => row.removeEventListener("wheel", onWheel);
    }, []);

    const mask =
        hidden.left || hidden.right
            ? `linear-gradient(to right, ${hidden.left ? "transparent, black 2rem" : "black, black"}, ${
                  hidden.right ? "black calc(100% - 2rem), transparent" : "black"
              })`
            : undefined;

    return (
        <div
            ref={rowRef}
            {...props}
            onScroll={event => {
                measure();
                onScroll?.(event);
            }}
            onFocus={event => {
                if (event.target !== event.currentTarget)
                    event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
                onFocus?.(event);
            }}
            style={mask ? { ...style, maskImage: mask, WebkitMaskImage: mask } : style}
            className={cn(
                // A control scrolled to by keyboard stops clear of the fade.
                "flex scroll-px-8 [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden",
                className,
            )}>
            {children}
        </div>
    );
}
