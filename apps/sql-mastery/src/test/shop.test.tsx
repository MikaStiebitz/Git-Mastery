import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ShopEffects } from "~/components/shop/ShopEffects";
import { ShopPage } from "~/components/shop/ShopPage";
import { ShortcutsHint } from "~/components/console/ShortcutsHint";
import { ALL_LEVELS } from "~/content";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { PROGRESS_KEY, completeLevel, type Progress } from "~/lib/progress";
import { getRankStatus, RANKS } from "~/lib/ranks";
import {
    applyShop,
    coinBalance,
    coinsEarned,
    EMPTY_SHOP,
    maxEarnableCoins,
    parseShop,
    purchase,
    SHOP_BOOT_SCRIPT,
    SHOP_ITEMS,
    SHOP_KEY,
    totalShopPrice,
} from "~/lib/shop";
import { de } from "~/translations/de";
import { en } from "~/translations/en";

vi.mock("next/navigation", () => ({ usePathname: () => "/shop/", useSearchParams: () => new URLSearchParams() }));

const ids = ALL_LEVELS.map(entry => entry.level.id);
const progressOf = (stars: Record<string, 1 | 2 | 3>): Progress => ({
    version: 1,
    levels: Object.fromEntries(
        Object.entries(stars).map(([id, s]) => [id, { stars: s, at: "2026-12-04T00:00:00.000Z" }]),
    ),
});

beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-sql-theme");
    document.documentElement.removeAttribute("data-sql-zebra");
    document.documentElement.removeAttribute("data-sql-wide");
});
afterEach(cleanup);

describe("coins", () => {
    it("pays 10 per level and 5 more for three stars", () => {
        expect(coinsEarned(progressOf({ [ids[0]!]: 1 }))).toBe(10);
        expect(coinsEarned(progressOf({ [ids[0]!]: 2, [ids[1]!]: 3 }))).toBe(10 + 15);
    });

    it("ignores levels that no longer exist and never goes below zero", () => {
        const progress = progressOf({ "removed-level": 3 });
        expect(coinsEarned(progress)).toBe(0);
        expect(coinBalance(progress, { ...EMPTY_SHOP, owned: ["copper"] })).toBe(0);
    });

    it("keeps the most anyone can earn below the price of everything, so there is always something to save for", () => {
        expect(maxEarnableCoins()).toBe(ALL_LEVELS.length * 15);
        expect(totalShopPrice()).toBeGreaterThan(maxEarnableCoins());
    });

    it("keeps the top rank within reach of every level cleared", () => {
        expect(RANKS[RANKS.length - 1]!.minXp).toBeLessThanOrEqual(ALL_LEVELS.length * 10);
        expect(getRankStatus(0).rank.id).toBe("novice");
        expect(getRankStatus(10_000)).toMatchObject({ next: null, progress: 1 });
        expect(getRankStatus(45)).toMatchObject({ index: 1, xpToNext: 35 });
    });
});

describe("buying", () => {
    it("refuses what is unknown, owned or too expensive, and charges nothing then", () => {
        expect(purchase(EMPTY_SHOP, 999, "nope")).toEqual({ ok: false, reason: "unknown" });
        expect(purchase(EMPTY_SHOP, 10, "copper")).toEqual({ ok: false, reason: "poor" });
        const owned = purchase(EMPTY_SHOP, 999, "zebra");
        expect(owned.ok && purchase(owned.state, 999, "zebra")).toEqual({ ok: false, reason: "owned" });
    });

    it("puts a bought theme and a bought extra on straight away", () => {
        const theme = purchase(EMPTY_SHOP, 999, "dusk");
        expect(theme.ok && theme.state).toMatchObject({ owned: ["dusk"], theme: "dusk" });
        const zebra = purchase(EMPTY_SHOP, 999, "zebra");
        expect(zebra.ok && zebra.state).toMatchObject({ zebra: true, theme: null });
    });

    it("only ever ships items with a price and a real kind", () => {
        for (const item of SHOP_ITEMS) {
            expect(item.price).toBeGreaterThan(0);
            expect(en[`shop.item.${item.id}.name` as keyof typeof en]).toBeTruthy();
            expect(de[`shop.item.${item.id}.text` as keyof typeof de]).toBeTruthy();
        }
    });
});

describe("what is stored", () => {
    it("drops anything it does not know and anything switched on without being owned", () => {
        const state = parseShop(
            JSON.stringify({
                version: 1,
                owned: ["zebra", "bogus", "zebra"],
                theme: "copper",
                zebra: true,
                wide: true,
            }),
        );
        expect(state).toEqual({ version: 1, owned: ["zebra"], theme: null, zebra: true, wide: false });
        expect(parseShop("not json")).toEqual(EMPTY_SHOP);
        expect(parseShop(JSON.stringify({ version: 2, owned: ["zebra"] }))).toEqual(EMPTY_SHOP);
    });

    it("puts the attributes on <html> and takes them off again", () => {
        applyShop({ version: 1, owned: ["phosphor", "zebra"], theme: "phosphor", zebra: true, wide: false });
        const root = document.documentElement;
        expect(root).toHaveAttribute("data-sql-theme", "phosphor");
        expect(root).toHaveAttribute("data-sql-zebra");
        expect(root).not.toHaveAttribute("data-sql-wide");
        applyShop(EMPTY_SHOP);
        expect(root).not.toHaveAttribute("data-sql-theme");
        expect(root).not.toHaveAttribute("data-sql-zebra");
    });

    it("the inline boot script applies exactly what applyShop would", () => {
        const raw = JSON.stringify({
            version: 1,
            owned: ["dusk", "wide"],
            theme: "dusk",
            zebra: true, // not owned: must stay off
            wide: true,
        });
        localStorage.setItem(SHOP_KEY, raw);
        new Function(SHOP_BOOT_SCRIPT)();
        const root = document.documentElement;
        expect(root).toHaveAttribute("data-sql-theme", "dusk");
        expect(root).toHaveAttribute("data-sql-wide");
        expect(root).not.toHaveAttribute("data-sql-zebra");

        localStorage.setItem(SHOP_KEY, "{broken");
        expect(() => new Function(SHOP_BOOT_SCRIPT)()).not.toThrow();
    });
});

describe("the shop page", () => {
    const renderShop = () =>
        render(
            <LanguageProvider>
                <ShopEffects />
                <ShopPage />
            </LanguageProvider>,
        );

    it("starts empty: nothing can be bought without coins", () => {
        renderShop();
        expect(screen.getByTestId("shop-balance")).toHaveTextContent("0");
        const item = within(screen.getByTestId("shop-item-zebra"));
        expect(item.getByRole("button", { name: /40 coins missing|missing/ })).toBeDisabled();
    });

    it("buys with earned coins, switches the theme on and saves it", () => {
        // 5 levels at three stars: 75 coins
        for (const id of ids.slice(0, 5)) completeLevel(id, 3);
        renderShop();
        expect(screen.getByTestId("shop-balance")).toHaveTextContent("75");

        fireEvent.click(within(screen.getByTestId("shop-item-phosphor")).getByRole("button", { name: /Buy for 50/ }));
        expect(screen.getByTestId("shop-balance")).toHaveTextContent("25");
        expect(document.documentElement).toHaveAttribute("data-sql-theme", "phosphor");
        expect(JSON.parse(localStorage.getItem(SHOP_KEY)!)).toMatchObject({ owned: ["phosphor"], theme: "phosphor" });
        expect(screen.getByRole("status")).toHaveTextContent("Bought Phosphor. 25 coins left.");

        // The standard look is one click away, and the theme can be put back.
        const group = screen.getByRole("radiogroup", { name: "Colour scheme" });
        fireEvent.click(within(group).getByRole("radio", { name: /Tiefsee/ }));
        expect(document.documentElement).not.toHaveAttribute("data-sql-theme");
        fireEvent.click(within(group).getByRole("radio", { name: /Phosphor/ }));
        expect(document.documentElement).toHaveAttribute("data-sql-theme", "phosphor");
    });

    it("toggles a bought extra", () => {
        for (const id of ids.slice(0, 3)) completeLevel(id, 3);
        renderShop();
        fireEvent.click(within(screen.getByTestId("shop-item-zebra")).getByRole("button", { name: /Buy for 40/ }));
        expect(document.documentElement).toHaveAttribute("data-sql-zebra");
        fireEvent.click(screen.getByRole("switch", { name: "Striped results" }));
        expect(document.documentElement).not.toHaveAttribute("data-sql-zebra");
    });

    it("shows the rank for the XP earned", () => {
        for (const id of ids.slice(0, 4)) completeLevel(id, 1);
        renderShop();
        expect(screen.getByText("Selector")).toBeInTheDocument();
        expect(localStorage.getItem(PROGRESS_KEY)).toBeTruthy();
    });
});

describe("the shortcut hint", () => {
    it("keeps the keys behind a button and closes on Escape, returning focus", () => {
        render(
            <LanguageProvider>
                <ShortcutsHint mod="Ctrl" />
            </LanguageProvider>,
        );
        const button = screen.getByRole("button", { name: "Shortcuts" });
        expect(button).toHaveAttribute("aria-expanded", "false");
        expect(screen.queryByText("Take a suggestion")).toBeNull();
        fireEvent.click(button);
        expect(screen.getByText("Take a suggestion")).toBeVisible();
        expect(screen.getByText("Ctrl+↵")).toBeVisible();
        act(() => {
            fireEvent.keyDown(document, { key: "Escape" });
        });
        expect(screen.queryByText("Take a suggestion")).toBeNull();
        expect(button).toHaveFocus();
    });
});

describe("the analytics token", () => {
    it("accepts a 32-character token and ignores anything else", async () => {
        const { parseAnalyticsToken } = await import("~/env");
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const token = "0123456789abcdef0123456789abcdef";
        expect(parseAnalyticsToken(` ${token} `)).toBe(token);
        expect(parseAnalyticsToken(undefined)).toBe("");
        expect(parseAnalyticsToken("")).toBe("");
        expect(warn).not.toHaveBeenCalled();
        expect(parseAnalyticsToken("my-token")).toBe("");
        expect(warn).toHaveBeenCalledOnce();
        warn.mockRestore();
    });
});
