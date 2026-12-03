import { describe, expect, it } from "vitest";

import { STAGE_LEVELS } from "../src/catalog";
import {
    DEFAULT_DAYS,
    DEFAULT_MIN_STARTS,
    FUNNEL_DATASET,
    MAX_DAYS,
    attentionScore,
    buildFunnelReport,
    formatDuration,
    knownSubjects,
    parseReportArgs,
    renderMarkdown,
    stepsQuery,
    totalsQuery,
    type StepsRow,
    type TotalsRow,
} from "../src/funnelReport";

/**
 * The funnel report turns sample-weighted Analytics Engine rows into a ranked list of levels that
 * need attention. Everything here is arithmetic on plain rows, so the numbers the content team acts
 * on are pinned by tests rather than by trust in a SQL query nobody re-reads.
 */

const totals = (subject: string, kind: string, events: number | string, extra: Partial<TotalsRow> = {}): TotalsRow => ({
    subject,
    kind,
    events,
    seconds: 0,
    failed: 0,
    supersedes: 0,
    medianSeconds: 0,
    ...extra,
});

const steps = (
    subject: string,
    kind: string,
    step: number,
    supersededStep: number,
    events: number | string,
): StepsRow => ({ subject, kind, step, supersededStep, events });

describe("command line arguments", () => {
    it("defaults to 30 days, Markdown and 20 starts", () => {
        expect(parseReportArgs([])).toEqual({
            days: DEFAULT_DAYS,
            minStarts: DEFAULT_MIN_STARTS,
            json: false,
            help: false,
        });
        expect(DEFAULT_DAYS).toBe(30);
        expect(DEFAULT_MIN_STARTS).toBe(20);
    });

    it("reads --days, --min-starts and --json in either spelling", () => {
        expect(parseReportArgs(["--days", "14", "--json"])).toMatchObject({ days: 14, json: true });
        expect(parseReportArgs(["--days=7", "--min-starts=50"])).toMatchObject({ days: 7, minStarts: 50 });
        expect(parseReportArgs(["-h"])).toMatchObject({ help: true });
    });

    // Analytics Engine keeps three months; asking for more would silently report less.
    it("refuses a window it cannot answer, and anything that is not a whole number", () => {
        for (const argv of [
            ["--days", "0"],
            ["--days", String(MAX_DAYS + 1)],
            ["--days", "1.5"],
            ["--days"],
            ["--days", "7;DROP"],
        ]) {
            expect(parseReportArgs(argv), argv.join(" ")).toHaveProperty("error");
        }
        expect(parseReportArgs(["--min-starts", "-1"])).toHaveProperty("error");
        expect(parseReportArgs(["--verbose"])).toHaveProperty("error");
    });
});

describe("the queries", () => {
    it("ask the funnel dataset for the window, weighted by the sample interval", () => {
        const sql = totalsQuery(14);
        expect(sql).toContain(`FROM ${FUNNEL_DATASET}`);
        expect(sql).toContain("INTERVAL '14' DAY");
        expect(sql).toContain("SUM(_sample_interval) AS events");
        expect(sql).toContain("SUM(_sample_interval * double1) AS seconds");
        expect(sql).toContain("quantileExactWeighted(0.5)(double1, _sample_interval)");
        // Only rows written with the column layout this report understands.
        expect(sql).toContain("double9 = 1");
        expect(stepsQuery(14)).toContain("GROUP BY subject, kind, step, supersededStep");
    });

    it("cannot be handed anything but a whole number of days", () => {
        expect(() => totalsQuery(Number.NaN)).toThrow();
        expect(() => stepsQuery(2.5)).toThrow();
        expect(() => totalsQuery(MAX_DAYS + 1)).toThrow();
    });
});

describe("aggregating one level", () => {
    const report = buildFunnelReport(
        [
            // The SQL API quotes 64-bit integers, so sums arrive as strings.
            totals("rebase/3", "start", "100"),
            totals("rebase/3", "hint", "60"),
            totals("rebase/3", "reset", "25"),
            totals("rebase/3", "complete", "40", {
                seconds: "16000",
                failed: "120",
                supersedes: "10",
                medianSeconds: 300,
            }),
            // 70 abandons were sent, but 10 completions and 5 later abandons superseded earlier ones.
            totals("rebase/3", "abandon", "70", { supersedes: "5" }),
        ],
        [
            steps("rebase/3", "abandon", 1, -1, 50),
            steps("rebase/3", "abandon", 2, -1, 15),
            steps("rebase/3", "abandon", 2, 1, 5),
            steps("rebase/3", "complete", -1, 1, 10),
        ],
        { days: 30, minStarts: 20 },
    );
    const level = report.ranked[0]!;

    it("counts starts, clears, hints and resets", () => {
        expect(level).toMatchObject({ subject: "rebase/3", starts: 100, clears: 40, hintOpens: 60, resets: 25 });
    });

    // The point of `supersedes`: an abandon sent when a tab was hidden is taken back when the player
    // returned, so each attempt nets out to one outcome.
    it("subtracts superseded abandons", () => {
        expect(level.abandons).toBe(55);
        expect(level.abandonRate).toBeCloseTo(0.55);
        expect(level.clearRate).toBeCloseTo(0.4);
        expect(level.hintRate).toBeCloseTo(0.6);
    });

    it("reports clear time and failed commands per clear from completions only", () => {
        expect(level.avgClearSeconds).toBe(400);
        expect(level.medianClearSeconds).toBe(300);
        expect(level.failsPerClear).toBe(3);
    });

    it("finds where most abandons got stuck, after taking superseded ones out", () => {
        // Index 1: 50 sent, minus 5 superseded by later abandons and 10 by completions = 35.
        // Index 2: 15 + the 5 later abandons = 20. Together they are exactly the 55 net abandons.
        expect(level.stuckStep).toBe(1);
        expect(level.stuckShare).toBeCloseTo(35 / 55);
    });

    it("scores it with the documented weights", () => {
        expect(level.score).toBeCloseTo(0.6 * 0.55 + 0.25 * 0.6 + 0.15 * (3 / 5));
    });
});

describe("ranking", () => {
    const rows = (subject: string, starts: number, abandons: number, hints: number, clears = starts - abandons) => [
        totals(subject, "start", starts),
        totals(subject, "abandon", abandons),
        totals(subject, "hint", hints),
        totals(subject, "complete", clears),
    ];

    it("puts the level that loses the most players first", () => {
        const report = buildFunnelReport(
            [...rows("intro/1", 200, 10, 20), ...rows("merge/2", 50, 30, 40), ...rows("files/3", 80, 20, 10)],
            [],
            { days: 30, minStarts: 20 },
        );
        expect(report.ranked.map(level => level.subject)).toEqual(["merge/2", "files/3", "intro/1"]);
    });

    it("keeps levels with too few starts out of the ranking", () => {
        const report = buildFunnelReport([...rows("intro/1", 200, 10, 20), ...rows("merge/2", 19, 19, 19)], [], {
            days: 30,
            minStarts: 20,
        });
        expect(report.ranked.map(level => level.subject)).toEqual(["intro/1"]);
        expect(report.notEnoughData.map(level => level.subject)).toEqual(["merge/2"]);
        expect(report.notEnoughData[0]!.score).toBeNull();
    });

    it("lists every known level with no data at all, in catalog order", () => {
        const subjects = knownSubjects(STAGE_LEVELS);
        expect(subjects[0]).toBe("intro/1");
        expect(subjects).toContain("mastery/4");

        const report = buildFunnelReport(rows("files/1", 30, 3, 3), [], {
            days: 30,
            minStarts: 20,
            knownSubjects: subjects,
        });
        expect(report.ranked.map(level => level.subject)).toEqual(["files/1"]);
        expect(report.notEnoughData).toHaveLength(subjects.length - 1);
        expect(report.notEnoughData[0]).toMatchObject({ subject: "intro/1", starts: 0, clearRate: null });
    });

    it("never reports a rate above 100%, whatever the rows say", () => {
        const report = buildFunnelReport(
            [totals("intro/2", "start", 20), totals("intro/2", "hint", 30), totals("intro/2", "abandon", 40)],
            [],
            { days: 30, minStarts: 20 },
        );
        expect(report.ranked[0]).toMatchObject({ hintRate: 1, abandonRate: 1 });
    });

    it("ignores rows of kinds it does not know", () => {
        const report = buildFunnelReport([totals("intro/2", "start", 20), totals("intro/2", "bogus", 999)], [], {
            days: 30,
            minStarts: 20,
        });
        expect(report.ranked[0]).toMatchObject({ starts: 20, clears: 0, abandons: 0 });
    });
});

describe("the score", () => {
    it("weighs giving up most, then hints, then failed commands, capped at 5 per clear", () => {
        expect(attentionScore({ abandonRate: 1, hintRate: 1, failsPerClear: 50 })).toBeCloseTo(1);
        expect(attentionScore({ abandonRate: 0, hintRate: 0, failsPerClear: null })).toBe(0);
        expect(attentionScore({ abandonRate: 0.5, hintRate: null, failsPerClear: 2.5 })).toBeCloseTo(0.3 + 0.075);
    });
});

describe("rendering", () => {
    const report = buildFunnelReport(
        [
            totals("rebase/3", "start", 100),
            totals("rebase/3", "complete", 40, { seconds: 16000, failed: 120, medianSeconds: 372 }),
            totals("rebase/3", "abandon", 55),
            totals("rebase/3", "hint", 60),
            totals("intro/1", "start", 3),
        ],
        [steps("rebase/3", "abandon", 1, -1, 55)],
        { days: 14, minStarts: 20 },
    );
    const markdown = renderMarkdown(report, new Date("2026-12-03T14:05:00Z"));

    it("prints a ranked Markdown table with every column", () => {
        expect(markdown).toContain("last 14 days");
        expect(markdown).toContain("2026-12-03 14:05 UTC");
        expect(markdown).toMatch(/\| Starts \| Cleared \| Gave up \| Opened hints \| Median clear \| Avg clear \|/);
        expect(markdown).toContain(
            "| 1 | `rebase/3` | 100 | 40% | 55% | 60% | 6m 12s | 6m 40s | 3.0 | objective 2 (100%) |",
        );
    });

    it("lists the thin levels separately, as not enough data", () => {
        expect(markdown).toContain("Not enough data yet");
        expect(markdown).toContain("`intro/1` (3)");
    });

    it("says so when nothing has enough data", () => {
        const empty = renderMarkdown(buildFunnelReport([], [], { days: 30, minStarts: 20 }), new Date(0));
        expect(empty).toContain("No level has 20 starts");
    });

    it("formats durations for people", () => {
        expect(formatDuration(null)).toBe("—");
        expect(formatDuration(45.4)).toBe("45s");
        expect(formatDuration(372)).toBe("6m 12s");
        expect(formatDuration(3_900)).toBe("1h 05m");
    });
});
