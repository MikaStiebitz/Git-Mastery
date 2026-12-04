"use client";

import { useSyncExternalStore } from "react";

import { useProgress, type Progress } from "~/lib/progress";
import {
    coinBalance,
    coinsEarned,
    EMPTY_SHOP,
    parseShop,
    purchase,
    SHOP_KEY,
    type PurchaseResult,
    type ShopState,
    type ThemeId,
} from "~/lib/shop";

/** The shop's state in localStorage, shared between components and tabs. Pure rules are in `lib/shop.ts`. */
const CHANGE_EVENT = "sql-mastery-shop-change";

// ── The store ────────────────────────────────────────────────────────────────

let cache: { raw: string | null; state: ShopState } | undefined;

export function readShop(): ShopState {
    let raw: string | null = null;
    try {
        raw = localStorage.getItem(SHOP_KEY);
    } catch {
        // Storage blocked: the shop lasts for this page only.
    }
    if (cache && cache.raw === raw) return cache.state;
    cache = { raw, state: parseShop(raw) };
    return cache.state;
}

export function subscribeShop(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === SHOP_KEY) onChange();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}

function save(next: ShopState) {
    try {
        localStorage.setItem(SHOP_KEY, JSON.stringify(next));
    } catch {
        cache = { raw: cache?.raw ?? null, state: next };
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Buys `id` with the coins the learner has now. Returns whether it went through. */
export function buyItem(id: string, progress: Progress): PurchaseResult {
    const state = readShop();
    const result = purchase(state, coinBalance(progress, state), id);
    if (result.ok) save(result.state);
    return result;
}

/** Puts a bought theme on, or the standard look back with null. */
export function setTheme(theme: ThemeId | null) {
    const state = readShop();
    if (theme !== null && !state.owned.includes(theme)) return;
    save({ ...state, theme });
}

export function setExtra(extra: "zebra" | "wide", on: boolean) {
    const state = readShop();
    if (!state.owned.includes(extra)) return;
    save({ ...state, [extra]: on });
}

export function useShop(): ShopState {
    return useSyncExternalStore(subscribeShop, readShop, () => EMPTY_SHOP);
}

/** What the navbar and the shop show: the balance from the progress and the shop together. */
export function useCoins(): { balance: number; earned: number; shop: ShopState; progress: Progress } {
    const progress = useProgress();
    const shop = useShop();
    return { balance: coinBalance(progress, shop), earned: coinsEarned(progress), shop, progress };
}
