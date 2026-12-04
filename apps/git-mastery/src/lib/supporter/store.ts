import { useSyncExternalStore } from "react";
import { cleanName, supporterCodesConfigured, verifySupporterCode, type CodeCheck } from "./code";

/**
 * Whether this browser belongs to a supporter, remembered on the device.
 *
 * The record is written only after a code has verified, and it is read back without checking again
 * (the perks are cosmetic, and a player who edits their own localStorage is only dressing their own
 * terminal). It lives apart from the game's progress on purpose: progress is synced to accounts and
 * checked by the Worker, and this has no business in either.
 */

export const SUPPORTER_KEY = "gitmastery-supporter";
const CHANGE_EVENT = "gitmastery-supporter-change";

export interface SupporterRecord {
    /** The name on the code, when it had one. */
    name?: string;
    /** ISO time the code was redeemed on this device. */
    since: string;
}

function parse(raw: string | null): SupporterRecord | null {
    if (!raw) return null;
    try {
        const value: unknown = JSON.parse(raw);
        if (typeof value !== "object" || value === null) return null;
        const record = value as Record<string, unknown>;
        if (typeof record.since !== "string") return null;
        const name = cleanName(record.name);
        return name === undefined ? { since: record.since } : { name, since: record.since };
    } catch {
        return null;
    }
}

let cachedRaw: string | null | undefined;
let cachedRecord: SupporterRecord | null = null;

/** The stored supporter, or null. The same object is returned until the stored text changes. */
export function readSupporter(): SupporterRecord | null {
    if (typeof window === "undefined") return null;
    let raw: string | null = null;
    try {
        raw = window.localStorage.getItem(SUPPORTER_KEY);
    } catch {
        return cachedRecord;
    }
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedRecord = parse(raw);
    }
    return cachedRecord;
}

function subscribe(listener: () => void): () => void {
    window.addEventListener(CHANGE_EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
        window.removeEventListener(CHANGE_EVENT, listener);
        window.removeEventListener("storage", listener);
    };
}

/** The supporter record for this render; null on the server and for everyone who has not redeemed a code. */
export function useSupporter(): SupporterRecord | null {
    return useSyncExternalStore(subscribe, readSupporter, () => null);
}

export type RedeemResult =
    | { ok: true; record: SupporterRecord }
    | { ok: false; reason: Extract<CodeCheck, { ok: false }>["reason"] | "storage" };

/** Checks a pasted code and, when it is genuine, remembers this device as a supporter's. */
export async function redeemSupporterCode(input: string): Promise<RedeemResult> {
    const check = await verifySupporterCode(input);
    if (!check.ok) return check;

    const record: SupporterRecord = { since: new Date().toISOString() };
    if (check.payload.n !== undefined) record.name = check.payload.n;
    try {
        window.localStorage.setItem(SUPPORTER_KEY, JSON.stringify(record));
    } catch {
        return { ok: false, reason: "storage" };
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return { ok: true, record };
}

/** Forgets the supporter on this device (the code itself stays valid and can be pasted again). */
export function forgetSupporter(): void {
    try {
        window.localStorage.removeItem(SUPPORTER_KEY);
    } catch {
        // Storage blocked: nothing was remembered in the first place.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export { supporterCodesConfigured };
