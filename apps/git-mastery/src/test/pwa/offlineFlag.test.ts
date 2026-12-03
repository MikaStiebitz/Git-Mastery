import { afterEach, describe, expect, it, vi } from "vitest";
import { OFFLINE_ATTRIBUTE, OFFLINE_FLAG_SCRIPT } from "~/lib/pwa/offlineFlag";

describe("the inline offline flag", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.documentElement.removeAttribute(OFFLINE_ATTRIBUTE);
    });

    function run(online: boolean) {
        const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
        // The script runs as inline HTML in the page; here it runs as the same source text.
        new Function(OFFLINE_FLAG_SCRIPT)();
        return onLine;
    }

    it("marks <html> right away when the page starts offline", () => {
        run(false);
        expect(document.documentElement.hasAttribute(OFFLINE_ATTRIBUTE)).toBe(true);
    });

    it("leaves <html> unmarked online, and follows the connection afterwards", () => {
        const onLine = run(true);
        expect(document.documentElement.hasAttribute(OFFLINE_ATTRIBUTE)).toBe(false);

        onLine.mockReturnValue(false);
        window.dispatchEvent(new Event("offline"));
        expect(document.documentElement.hasAttribute(OFFLINE_ATTRIBUTE)).toBe(true);

        onLine.mockReturnValue(true);
        window.dispatchEvent(new Event("online"));
        expect(document.documentElement.hasAttribute(OFFLINE_ATTRIBUTE)).toBe(false);
    });

    it("is one self-contained statement that leaks no globals", () => {
        expect(OFFLINE_FLAG_SCRIPT.startsWith("(function(){")).toBe(true);
        expect(OFFLINE_FLAG_SCRIPT.endsWith("})();")).toBe(true);
        expect(OFFLINE_FLAG_SCRIPT).not.toMatch(/<\/script/i);
    });
});
