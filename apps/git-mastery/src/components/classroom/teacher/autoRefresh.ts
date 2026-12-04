/**
 * When the Progress tab re-reads the class on its own.
 *
 * Every load reads each member's rows for every class level from D1, whose free plan allows 5M
 * rows read a day. A class of 30 students and 20 levels costs about 2,000 rows per load, the
 * largest class the limits allow about 34,000 (see the Worker's README). So the tab refreshes
 * itself rarely, only while someone can see it, and gives up once nobody has touched the page for
 * a long while: a dashboard left open on a classroom projector overnight would otherwise spend a
 * large share of the day's quota on a room nobody is in. The refresh button always works.
 */

/** How old the last load may get before the tab refreshes itself. */
export const AUTO_REFRESH_MS = 3 * 60_000;

/** After this long without a click, a key, a scroll or a return to the tab, it stops. */
export const IDLE_STOP_MS = 90 * 60_000;

/**
 * How often the tab asks `shouldAutoRefresh`. Asking costs nothing (no request unless the answer
 * is yes), and asking often is what lets the refresh follow the age of the last load rather than
 * a timer started at some other moment: a manual refresh two seconds before the timer would
 * otherwise be followed by an automatic one right after it.
 */
export const AUTO_REFRESH_CHECK_MS = 15_000;

/**
 * The page events that count as someone being there. `click` as well as `pointerdown`: a screen
 * reader activates a button with a click that no pointer or key event comes before.
 */
export const INTERACTION_EVENTS = ["pointerdown", "pointermove", "click", "keydown", "wheel", "touchstart"] as const;

export interface AutoRefreshState {
    now: number;
    /**
     * When the last load started, automatic or by hand, whether or not it worked: a failing Worker
     * (a spent quota, say) is asked no more often than a working one.
     */
    lastLoadAt: number;
    /** When someone last touched the page or came back to the tab. */
    lastInteractionAt: number;
    /** `document.visibilityState === "visible"`. */
    visible: boolean;
}

/** Whether the tab should refresh itself right now. */
export function shouldAutoRefresh({ now, lastLoadAt, lastInteractionAt, visible }: AutoRefreshState): boolean {
    if (!visible) return false;
    if (now - lastInteractionAt >= IDLE_STOP_MS) return false;
    return now - lastLoadAt >= AUTO_REFRESH_MS;
}
