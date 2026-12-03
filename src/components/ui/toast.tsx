"use client";

import {
    createContext,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type KeyboardEvent,
    type ReactNode,
} from "react";
import { X } from "lucide-react";
import { cn } from "~/lib/utils";

/**
 * Notices that arrive on their own — "ready for offline", "update available" — and must neither
 * block play nor disappear before they can be read.
 *
 * A toast is one raised night panel in the corner, the same plane as a dialog but smaller, with the
 * sticker shadow in the colour of what it reports (lime: it worked; grape: something new on main).
 * It never takes focus, so a player typing a command keeps typing. Keyboard users jump to it with F8
 * (the level terminal keeps Tab for completion, so Tab alone may never get there) or reach it with
 * Tab, and close it with Escape or its close button, which hands focus back to where it came from.
 * One that closes by itself waits while it is hovered, focused or in a background tab, so it is
 * never gone before anyone saw it.
 *
 * Toasts also wait while a modal dialog is open. A dialog is the one thing the player is asked to
 * deal with right now, and a toast sits above its overlay: on a phone it would cover the dialog's
 * own button (the first-visit welcome and a level's story both open while the worker is still
 * precaching). So the viewport holds its toasts back until the dialog has closed and settled.
 */

const TONES = {
    lime: {
        panel: "shadow-[0_0_0_4px_var(--color-gm-void),6px_6px_0_0_var(--color-gm-lime)]",
        keycap: "border-gm-lime-edge bg-gm-lime text-gm-void",
    },
    grape: {
        panel: "shadow-[0_0_0_4px_var(--color-gm-void),6px_6px_0_0_var(--color-gm-grape)]",
        keycap: "border-gm-grape-edge bg-gm-grape text-gm-ink",
    },
} as const;

export type ToastTone = keyof typeof TONES;

/** The key that moves focus into the first toast, as in Radix's and Sonner's toasts. */
export const TOAST_HOTKEY = "F8";

/**
 * How long toasts stay back after a dialog closed: its exit animation (200ms) plus a beat, and long
 * enough that a dialog closing straight into the next one (welcome → level story) does not flash a
 * toast in between.
 */
export const TOAST_RELEASE_DELAY_MS = 700;

/**
 * Every modal in the app is the shared Radix Dialog (src/components/ui/dialog.tsx), whose content is
 * `role="dialog"` with `data-state="open"` from the moment it opens until its exit animation starts.
 */
const OPEN_MODAL_SELECTOR = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]';

/** Whether a modal dialog is open in `root`. */
export function isModalDialogOpen(root: ParentNode): boolean {
    return root.querySelector(OPEN_MODAL_SELECTOR) !== null;
}

function subscribeModalDialogs(listener: () => void) {
    // Dialogs are portalled straight into <body>, and open/close flips `data-state` on their content.
    // Two narrow observers instead of one that also hears every terminal line and GSAP frame.
    const portals = new MutationObserver(listener);
    portals.observe(document.body, { childList: true });
    const states = new MutationObserver(listener);
    states.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-state"] });
    return () => {
        portals.disconnect();
        states.disconnect();
    };
}

/**
 * True while a modal dialog is open, and for TOAST_RELEASE_DELAY_MS after the last one closed.
 * Server and hydration render say "no dialog", like the static HTML.
 */
export function useHeldByModalDialog(): boolean {
    const modalOpen = useSyncExternalStore(
        subscribeModalDialogs,
        () => isModalDialogOpen(document),
        () => false,
    );
    const [settling, setSettling] = useState(false);

    // A dialog opening starts the hold right in this render (React's "adjust state while rendering"),
    // so a toast is never painted over it for a frame.
    if (modalOpen && !settling) setSettling(true);

    useEffect(() => {
        if (modalOpen || !settling) return;
        const timer = window.setTimeout(() => setSettling(false), TOAST_RELEASE_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [modalOpen, settling]);

    return modalOpen || settling;
}

/** Set by a toast while it is shown, so the viewport's hotkey knows where to send focus. */
const TOAST_SELECTOR = "[data-gm-toast]";

/** Lets a toast say "F8" to screen readers in the player's language. */
const HotkeyHintContext = createContext<string | undefined>(undefined);

/**
 * The corner the toasts stack in, and the live region that announces them.
 *
 * It is rendered even when empty: a screen reader only reliably announces content that is added to a
 * live region that already existed, not a region that arrives together with its content. That is also
 * why held toasts are left out of it rather than hidden: when the dialog closes they are added again,
 * and announced then, when the player can act on them.
 */
export function ToastViewport({
    children,
    hotkeyHint,
    className,
}: {
    children?: ReactNode;
    /** Read out with each toast, e.g. "Press F8 to jump to this notice." */
    hotkeyHint?: string;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const held = useHeldByModalDialog();

    // Capture phase on window, so the terminal (which handles its own keys) cannot swallow it.
    useEffect(() => {
        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key !== TOAST_HOTKEY || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
                return;
            }
            const toast = ref.current?.querySelector<HTMLElement>(TOAST_SELECTOR);
            if (!toast) return;
            event.preventDefault();
            event.stopPropagation();
            toast.focus();
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => window.removeEventListener("keydown", onKeyDown, true);
    }, []);

    return (
        <div
            ref={ref}
            role="status"
            aria-live="polite"
            className={cn(
                "pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-(--z-toast) flex flex-col gap-4 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-[25rem]",
                className,
            )}>
            <HotkeyHintContext.Provider value={hotkeyHint}>{held ? null : children}</HotkeyHintContext.Provider>
        </div>
    );
}

interface ToastProps {
    tone: ToastTone;
    /** A single Lucide icon; it sits on a keycap in the tone's colour. */
    icon: ReactNode;
    title: ReactNode;
    /** One or two sentences under the title. */
    children?: ReactNode;
    /** At most one button, rendered under the text. */
    action?: ReactNode;
    closeLabel: string;
    onClose: () => void;
    /** Called each time the toast is actually put on screen (again after a dialog held it back). */
    onShown?: () => void;
    /** Closes by itself after this long. Leave unset for a notice that needs a decision. */
    autoCloseMs?: number;
    /**
     * The text's direction and language. The corner the toast sits in follows the page, but its
     * content follows the reader: in Persian the keycap leads from the right, the close button
     * moves to the left, and a sentence keeps its full stop at its end.
     */
    dir?: "ltr" | "rtl";
    lang?: string;
    className?: string;
}

export function Toast({
    tone,
    icon,
    title,
    children,
    action,
    closeLabel,
    onClose,
    onShown,
    autoCloseMs,
    dir,
    lang,
    className,
}: ToastProps) {
    const ref = useRef<HTMLDivElement>(null);
    // Where focus was before it entered the toast; closing hands it back, instead of dropping it on
    // <body> when the toast unmounts. `null` means it came from nowhere in particular.
    const returnFocusRef = useRef<HTMLElement | null>(null);
    const titleId = useId();
    const hotkeyHint = useContext(HotkeyHintContext);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pageVisible, setPageVisible] = useState(true);

    // Entrance: rises 14px into place. It only moves a toast that is already painted — never fades
    // it in from zero — so an animation that stalls (hidden tab, slow device) still leaves it
    // readable. With reduced motion it simply appears in place.
    useEffect(() => {
        const element = ref.current;
        if (!element || typeof element.animate !== "function") return;
        if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
        const animation = element.animate([{ transform: "translateY(14px)" }, { transform: "translateY(0)" }], {
            duration: 260,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        });
        return () => animation.cancel();
    }, []);

    useEffect(() => {
        onShown?.();
    }, [onShown]);

    useEffect(() => {
        const sync = () => setPageVisible(document.visibilityState === "visible");
        sync();
        document.addEventListener("visibilitychange", sync);
        return () => document.removeEventListener("visibilitychange", sync);
    }, []);

    const paused = hovered || focused || !pageVisible;
    useEffect(() => {
        if (!autoCloseMs || paused) return;
        const timer = window.setTimeout(onClose, autoCloseMs);
        return () => window.clearTimeout(timer);
    }, [autoCloseMs, paused, onClose]);

    const close = () => {
        const hadFocus = ref.current?.contains(document.activeElement) ?? false;
        const returnTo = returnFocusRef.current;
        onClose();
        if (hadFocus && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        close();
    };

    const styles = TONES[tone];

    return (
        <div
            ref={ref}
            role="group"
            dir={dir}
            lang={lang}
            aria-labelledby={titleId}
            // The F8 target. Focusable by script only, so Tab still goes straight to the buttons.
            tabIndex={-1}
            data-gm-toast=""
            onKeyDown={onKeyDown}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={event => {
                const from = event.relatedTarget;
                if (!event.currentTarget.contains(from)) {
                    returnFocusRef.current = from instanceof HTMLElement ? from : null;
                }
                setFocused(true);
            }}
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
            className={cn(
                "gm-panel focus-visible:outline-gm-cyan pointer-events-auto relative flex items-start gap-3.5 p-4 pe-14 focus-visible:outline-3 focus-visible:outline-offset-4 sm:gap-4 sm:p-5 sm:pe-14",
                styles.panel,
                className,
            )}>
            <span
                className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem] border-2 [&_svg]:h-5 [&_svg]:w-5",
                    styles.keycap,
                )}
                aria-hidden="true">
                {icon}
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
                <p id={titleId} className="text-gm-ink leading-snug font-semibold">
                    {title}
                </p>
                {children ? (
                    <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed text-pretty">{children}</p>
                ) : null}
                {action ? <div className="mt-4 flex flex-wrap items-center gap-2">{action}</div> : null}
                {hotkeyHint ? <span className="sr-only">{hotkeyHint}</span> : null}
            </div>

            {/* A 44px target around the same 36px square the dialogs use for closing. */}
            <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                title={closeLabel}
                className="group focus-visible:outline-gm-cyan absolute end-1.5 top-1.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[0.85rem] focus-visible:outline-3 focus-visible:-outline-offset-2">
                <span className="border-gm-line bg-gm-void text-gm-ink-soft group-hover:border-gm-coral group-hover:text-gm-coral inline-flex h-9 w-9 items-center justify-center rounded-[0.7rem] border-2 transition-colors duration-150">
                    <X className="h-4 w-4" aria-hidden="true" />
                </span>
            </button>
        </div>
    );
}
