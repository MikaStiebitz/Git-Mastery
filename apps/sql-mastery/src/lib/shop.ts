import { ALL_LEVELS } from "~/content";
import type { Progress } from "~/lib/progress";

/**
 * The shop: what SQL Mastery's coins buy. Everything is cosmetic or a convenience, never a lock on
 * learning, so a forged localStorage buys nothing that matters.
 *
 * Coins are derived, not stored: every completed level pays `COINS_PER_LEVEL`, a three-star result
 * adds `COINS_THREE_STAR_BONUS`, and the price of everything owned is subtracted. The earning side is
 * the level progress that already syncs with the account, so a second device or a fresh sign-in
 * shows the same earnings with no new Worker route. What was *bought* lives in this device's
 * localStorage (`sql-mastery-shop`) for now; a purchase does not follow the account yet.
 */

export const SHOP_KEY = "sql-mastery-shop";

export const COINS_PER_LEVEL = 10;
export const COINS_THREE_STAR_BONUS = 5;

export type ThemeId = "phosphor" | "dusk" | "copper";
export type ShopItemId = ThemeId | "zebra" | "wide" | "legend";

export interface ShopItem {
    id: ShopItemId;
    price: number;
    kind: "theme" | "extra" | "badge";
    rarity: "common" | "rare" | "epic" | "legendary";
}

/**
 * The stock. Rule, as in Git Mastery: the most a learner can ever earn stays below the price of
 * everything, so the last item is always something to save for (`maxEarnableCoins`, pinned in
 * test/shop.test.ts). Adding levels raises the ceiling, and that test says when to raise a price.
 */
export const SHOP_ITEMS: readonly ShopItem[] = [
    { id: "zebra", price: 40, kind: "extra", rarity: "common" },
    { id: "phosphor", price: 50, kind: "theme", rarity: "rare" },
    { id: "wide", price: 60, kind: "extra", rarity: "common" },
    { id: "dusk", price: 75, kind: "theme", rarity: "rare" },
    { id: "copper", price: 100, kind: "theme", rarity: "epic" },
    { id: "legend", price: 300, kind: "badge", rarity: "legendary" },
];

export function findItem(id: string): ShopItem | undefined {
    return SHOP_ITEMS.find(item => item.id === id);
}

export const THEME_IDS: readonly ThemeId[] = ["phosphor", "dusk", "copper"];

export function isThemeId(value: unknown): value is ThemeId {
    return typeof value === "string" && (THEME_IDS as readonly string[]).includes(value);
}

// ── Coins ────────────────────────────────────────────────────────────────────

/** What the learner has earned so far, from the stars on every completed level. */
export function coinsEarned(progress: Progress): number {
    let coins = 0;
    for (const entry of ALL_LEVELS) {
        const record = progress.levels[entry.level.id];
        if (record) coins += COINS_PER_LEVEL + (record.stars === 3 ? COINS_THREE_STAR_BONUS : 0);
    }
    return coins;
}

/** The most coins the current catalog can ever pay: every level with three stars. */
export function maxEarnableCoins(): number {
    return ALL_LEVELS.length * (COINS_PER_LEVEL + COINS_THREE_STAR_BONUS);
}

export function totalShopPrice(): number {
    return SHOP_ITEMS.reduce((sum, item) => sum + item.price, 0);
}

// ── What is owned and switched on ────────────────────────────────────────────

export interface ShopState {
    version: 1;
    owned: readonly ShopItemId[];
    /** The theme in use, or null for the standard "Tiefsee". Always an owned theme. */
    theme: ThemeId | null;
    zebra: boolean;
    wide: boolean;
}

export const EMPTY_SHOP: ShopState = { version: 1, owned: [], theme: null, zebra: false, wide: false };

export function parseShop(raw: string | null): ShopState {
    if (!raw) return EMPTY_SHOP;
    try {
        const parsed = JSON.parse(raw) as Partial<Record<keyof ShopState, unknown>>;
        if (parsed.version !== 1) return EMPTY_SHOP;
        const owned = Array.isArray(parsed.owned)
            ? ([...new Set(parsed.owned)].filter(id => typeof id === "string" && findItem(id)) as ShopItemId[])
            : [];
        const theme = isThemeId(parsed.theme) && owned.includes(parsed.theme) ? parsed.theme : null;
        return {
            version: 1,
            owned,
            theme,
            zebra: parsed.zebra === true && owned.includes("zebra"),
            wide: parsed.wide === true && owned.includes("wide"),
        };
    } catch {
        return EMPTY_SHOP;
    }
}

export function coinsSpent(state: ShopState): number {
    return state.owned.reduce((sum, id) => sum + (findItem(id)?.price ?? 0), 0);
}

/** Coins to spend now, never below zero (a reset of progress can leave more spent than earned). */
export function coinBalance(progress: Progress, state: ShopState): number {
    return Math.max(0, coinsEarned(progress) - coinsSpent(state));
}

export type PurchaseResult = { ok: true; state: ShopState } | { ok: false; reason: "owned" | "unknown" | "poor" };

/**
 * Buys an item. A theme is put on straight away and an extra switched on; both can be switched off
 * again on the shop page. Pure: the store below saves what this returns.
 */
export function purchase(state: ShopState, balance: number, id: string): PurchaseResult {
    const item = findItem(id);
    if (!item) return { ok: false, reason: "unknown" };
    if (state.owned.includes(item.id)) return { ok: false, reason: "owned" };
    if (balance < item.price) return { ok: false, reason: "poor" };
    const next: ShopState = { ...state, owned: [...state.owned, item.id] };
    if (item.kind === "theme") return { ok: true, state: { ...next, theme: item.id as ThemeId } };
    if (item.id === "zebra") return { ok: true, state: { ...next, zebra: true } };
    if (item.id === "wide") return { ok: true, state: { ...next, wide: true } };
    return { ok: true, state: next };
}

// ── On the page ──────────────────────────────────────────────────────────────

/** The attributes on <html> that the stylesheet (styles/themes.css) reads. */
export function applyShop(state: ShopState, root: HTMLElement = document.documentElement) {
    if (state.theme) root.setAttribute("data-sql-theme", state.theme);
    else root.removeAttribute("data-sql-theme");
    if (state.zebra) root.setAttribute("data-sql-zebra", "");
    else root.removeAttribute("data-sql-zebra");
    if (state.wide) root.setAttribute("data-sql-wide", "");
    else root.removeAttribute("data-sql-wide");
}

/**
 * Runs before first paint (an inline script in the layout), so a learner with a theme never sees
 * the standard colours flash. It repeats `parseShop`'s checks in miniature; test/shop.test.ts runs
 * both on the same inputs.
 */
export const SHOP_BOOT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(SHOP_KEY)})||"null");if(!s||s.version!==1||!Array.isArray(s.owned))return;var h=document.documentElement,o=s.owned,t=${JSON.stringify(THEME_IDS)};if(t.indexOf(s.theme)>-1&&o.indexOf(s.theme)>-1)h.setAttribute("data-sql-theme",s.theme);if(s.zebra===true&&o.indexOf("zebra")>-1)h.setAttribute("data-sql-zebra","");if(s.wide===true&&o.indexOf("wide")>-1)h.setAttribute("data-sql-wide","")}catch(e){}})();`;
