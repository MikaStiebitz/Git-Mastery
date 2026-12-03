/**
 * Focus handling for controls that remove themselves (the install card's "hide" button).
 *
 * When the focused element is unmounted, browsers drop focus on <body>: a keyboard user's next Tab
 * starts over at the top of the page, and a screen reader loses its place. Moving focus first, to the
 * control just before the one that disappears, keeps them where they were, as Shift+Tab would.
 */

const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Focuses the last focusable element that comes before `element` in document order and is actually
 * rendered. Returns whether focus moved.
 */
export function focusBefore(element: Element): boolean {
    const document = element.ownerDocument;
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE));

    for (let index = candidates.length - 1; index >= 0; index--) {
        const candidate = candidates[index];
        if (!candidate || element.contains(candidate)) continue;
        if (!(element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
        // `display: none` (a control that only exists at another breakpoint) has no boxes.
        if (candidate.getClientRects().length === 0) continue;
        if (candidate.closest("[inert], [aria-hidden='true']")) continue;

        candidate.focus({ preventScroll: true });
        if (document.activeElement === candidate) return true;
    }
    return false;
}
