/**
 * Which cases the player has solved, and with how many stars.
 *
 * Local only, like the rest of an anonymous player's progress. Deliberately not part of the coin
 * economy: for signed-in players coins are a sum over the account Worker's ledger, which knows
 * nothing about cases, so a coin paid here would vanish on the next sync. Stars are cosmetic and
 * cost nothing to forge, which is why they can live in localStorage.
 */

export const SIM_PROGRESS_KEY = "gitmastery-simulation";

/** Fired after every write so open pages (the overview) can update without a reload. */
export const SIM_PROGRESS_EVENT = "gitmastery:simulation";

export interface CaseResult {
    stars: number;
    solvedAt: string;
}

export type SimProgress = Record<string, CaseResult>;

function isCaseResult(value: unknown): value is CaseResult {
    if (!value || typeof value !== "object") return false;
    const { stars, solvedAt } = value as Record<string, unknown>;
    return (
        typeof stars === "number" && Number.isInteger(stars) && stars >= 1 && stars <= 3 && typeof solvedAt === "string"
    );
}

export function loadSimProgress(): SimProgress {
    if (typeof window === "undefined") return {};
    try {
        const raw = window.localStorage.getItem(SIM_PROGRESS_KEY);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
        // Keep only well-formed entries: a hand-edited or half-written save must not break the page.
        const progress: SimProgress = {};
        for (const [id, result] of Object.entries(parsed as Record<string, unknown>)) {
            if (isCaseResult(result)) progress[id] = { stars: result.stars, solvedAt: result.solvedAt };
        }
        return progress;
    } catch {
        return {};
    }
}

/**
 * Record a solved case. Keeps the best star count; returns what was stored before, so the page can
 * say "new best".
 */
export function recordSimResult(caseId: string, stars: number): { previous: number; best: number } {
    const progress = loadSimProgress();
    const previous = progress[caseId]?.stars ?? 0;
    const clamped = Math.max(1, Math.min(3, Math.floor(stars)));
    const best = Math.max(previous, clamped);
    if (best > previous) {
        progress[caseId] = { stars: best, solvedAt: new Date().toISOString() };
        try {
            window.localStorage.setItem(SIM_PROGRESS_KEY, JSON.stringify(progress));
            window.dispatchEvent(new Event(SIM_PROGRESS_EVENT));
        } catch {
            // Storage full or blocked (private mode): the result lasts for this visit only.
        }
    }
    return { previous, best };
}
