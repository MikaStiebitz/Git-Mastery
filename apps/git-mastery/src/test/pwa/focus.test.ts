import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { focusBefore } from "~/lib/pwa/focus";

describe("focusBefore", () => {
    beforeEach(() => {
        // jsdom does no layout, so every element reports no boxes; here an element counts as rendered
        // unless it carries data-unrendered (standing in for display: none).
        vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(function (this: HTMLElement) {
            const boxes = this.closest("[data-unrendered]") ? [] : [new DOMRect(0, 0, 10, 10)];
            return Object.assign(boxes, { item: (index: number) => boxes[index] ?? null }) as unknown as DOMRectList;
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = "";
    });

    it("moves focus to the closest control before the element, as Shift+Tab would", () => {
        document.body.innerHTML = `
            <button id="first">First</button>
            <section><a id="continue" href="/intro/">Continue</a></section>
            <div id="card"><button id="install">Install app</button><button id="hide">Hide</button></div>
            <button id="after">After</button>`;
        const card = document.getElementById("card") as HTMLElement;
        (document.getElementById("hide") as HTMLElement).focus();

        expect(focusBefore(card)).toBe(true);
        expect(document.activeElement?.id).toBe("continue");
    });

    it("skips controls that are disabled, hidden, unrendered or not in the tab order", () => {
        document.body.innerHTML = `
            <button id="usable">Usable</button>
            <button disabled>Disabled</button>
            <div aria-hidden="true"><button>Decorative</button></div>
            <div data-unrendered><button>Desktop only</button></div>
            <span tabindex="-1">Script only</span>
            <div id="card"><button>Hide</button></div>`;

        expect(focusBefore(document.getElementById("card") as HTMLElement)).toBe(true);
        expect(document.activeElement?.id).toBe("usable");
    });

    it("reports when there is nothing before the element", () => {
        document.body.innerHTML = `<div id="card"><button>Hide</button></div><button>After</button>`;
        expect(focusBefore(document.getElementById("card") as HTMLElement)).toBe(false);
    });
});
