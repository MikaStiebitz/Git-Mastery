import "@testing-library/jest-dom/vitest";

/*
 * CodeMirror measures text with Range rectangles, which jsdom does not lay out. Empty rectangles
 * are enough for the editor to run: the tests check what it does, Playwright checks how it looks.
 */
if (typeof Range !== "undefined") {
    const empty = () => ({ x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON: () => ({}) });
    Range.prototype.getBoundingClientRect ??= () => empty() as DOMRect;
    Range.prototype.getClientRects ??= () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
}
