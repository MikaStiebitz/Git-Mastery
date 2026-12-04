/**
 * Ranks: a title for the XP, as in Git Mastery. Derived, never stored: XP is a pure function of the
 * completed levels, so a rank costs no writes and cannot drift out of step with the number it
 * describes. The thresholds are spaced against the ceiling (every level at 10 XP, see
 * `XP_PER_LEVEL`); test/shop.test.ts keeps the top rank reachable.
 */

export interface Rank {
    /** Stable id, also the translation key suffix: `rank.<id>`. */
    id: "novice" | "selector" | "filter" | "sorter" | "joiner" | "analyst" | "master";
    /** First XP at which this rank applies. */
    minXp: number;
}

export const RANKS: readonly Rank[] = [
    { id: "novice", minXp: 0 },
    { id: "selector", minXp: 30 },
    { id: "filter", minXp: 80 },
    { id: "sorter", minXp: 150 },
    { id: "joiner", minXp: 230 },
    { id: "analyst", minXp: 310 },
    { id: "master", minXp: 380 },
];

export interface RankStatus {
    rank: Rank;
    index: number;
    next: Rank | null;
    xpToNext: number;
    /** 0..1 between this rank and the next; 1 at the top. */
    progress: number;
}

export function getRankStatus(xp: number): RankStatus {
    const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
    let index = 0;
    RANKS.forEach((rank, i) => {
        if (safe >= rank.minXp) index = i;
    });
    const rank = RANKS[index]!;
    const next = RANKS[index + 1] ?? null;
    return {
        rank,
        index,
        next,
        xpToNext: next ? next.minXp - safe : 0,
        progress: next ? Math.min(1, (safe - rank.minXp) / (next.minXp - rank.minXp)) : 1,
    };
}
