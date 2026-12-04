import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MinigameGrid } from "~/components/minigames/MinigameGrid";
import { TerminalThemeSwitcher } from "~/components/TerminalThemeSwitcher";
import { TerminalThemeWrapper } from "~/components/TerminalThemeWrapper";
import { useTerminalTheme } from "~/contexts/TerminalThemeContext";
import { ProgressManager } from "~/models/ProgressManager";
import { translations } from "~/translations";

/**
 * The places outside the shop where a season shows up, rendered for real under a fixed clock: the
 * theme switcher (which limited themes it lists, and how a locked one reads), the arcade tiles (the
 * reward they promise), and the theme provider (a theme bought in the shop unlocks at once).
 */

let progressManager: ProgressManager;

vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ progressManager }),
}));

// The switcher's locked supporter theme opens the sponsor dialog; nothing here exercises that.
vi.mock("~/components/SponsorDialog", () => ({
    useSponsor: () => ({ openSponsor: () => undefined }),
}));

vi.mock("~/contexts/LanguageContext", () => ({
    useLanguage: () => ({
        language: "en",
        t: (key: string) => (translations.en as Record<string, string>)[key] ?? key,
    }),
}));

const CODE_FREEZE = new Date("2026-12-03T12:00:00Z");
const MIDSUMMER = new Date("2027-06-21T12:00:00Z");

/** A player at `at`, owning `owned`, with every hook's clock reading `at` too. */
function playerAt(at: Date, { owned = [] as string[], doubleXp = false } = {}) {
    vi.setSystemTime(at);
    localStorage.clear();
    progressManager = new ProgressManager(() => new Date(at));
    for (const item of owned) progressManager.purchaseItem(item);
    if (doubleXp) progressManager.activateDoubleXp();
}

/** Mounts the switcher inside the real provider chain and returns the open dialog. */
function openSwitcher() {
    render(
        <TerminalThemeWrapper>
            <TerminalThemeSwitcher isOpen onClose={() => undefined} />
        </TerminalThemeWrapper>,
    );
    // useSeasonalEvent and the wrapper read the clock and the save in effects, after first render.
    act(() => undefined);
    return within(screen.getByRole("dialog"));
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("the theme switcher's limited themes", () => {
    it("keeps a bought one all year, under the name the shop sold it as, and hides the unowned ones", () => {
        playerAt(MIDSUMMER, { owned: ["frost-terminal"] });
        const dialog = openSwitcher();

        const frost = dialog.getByRole("button", { name: /Frost Terminal/ });
        expect(frost).not.toHaveAttribute("aria-disabled");
        expect(dialog.queryByRole("button", { name: /Confetti/ })).toBeNull();
        expect(dialog.queryByRole("button", { name: /Lantern/ })).toBeNull();
    });

    it("lists the running event's theme while it is on sale, locked, with a readable deadline", () => {
        playerAt(CODE_FREEZE);
        const dialog = openSwitcher();

        const frost = dialog.getByRole("button", { name: /Frost Terminal/ });
        // Focusable and announced, not a dead disabled button.
        expect(frost).toHaveAttribute("aria-disabled", "true");
        expect(frost).not.toBeDisabled();
        expect(frost).toHaveAccessibleDescription("Limited: in the shop until December 31");

        // The hint is never inside anything dimmed: at 55% it fell below AA.
        const hint = within(frost).getByText("Limited: in the shop until December 31");
        for (let el: HTMLElement | null = hint; el && el !== frost; el = el.parentElement) {
            expect(el.className).not.toMatch(/opacity-/);
        }
        expect(frost.className).not.toMatch(/opacity-/);

        // Still only this event's theme: the other two are not on sale in December.
        expect(dialog.queryByRole("button", { name: /Confetti/ })).toBeNull();
    });

    it("ignores a click on a locked theme", () => {
        playerAt(CODE_FREEZE);
        const dialog = openSwitcher();

        fireEvent.click(dialog.getByRole("button", { name: /Frost Terminal/ }));

        expect(localStorage.getItem("terminal-theme")).toBe("default");
    });
});

describe("the theme provider follows purchases", () => {
    function Probe() {
        const { isThemeUnlocked } = useTerminalTheme();
        return <p>{isThemeUnlocked("frost-terminal") ? "frost unlocked" : "frost locked"}</p>;
    }

    it("unlocks a theme the moment it is bought, without a remount", () => {
        playerAt(CODE_FREEZE);
        render(
            <TerminalThemeWrapper>
                <Probe />
            </TerminalThemeWrapper>,
        );
        act(() => undefined);
        expect(screen.getByText("frost locked")).toBeInTheDocument();

        // The shop's purchase path; saving fires ProgressManager.CHANGE_EVENT.
        act(() => {
            progressManager.purchaseItem("frost-terminal");
        });

        expect(screen.getByText("frost unlocked")).toBeInTheDocument();
    });
});

describe("the arcade tiles promise what a game will pay", () => {
    function renderGrid() {
        render(<MinigameGrid completedMinigames={[]} onPlay={() => undefined} />);
        act(() => undefined);
        return within(screen.getByRole("button", { name: /Branch Master/ }));
    }

    it("shows the doubled amount and a 2× mark during an event", () => {
        playerAt(CODE_FREEZE);
        const tile = renderGrid();

        expect(tile.getByText("+20")).toBeInTheDocument();
        expect(tile.getByText("2×")).toBeInTheDocument();
        expect(tile.getByText("doubled from 10")).toBeInTheDocument();
    });

    it("shows the base amount and no mark outside one", () => {
        playerAt(MIDSUMMER);
        const tile = renderGrid();

        expect(tile.getByText("+10")).toBeInTheDocument();
        expect(tile.queryByText("2×")).toBeNull();
    });

    it("never promises 4× when Double XP and an event run at once", () => {
        playerAt(CODE_FREEZE, { doubleXp: true });
        const tile = renderGrid();

        expect(tile.getByText("+20")).toBeInTheDocument();
    });
});

describe("a game whose reward is already claimed", () => {
    it("says so instead of promising a doubled payout a replay will not make", () => {
        playerAt(CODE_FREEZE);
        render(<MinigameGrid completedMinigames={["branch-master"]} onPlay={() => undefined} />);
        act(() => undefined);

        const claimed = within(screen.getByRole("button", { name: /Branch Master/ }));
        expect(claimed.getByText("Reward claimed")).toBeInTheDocument();
        expect(claimed.queryByText("+20")).toBeNull();
        expect(claimed.queryByText("2×")).toBeNull();
        expect(claimed.getByText("Play Again")).toBeInTheDocument();

        // An unplayed game still advertises what it pays.
        const open = within(screen.getByRole("button", { name: /Commit Champion/ }));
        expect(open.getByText("2×")).toBeInTheDocument();
    });
});

describe("the arcade grid's last row", () => {
    it("is always full: five games are 2 + 2 + 1 with two columns and 3 + 2 with three", async () => {
        const { minigameTileSpan } = await import("~/components/minigames/MinigameGrid");
        const page = [0, 1, 2, 3, 4].map(index => minigameTileSpan(index, 5, "page"));
        expect(page.slice(0, 3)).toEqual(["lg:col-span-2", "lg:col-span-2", "lg:col-span-2"]);
        expect(page[3]).toBe("lg:col-span-3");
        expect(page[4]).toBe("md:col-span-2 lg:col-span-3");

        // Whatever the count, every row of six tracks (lg) and two columns (md) adds up exactly.
        for (let total = 1; total <= 9; total++) {
            const spans = Array.from({ length: total }, (_, index) => minigameTileSpan(index, total, "page"));
            const lg = spans.map(span => Number(/lg:col-span-(\d)/.exec(span)![1]));
            expect(lg.reduce((sum, width) => sum + width, 0) % 6).toBe(0);
            const md = spans.map(span => (span.includes("md:col-span-2") ? 2 : 1));
            expect(md.reduce((sum, width) => sum + width, 0) % 2).toBe(0);
        }

        const dialog = [0, 1, 2, 3, 4].map(index => minigameTileSpan(index, 5, "dialog"));
        expect(dialog).toEqual(["", "", "", "", "sm:col-span-2"]);
    });
});
