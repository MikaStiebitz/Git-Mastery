import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TOAST_RELEASE_DELAY_MS, Toast, ToastViewport, isModalDialogOpen } from "~/components/ui/toast";

/**
 * The toast primitive's manners: it stays out of the way of an open dialog, can be reached from a
 * terminal that keeps Tab for itself, and hands focus back when it closes.
 */

function Notice({ onClose = () => undefined, onShown }: { onClose?: () => void; onShown?: () => void }) {
    return (
        <Toast
            tone="lime"
            icon={<span />}
            title="Ready for offline"
            closeLabel="Close notification"
            onClose={onClose}
            onShown={onShown}>
            The whole game is on this device.
        </Toast>
    );
}

/** The markup the shared Radix Dialog renders for an open modal, portalled into <body>. */
function openDialog() {
    const portal = document.createElement("div");
    portal.innerHTML = '<div role="dialog" data-state="open"><button>Start Learning</button></div>';
    document.body.append(portal);
    const content = portal.firstElementChild as HTMLElement;
    return {
        close: () => content.setAttribute("data-state", "closed"),
        remove: () => portal.remove(),
    };
}

/** Lets the MutationObserver callbacks (microtasks) and the resulting React updates run. */
async function flush() {
    await act(async () => {
        await Promise.resolve();
    });
}

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.innerHTML = "";
});

describe("isModalDialogOpen", () => {
    it("sees an open dialog and ignores a closing one", () => {
        expect(isModalDialogOpen(document)).toBe(false);
        const dialog = openDialog();
        expect(isModalDialogOpen(document)).toBe(true);
        dialog.close();
        expect(isModalDialogOpen(document)).toBe(false);
    });
});

describe("ToastViewport", () => {
    it("keeps its toasts back while a dialog is open, and brings them once it has closed and settled", async () => {
        const dialog = openDialog();
        const onShown = vi.fn();
        render(
            <ToastViewport>
                <Notice onShown={onShown} />
            </ToastViewport>,
        );
        await flush();
        expect(screen.queryByText("Ready for offline")).toBeNull();
        // Not "seen" yet: a one-time notice must not be used up while it is held back.
        expect(onShown).not.toHaveBeenCalled();
        // The live region itself stays, so the toast is announced when it comes back.
        expect(screen.getByRole("status")).toBeInTheDocument();

        dialog.close();
        await flush();
        expect(screen.queryByText("Ready for offline")).toBeNull();

        await act(async () => {
            await vi.advanceTimersByTimeAsync(TOAST_RELEASE_DELAY_MS);
        });
        expect(screen.getByText("Ready for offline")).toBeInTheDocument();
        expect(onShown).toHaveBeenCalledOnce();
    });

    it("hides a toast that is already showing when a dialog opens over it", async () => {
        render(
            <ToastViewport>
                <Notice />
            </ToastViewport>,
        );
        await flush();
        expect(screen.getByText("Ready for offline")).toBeInTheDocument();

        const dialog = openDialog();
        await flush();
        expect(screen.queryByText("Ready for offline")).toBeNull();

        dialog.remove();
        await flush();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(TOAST_RELEASE_DELAY_MS);
        });
        expect(screen.getByText("Ready for offline")).toBeInTheDocument();
    });

    it("reads the F8 hint out with each toast", async () => {
        render(
            <ToastViewport hotkeyHint="Press F8 to jump to this notice.">
                <Notice />
            </ToastViewport>,
        );
        await flush();
        expect(screen.getByRole("status")).toHaveTextContent("Press F8 to jump to this notice.");
    });
});

describe("keyboard", () => {
    it("F8 moves focus into the toast even from a field that swallows its own keys", async () => {
        render(
            <>
                <input
                    aria-label="terminal"
                    onKeyDown={event => {
                        event.preventDefault();
                        event.stopPropagation();
                    }}
                />
                <ToastViewport>
                    <Notice />
                </ToastViewport>
            </>,
        );
        await flush();
        const terminal = screen.getByLabelText("terminal");
        terminal.focus();

        fireEvent.keyDown(terminal, { key: "F8" });
        expect(screen.getByRole("group", { name: "Ready for offline" })).toHaveFocus();
    });

    it("F8 with a modifier, or with no toast showing, leaves focus alone", async () => {
        render(
            <>
                <input aria-label="terminal" />
                <ToastViewport>
                    <Notice />
                </ToastViewport>
            </>,
        );
        await flush();
        const terminal = screen.getByLabelText("terminal");
        terminal.focus();
        fireEvent.keyDown(terminal, { key: "F8", ctrlKey: true });
        expect(terminal).toHaveFocus();

        cleanup();
        render(
            <>
                <input aria-label="terminal" />
                <ToastViewport />
            </>,
        );
        const lone = screen.getByLabelText("terminal");
        lone.focus();
        fireEvent.keyDown(lone, { key: "F8" });
        expect(lone).toHaveFocus();
    });

    it("closing with Escape hands focus back to where it came from", async () => {
        const onClose = vi.fn();
        render(
            <>
                <input aria-label="terminal" />
                <ToastViewport>
                    <Notice onClose={onClose} />
                </ToastViewport>
            </>,
        );
        await flush();
        const terminal = screen.getByLabelText("terminal");
        terminal.focus();
        fireEvent.keyDown(terminal, { key: "F8" });
        const toast = screen.getByRole("group", { name: "Ready for offline" });
        expect(toast).toHaveFocus();

        fireEvent.keyDown(toast, { key: "Escape" });
        expect(onClose).toHaveBeenCalledOnce();
        expect(terminal).toHaveFocus();
    });

    it("the close button hands focus back too", async () => {
        render(
            <>
                <button type="button">Continue</button>
                <ToastViewport>
                    <Notice />
                </ToastViewport>
            </>,
        );
        await flush();
        const continueButton = screen.getByRole("button", { name: "Continue" });
        continueButton.focus();
        const close = screen.getByRole("button", { name: "Close notification" });
        close.focus();
        fireEvent.click(close);
        expect(continueButton).toHaveFocus();
    });
});
