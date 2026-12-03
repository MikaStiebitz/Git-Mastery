import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";

import { ConfirmDialog } from "~/components/classroom/teacher/ConfirmDialog";
import type { ApiFailure } from "~/lib/accountApi";
import { en, renderInLanguage } from "./fixtures";

type Outcome = void | Pick<ApiFailure, "code">;

/**
 * The dialog as the classroom uses it: opened from state by a plain button, not by a Radix trigger,
 * so nothing but the dialog itself knows where focus should go back to.
 */
function Harness({ onConfirm }: { onConfirm: () => Promise<Outcome> }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                New join code
            </button>
            <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                title="Make a new join code?"
                description={<p>The old code stops working.</p>}
                confirmLabel="Make a new code"
                onConfirm={onConfirm}
            />
        </>
    );
}

/** A confirm action that answers when the test says so. */
function deferred() {
    let answer!: (outcome: Outcome) => void;
    const onConfirm = vi.fn(
        () =>
            new Promise<Outcome>(resolve => {
                answer = resolve;
            }),
    );
    return { onConfirm, answer: (outcome: Outcome) => act(async () => answer(outcome)) };
}

/** Focus the opener first, as a click or a key press on it would, then open the dialog. */
async function openFrom(onConfirm: () => Promise<Outcome>) {
    renderInLanguage(<Harness onConfirm={onConfirm} />);
    const opener = screen.getByRole("button", { name: "New join code" });
    act(() => opener.focus());
    fireEvent.click(opener);
    const dialog = await screen.findByRole("dialog", { name: "Make a new join code?" });
    // Radix moves focus into the dialog as it opens.
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    return { opener, dialogElement: dialog, dialog: within(dialog) };
}

afterEach(() => {
    cleanup();
    sessionStorage.clear();
});

describe("the confirm dialog", () => {
    it("puts focus back on the button that opened it when closed with Escape", async () => {
        const { opener } = await openFrom(vi.fn());

        fireEvent.keyDown(document.activeElement!, { key: "Escape" });

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(opener).toHaveFocus());
    });

    it("puts focus back on the button that opened it when cancelled", async () => {
        const onConfirm = vi.fn();
        const { opener, dialog } = await openFrom(onConfirm);

        fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.cancel") }));

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(opener).toHaveFocus());
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it("shows a failure next to the confirm button and puts focus back on it", async () => {
        const { onConfirm, answer } = deferred();
        const { dialog, dialogElement } = await openFrom(onConfirm);
        const confirm = dialog.getByRole("button", { name: "Make a new code" });

        act(() => confirm.focus());
        fireEvent.click(confirm);
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(confirm).toBeDisabled();
        // A browser drops focus to the page once the focused button is disabled. jsdom keeps it on
        // the button and will not blur a disabled element, so pass it through the dialog by hand.
        act(() => {
            dialogElement.focus();
            dialogElement.blur();
        });
        expect(document.body).toHaveFocus();

        await answer({ code: "network_error" });

        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.error.network_error"));
        expect(confirm).toBeEnabled();
        expect(confirm).toHaveFocus();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("closes once the action works, and puts focus back on the button that opened it", async () => {
        const { onConfirm, answer } = deferred();
        const { opener, dialog } = await openFrom(onConfirm);

        fireEvent.click(dialog.getByRole("button", { name: "Make a new code" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();

        await answer(undefined);

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(opener).toHaveFocus());
    });
});
