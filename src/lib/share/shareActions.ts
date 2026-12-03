/**
 * What the browser lets a page do with a share card, and doing it.
 *
 * Each capability is detected rather than assumed: the native share sheet with files exists on
 * phones and some desktops only, writing an image to the clipboard is missing in older Firefox,
 * and the async clipboard needs a secure context. The dialog only shows what will actually work.
 */

/** The OS share sheet can take this image (Android, iOS, Chrome on Windows and macOS). */
export function canShareFile(file: File): boolean {
    try {
        return typeof navigator !== "undefined" && typeof navigator.canShare === "function"
            ? navigator.canShare({ files: [file] })
            : false;
    } catch {
        return false;
    }
}

/** An image can be put on the clipboard. */
export function canCopyImage(): boolean {
    return (
        typeof window !== "undefined" &&
        typeof window.ClipboardItem === "function" &&
        typeof navigator !== "undefined" &&
        typeof navigator.clipboard?.write === "function" &&
        // Safari and Chrome both answer this; where it is missing, PNG is still the safe bet.
        (typeof ClipboardItem.supports !== "function" || ClipboardItem.supports("image/png"))
    );
}

export async function copyImage(blob: Blob | Promise<Blob>): Promise<boolean> {
    if (!canCopyImage()) return false;
    try {
        // Safari wants the item built inside the click and accepts a promise for the data, so the
        // item is created before anything is awaited.
        await navigator.clipboard.write([new ClipboardItem({ "image/png": Promise.resolve(blob) })]);
        return true;
    } catch {
        return false;
    }
}

/**
 * Copies text, falling back to the legacy copy command where the async clipboard is unavailable
 * (older embedded browsers, insecure contexts).
 *
 * The fallback fills the copy event's clipboard data instead of selecting a hidden textarea: the
 * share dialog traps focus, and a trap pulls focus back off a textarea before it can be copied.
 */
export async function copyText(text: string): Promise<boolean> {
    try {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {
        // Fall through to the legacy path.
    }
    if (typeof document === "undefined") return false;
    let wrote = false;
    const onCopy = (event: ClipboardEvent) => {
        if (!event.clipboardData) return;
        event.clipboardData.setData("text/plain", text);
        event.preventDefault();
        wrote = true;
    };
    document.addEventListener("copy", onCopy, true);
    try {
        document.execCommand("copy");
    } catch {
        // Blocked outright; `wrote` stays false.
    } finally {
        document.removeEventListener("copy", onCopy, true);
    }
    // Only true when the text really reached the clipboard, not on execCommand's optimistic answer.
    return wrote;
}

export function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Revoking straight away can cancel the download in Safari; a tick later is enough.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type NativeShareResult = "shared" | "cancelled" | "failed";

export async function shareNatively(file: File, text: string, url: string): Promise<NativeShareResult> {
    try {
        // `url` is folded into the text: several share targets drop the url field when files are
        // attached, but none drop the text.
        await navigator.share({ files: [file], text: `${text.trim()}\n${url}` });
        return "shared";
    } catch (error) {
        return error instanceof DOMException && error.name === "AbortError" ? "cancelled" : "failed";
    }
}
