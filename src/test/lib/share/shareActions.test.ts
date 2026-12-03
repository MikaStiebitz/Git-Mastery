import { afterEach, describe, expect, it, vi } from "vitest";
import { canCopyImage, canShareFile, copyImage, copyText, downloadBlob, shareNatively } from "~/lib/share/shareActions";

const png = () => new Blob(["png"], { type: "image/png" });
const file = () => new File(["png"], "card.png", { type: "image/png" });

class FakeClipboardItem {
    static supports = (type: string): boolean => type === "image/png";
    constructor(public items: Record<string, unknown>) {}
}

function stubClipboard(clipboard: Partial<Clipboard>) {
    Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, "clipboard");
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "canShare");
});

describe("canShareFile", () => {
    it("is false where there is no share sheet", () => {
        expect(canShareFile(file())).toBe(false);
    });

    it("asks the browser whether it takes this file", () => {
        const canShare = vi.fn(() => true);
        Object.defineProperty(navigator, "canShare", { value: canShare, configurable: true });
        expect(canShareFile(file())).toBe(true);
        expect(canShare).toHaveBeenCalledWith({ files: [expect.any(File)] });
    });

    it("is false when the browser throws", () => {
        Object.defineProperty(navigator, "canShare", {
            value: () => {
                throw new TypeError("nope");
            },
            configurable: true,
        });
        expect(canShareFile(file())).toBe(false);
    });
});

describe("copyImage", () => {
    it("is unavailable without ClipboardItem", async () => {
        stubClipboard({ write: vi.fn() });
        expect(canCopyImage()).toBe(false);
        expect(await copyImage(png())).toBe(false);
    });

    it("is unavailable where PNG is not supported", () => {
        vi.stubGlobal(
            "ClipboardItem",
            class extends FakeClipboardItem {
                static supports = () => false;
            },
        );
        stubClipboard({ write: vi.fn() });
        expect(canCopyImage()).toBe(false);
    });

    it("writes the PNG to the clipboard", async () => {
        vi.stubGlobal("ClipboardItem", FakeClipboardItem);
        const write = vi.fn().mockResolvedValue(undefined);
        stubClipboard({ write });
        expect(canCopyImage()).toBe(true);
        expect(await copyImage(png())).toBe(true);
        const [items] = write.mock.calls[0]!;
        expect(Object.keys((items[0] as FakeClipboardItem).items)).toEqual(["image/png"]);
    });

    it("reports a refused write", async () => {
        vi.stubGlobal("ClipboardItem", FakeClipboardItem);
        stubClipboard({ write: vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")) });
        expect(await copyImage(png())).toBe(false);
    });
});

describe("copyText", () => {
    it("uses the async clipboard", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        stubClipboard({ writeText });
        expect(await copyText("hello")).toBe(true);
        expect(writeText).toHaveBeenCalledWith("hello");
    });

    it("falls back to the copy command, filling the copy event itself", async () => {
        stubClipboard({ writeText: vi.fn().mockRejectedValue(new Error("blocked")) });
        const setData = vi.fn();
        const execCommand = vi.fn(() => {
            const event = new Event("copy", { cancelable: true });
            Object.defineProperty(event, "clipboardData", { value: { setData } });
            document.dispatchEvent(event);
            return true;
        });
        Object.defineProperty(document, "execCommand", { value: execCommand, configurable: true });
        const focused = document.activeElement;

        expect(await copyText("hello")).toBe(true);
        expect(execCommand).toHaveBeenCalledWith("copy");
        expect(setData).toHaveBeenCalledWith("text/plain", "hello");
        // Nothing is inserted or focused, so a dialog's focus trap has nothing to fight.
        expect(document.activeElement).toBe(focused);
        expect(document.querySelector("textarea")).toBeNull();
    });

    it("does not trust the copy command's own answer", async () => {
        Object.defineProperty(document, "execCommand", { value: vi.fn(() => true), configurable: true });
        expect(await copyText("hello")).toBe(false);
    });
});

describe("downloadBlob", () => {
    it("clicks a download link and frees the URL afterwards", () => {
        vi.useFakeTimers();
        const create = vi.fn(() => "blob:card");
        const revoke = vi.fn();
        Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
            this: HTMLAnchorElement,
        ) {
            expect(this.download).toBe("card.png");
            expect(this.getAttribute("href")).toBe("blob:card");
        });

        downloadBlob(png(), "card.png");
        expect(click).toHaveBeenCalledOnce();
        expect(document.querySelector("a[download]")).toBeNull();
        expect(revoke).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1000);
        expect(revoke).toHaveBeenCalledWith("blob:card");
    });
});

describe("shareNatively", () => {
    it("sends the file with caption and link as one text", async () => {
        const share = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "share", { value: share, configurable: true });
        expect(await shareNatively(file(), "  Caption ", "https://example.com")).toBe("shared");
        expect(share).toHaveBeenCalledWith({ files: [expect.any(File)], text: "Caption\nhttps://example.com" });
    });

    it("tells a cancelled sheet from a failure", async () => {
        Object.defineProperty(navigator, "share", {
            value: vi.fn().mockRejectedValue(new DOMException("cancel", "AbortError")),
            configurable: true,
        });
        expect(await shareNatively(file(), "x", "https://example.com")).toBe("cancelled");

        Object.defineProperty(navigator, "share", {
            value: vi.fn().mockRejectedValue(new DOMException("no", "NotAllowedError")),
            configurable: true,
        });
        expect(await shareNatively(file(), "x", "https://example.com")).toBe("failed");
    });
});
