import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BranchMaster } from "~/components/minigames/BranchMaster";
import { CommitChampion } from "~/components/minigames/CommitChampion";
import { MergeMaster } from "~/components/minigames/MergeMaster";

/**
 * The score a game reports when it ends is what the arcade banks, shows on the result screen and
 * puts on the share card. It must be the score the game itself arrived at: every point including
 * the last answer's, and the time left at the end, not at the moment of the last answer.
 */

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

/** The game's own end screen, which is computed from its state after the last answer settled. */
function finalScoreOnScreen(): number {
    const label = screen.getByText(/Final Score:/);
    return Number(label.textContent?.replace(/\D+/g, ""));
}

function wait(ms: number) {
    act(() => {
        vi.advanceTimersByTime(ms);
    });
}

describe("minigame final scores", () => {
    it("Branch Master counts the last answer and the time left at the end", () => {
        const onComplete = vi.fn();
        render(<BranchMaster onComplete={onComplete} onClose={() => {}} />);
        fireEvent.click(screen.getByRole("button", { name: "Start Game" }));

        for (let round = 0; round < 8 && onComplete.mock.calls.length === 0; round++) {
            wait(400);
            fireEvent.click(screen.getAllByRole("button", { name: /^git / })[0]!);
            wait(1500);
        }

        expect(onComplete).toHaveBeenCalledOnce();
        expect(onComplete).toHaveBeenCalledWith(finalScoreOnScreen());
    });

    it("Commit Champion counts the last message, and each message once however often Enter is pressed", () => {
        const onComplete = vi.fn();
        render(<CommitChampion onComplete={onComplete} onClose={() => {}} />);
        fireEvent.click(screen.getByRole("button", { name: "Start Game" }));

        let rounds = 0;
        while (onComplete.mock.calls.length === 0 && rounds < 10) {
            rounds++;
            const field = screen.getByPlaceholderText("e.g., Fix user login validation bug");
            fireEvent.change(field, { target: { value: "Rewrite the onboarding guide for newcomers" } });
            for (let press = 0; press < 4; press++) {
                fireEvent.keyPress(field, { key: "Enter", code: "Enter", charCode: 13 });
            }
            wait(2000);
        }

        expect(onComplete).toHaveBeenCalledOnce();
        const final = finalScoreOnScreen();
        expect(onComplete).toHaveBeenCalledWith(final);
        // At most 15 points a message, plus at most 90 seconds of time bonus.
        expect(final).toBeLessThanOrEqual(rounds * 15 + 90);
    });

    it("Merge Master counts the last resolution and the time left at the end", () => {
        const onComplete = vi.fn();
        render(<MergeMaster onComplete={onComplete} onClose={() => {}} />);
        fireEvent.click(screen.getByRole("button", { name: "Start Game" }));

        let rounds = 0;
        while (onComplete.mock.calls.length === 0 && rounds < 10) {
            rounds++;
            const field = screen.getByPlaceholderText("Remove conflict markers and resolve the conflict...");
            fireEvent.change(field, { target: { value: "const greeting = 'Hello';" } });
            const submit = screen.getByRole("button", { name: "Submit Resolution" });
            fireEvent.click(submit);
            fireEvent.click(submit);
            wait(3000);
        }

        expect(onComplete).toHaveBeenCalledOnce();
        expect(onComplete).toHaveBeenCalledWith(finalScoreOnScreen());
    });
});
