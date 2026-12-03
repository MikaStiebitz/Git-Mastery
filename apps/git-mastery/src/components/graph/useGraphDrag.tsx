"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
    type ReactNode,
    type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { DragSource, DropKey } from "./GraphCanvas";

/**
 * Pointer-driven drag and drop for the graph: pick up HEAD, a branch label or a commit, and drop
 * it on something. Pointer events rather than HTML5 drag and drop, because those never fire for
 * touch. A press only becomes a drag once it travels a few pixels, so a tap stays a tap.
 */

/** How far a press travels before it turns into a drag. */
const DRAG_THRESHOLD = 6;
/** Distance from the scroller's edge where a drag starts scrolling it, and the top speed. */
const EDGE = 40;
const EDGE_SPEED = 14;

export interface DragState {
    source: DragSource;
    valid: ReadonlySet<DropKey>;
    over: DropKey | null;
}

interface Pending {
    source: DragSource;
    pointerId: number;
    x0: number;
    y0: number;
}

interface UseGraphDragOptions {
    enabled: boolean;
    scroller: RefObject<HTMLElement | null>;
    validTargets: (source: DragSource) => ReadonlySet<DropKey>;
    onDrop: (source: DragSource, target: DropKey) => void;
}

export interface GraphDrag {
    drag: DragState | null;
    start: (source: DragSource, event: ReactPointerEvent) => void;
    /** Where the floating preview goes; the hook moves it with the pointer without re-rendering. */
    ghostRef: (el: HTMLElement | null) => void;
}

function dropKeyAt(x: number, y: number): DropKey | null {
    const el = document.elementFromPoint(x, y)?.closest("[data-drop]");
    return (el?.getAttribute("data-drop") as DropKey | null) ?? null;
}

export function useGraphDrag({ enabled, scroller, validTargets, onDrop }: UseGraphDragOptions): GraphDrag {
    const [drag, setDrag] = useState<DragState | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const pending = useRef<Pending | null>(null);
    const pointer = useRef({ x: 0, y: 0 });
    const ghost = useRef<HTMLElement | null>(null);
    const velocity = useRef({ x: 0, y: 0 });
    const frame = useRef<number | null>(null);
    const cleanup = useRef<(() => void) | null>(null);
    // The latest callbacks, so window listeners added at pointerdown never call stale ones.
    const callbacks = useRef({ validTargets, onDrop });
    callbacks.current = { validTargets, onDrop };

    const update = (next: DragState | null) => {
        dragRef.current = next;
        setDrag(next);
    };

    const placeGhost = () => {
        const el = ghost.current;
        if (el) el.style.transform = `translate3d(${pointer.current.x}px, ${pointer.current.y}px, 0)`;
    };

    const refreshOver = () => {
        const current = dragRef.current;
        if (!current) return;
        const over = dropKeyAt(pointer.current.x, pointer.current.y);
        if (over !== current.over) update({ ...current, over });
    };

    const stopScrolling = () => {
        velocity.current = { x: 0, y: 0 };
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null;
    };

    const scrollStep = () => {
        const el = scroller.current;
        const { x, y } = velocity.current;
        if (!el || (x === 0 && y === 0)) {
            frame.current = null;
            return;
        }
        el.scrollBy(x, y);
        refreshOver();
        frame.current = requestAnimationFrame(scrollStep);
    };

    /** Scroll the canvas while the pointer rests near one of its edges. */
    const edgeScroll = () => {
        const el = scroller.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const { x, y } = pointer.current;
        const speed = (distance: number) => (distance < EDGE ? Math.ceil(((EDGE - distance) / EDGE) * EDGE_SPEED) : 0);
        velocity.current = {
            x: speed(x - rect.left) > 0 ? -speed(x - rect.left) : speed(rect.right - x),
            y: speed(y - rect.top) > 0 ? -speed(y - rect.top) : speed(rect.bottom - y),
        };
        if (frame.current === null && (velocity.current.x !== 0 || velocity.current.y !== 0)) {
            frame.current = requestAnimationFrame(scrollStep);
        }
    };

    const finish = () => {
        cleanup.current?.();
        cleanup.current = null;
        pending.current = null;
        stopScrolling();
        update(null);
    };

    const start = useCallback(
        (source: DragSource, event: ReactPointerEvent) => {
            if (!enabled || (event.pointerType === "mouse" && event.button !== 0) || pending.current) return;
            pending.current = { source, pointerId: event.pointerId, x0: event.clientX, y0: event.clientY };
            pointer.current = { x: event.clientX, y: event.clientY };

            const move = (e: PointerEvent) => {
                const p = pending.current;
                if (!p || e.pointerId !== p.pointerId) return;
                pointer.current = { x: e.clientX, y: e.clientY };
                if (!dragRef.current) {
                    if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < DRAG_THRESHOLD) return;
                    update({ source: p.source, valid: callbacks.current.validTargets(p.source), over: null });
                }
                e.preventDefault();
                placeGhost();
                refreshOver();
                edgeScroll();
            };

            const up = (e: PointerEvent) => {
                const p = pending.current;
                if (!p || e.pointerId !== p.pointerId) return;
                const current = dragRef.current;
                if (current) {
                    // The press ends on a different element than it began, so the browser may
                    // still send a click to whatever both share. That click is not the player's.
                    const swallow = (click: MouseEvent) => {
                        click.stopPropagation();
                        click.preventDefault();
                    };
                    window.addEventListener("click", swallow, { capture: true, once: true });
                    window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
                    const over = dropKeyAt(e.clientX, e.clientY);
                    finish();
                    if (over && current.valid.has(over)) callbacks.current.onDrop(current.source, over);
                    return;
                }
                finish();
            };

            const cancel = (e: PointerEvent) => {
                if (pending.current && e.pointerId === pending.current.pointerId) finish();
            };
            const key = (e: KeyboardEvent) => {
                if (e.key === "Escape" && dragRef.current) {
                    e.preventDefault();
                    finish();
                }
            };

            window.addEventListener("pointermove", move, { passive: false });
            window.addEventListener("pointerup", up);
            window.addEventListener("pointercancel", cancel);
            window.addEventListener("keydown", key);
            cleanup.current = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
                window.removeEventListener("pointercancel", cancel);
                window.removeEventListener("keydown", key);
            };
        },
        // The handlers read everything else through refs.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [enabled],
    );

    // Turning drag off (a card starts picking) or unmounting ends any drag in progress.
    useEffect(() => {
        if (!enabled && pending.current) finish();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled]);
    useEffect(
        () => () => {
            cleanup.current?.();
            stopScrolling();
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const ghostRef = useCallback((el: HTMLElement | null) => {
        ghost.current = el;
        if (el) el.style.transform = `translate3d(${pointer.current.x}px, ${pointer.current.y}px, 0)`;
    }, []);

    return { drag, start, ghostRef };
}

/** The floating preview under the pointer: what is being dragged, and what a drop here would do. */
export function DragGhost({ ghostRef, children }: { ghostRef: (el: HTMLElement | null) => void; children: ReactNode }) {
    if (typeof document === "undefined") return null;
    return createPortal(
        <div
            ref={ghostRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-(--z-tooltip) will-change-transform">
            {/* Above the pointer: a finger or the cursor never hides the preview, nor the target. */}
            <div className="flex -translate-x-1/2 translate-y-[calc(-100%-18px)] flex-col items-center gap-1.5">
                {children}
            </div>
        </div>,
        document.body,
    );
}
