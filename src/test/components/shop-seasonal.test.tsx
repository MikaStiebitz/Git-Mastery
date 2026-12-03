import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Shop } from "~/components/Shop";
import { ProgressManager } from "~/models/ProgressManager";
import { translations } from "~/translations";

/**
 * The shop's limited themes, rendered for real under a fixed clock.
 *
 * Each theme has three faces: on sale with its event's strip while the event runs, a locked teaser
 * that says when it comes back the rest of the year, and owned — listed, and never sold again —
 * once bought. These check each face at a date where it should show, and that nothing but the
 * running event's theme can be bought.
 */

let progressManager: ProgressManager;

vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ progressManager }),
}));

vi.mock("~/contexts/LanguageContext", () => ({
    useLanguage: () => ({
        language: "en",
        t: (key: string) => (translations.en as Record<string, string>)[key] ?? key,
    }),
}));

const CODE_FREEZE = new Date("2026-12-03T12:00:00Z");
const MIDSUMMER = new Date("2027-06-21T12:00:00Z");

/** Mounts the open shop at `at`, with `coins` to spend and `owned` already bought. */
function openShopAt(at: Date, { coins = 0, owned = [] as string[] } = {}) {
    vi.setSystemTime(at);
    localStorage.clear();
    progressManager = new ProgressManager(() => new Date(at));
    // A gift at face value: the coins to spend, not an earned reward the event would double.
    if (coins > 0) progressManager.grantCoins(coins);
    for (const item of owned) progressManager.purchaseItem(item);

    render(<Shop isOpen onClose={() => undefined} />);
    // useSeasonalEvent reads the clock in an effect, after the first render.
    act(() => undefined);
    return screen.getByRole("dialog");
}

/** The limited-theme block for the running event, found by its event name. */
const featured = (dialog: HTMLElement, eventName: string) => {
    const region = within(dialog).getByRole("region", { name: eventName });
    return within(region);
};

describe("the shop's limited themes", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    describe("while Code Freeze runs", () => {
        it("puts Frost Terminal up front, marked limited, with the time left and the end date", () => {
            const dialog = openShopAt(CODE_FREEZE);
            const frost = featured(dialog, "Code Freeze");

            expect(frost.getByRole("heading", { name: "Frost Terminal" })).toBeInTheDocument();
            expect(frost.getByText("Limited")).toBeInTheDocument();
            expect(frost.getByText("29 days left")).toBeInTheDocument();
            expect(frost.getByText("On sale until December 31")).toBeInTheDocument();
            expect(frost.getByText("season/code-freeze")).toBeInTheDocument();
        });

        it("sells it at its normal price and hands it over", () => {
            const dialog = openShopAt(CODE_FREEZE, { coins: 200 });

            fireEvent.click(featured(dialog, "Code Freeze").getByRole("button", { name: /buy/i }));

            expect(progressManager.getPurchasedItems()).toContain("frost-terminal");
            expect(progressManager.getCoins()).toBe(120);
        });

        // Opened from the event banner with Enter, a Buy button with focus would let a second Enter
        // spend 80 coins with no confirmation.
        it("opens with focus on its title, never on a Buy button", () => {
            const dialog = openShopAt(CODE_FREEZE, { coins: 200 });

            expect(document.activeElement).toBe(within(dialog).getByRole("heading", { name: "Git Shop" }));
            expect(document.activeElement?.tagName).not.toBe("BUTTON");
        });

        it("says what a purchase did and keeps focus where the Buy button was", () => {
            const dialog = openShopAt(CODE_FREEZE, { coins: 200 });
            const buy = featured(dialog, "Code Freeze").getByRole("button", { name: /buy/i });
            buy.focus();

            fireEvent.click(buy);

            expect(within(dialog).getByRole("status")).toHaveTextContent(
                "Frost Terminal is yours. Balance: 120 coins.",
            );
            const badge = featured(dialog, "Code Freeze").getByText("Purchased");
            expect(document.activeElement).toBe(badge.closest("[tabindex]"));
        });

        it("teases the other two limited themes with the day they come back, and sells neither", () => {
            const dialog = openShopAt(CODE_FREEZE, { coins: 500 });
            const shelf = within(within(dialog).getByRole("region", { name: "Seasonal themes" }));

            expect(shelf.getByRole("heading", { name: "Confetti Terminal" })).toBeInTheDocument();
            expect(shelf.getByText("Back on April 7")).toBeInTheDocument();
            expect(shelf.getByRole("heading", { name: "Lantern Terminal" })).toBeInTheDocument();
            expect(shelf.getByText("Back on October 1")).toBeInTheDocument();
            expect(shelf.queryByRole("button", { name: /buy/i })).toBeNull();
        });

        it("prices the teasers ahead of time, so a player can save up", () => {
            const dialog = openShopAt(CODE_FREEZE);
            const shelf = within(within(dialog).getByRole("region", { name: "Seasonal themes" }));
            const confetti = shelf.getByRole("heading", { name: "Confetti Terminal" }).closest("li");

            expect(within(confetti as HTMLElement).getByText("80")).toBeInTheDocument();
        });

        it("shows Frost Terminal as owned, not for sale, once bought", () => {
            const dialog = openShopAt(CODE_FREEZE, { coins: 500, owned: ["frost-terminal"] });
            const frost = featured(dialog, "Code Freeze");

            expect(frost.getByText("Purchased")).toBeInTheDocument();
            expect(frost.queryByRole("button", { name: /buy/i })).toBeNull();
        });
    });

    describe("outside every event", () => {
        it("has no limited theme up front and nothing limited to buy", () => {
            const dialog = openShopAt(MIDSUMMER, { coins: 500 });

            expect(within(dialog).queryByText("Limited")).toBeNull();
            const shelf = within(within(dialog).getByRole("region", { name: "Seasonal themes" }));
            expect(shelf.getByText("Back on December 1")).toBeInTheDocument();
            expect(shelf.getByText("Back on October 1")).toBeInTheDocument();
            // Git's birthday has passed for 2027, so the teaser points at next April.
            expect(shelf.getByText("Back on April 7")).toBeInTheDocument();
            expect(shelf.queryByRole("button", { name: /buy/i })).toBeNull();
        });

        it("keeps a bought limited theme listed as owned, all year", () => {
            const dialog = openShopAt(MIDSUMMER, { owned: ["frost-terminal"] });
            const shelf = within(within(dialog).getByRole("region", { name: "Seasonal themes" }));

            const frostTile = shelf.getByRole("heading", { name: "Frost Terminal" }).closest("li");
            expect(frostTile).not.toBeNull();
            expect(within(frostTile as HTMLElement).getByText("Purchased")).toBeInTheDocument();
            expect(within(frostTile as HTMLElement).queryByText(/Back on/)).toBeNull();
        });

        it("still sells the year-round stock", () => {
            const dialog = openShopAt(MIDSUMMER, { coins: 500 });
            expect(within(dialog).getByRole("heading", { name: "Golden Terminal Theme" })).toBeInTheDocument();
            expect(within(dialog).getAllByRole("button", { name: /buy/i }).length).toBeGreaterThan(0);
        });
    });
});
