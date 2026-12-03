/**
 * The level funnel report: which levels lose the most players, and where.
 *
 * Pure on purpose. `scripts/funnel-report.mjs` does the I/O (two SQL API queries, then print);
 * everything that decides a number — the netting of superseded abandons, the rates, the score,
 * the ranking — lives here and is pinned by `test/funnelReport.test.ts`.
 *
 * It imports nothing, so Node can run it straight from the TypeScript source (type stripping), and
 * the report needs no build step.
 *
 * Column layout of the dataset (see `toDataPoint` in `funnelEvents.ts`):
 *   index1 "stage/level"
 *   blob1 kind · blob2 stage · blob3 level · blob4 language · blob5 mode · blob6 course
 *   double1 seconds · double2 commands · double3 failed · double4 hints · double5 step
 *   double6 stars · double7 supersedes · double8 supersededStep · double9 schema version
 */

export const FUNNEL_DATASET = "gitmastery_level_funnel";
export const DEFAULT_DAYS = 30;
/** Analytics Engine keeps three months. A longer window would silently report less than it says. */
export const MAX_DAYS = 90;
export const DEFAULT_MIN_STARTS = 20;
/** The column layout this report understands (double9). */
const SCHEMA_VERSION = 1;

/**
 * How much each signal contributes to a level's attention score.
 *
 * Giving up is what the funnel exists to find, so it dominates. Opening the hints is a softer
 * signal — a level can be hard but fair — and failed commands per clear says how rough the road
 * was for those who made it. Five failed commands per clear already counts as the maximum: beyond
 * that a level is simply hard, and one outlier must not outrank a level people abandon.
 */
export const SCORE_WEIGHTS = Object.freeze({ abandon: 0.6, hints: 0.25, fails: 0.15 });
export const FAILS_PER_CLEAR_CEILING = 5;

export interface ReportArgs {
    days: number;
    minStarts: number;
    json: boolean;
    help: boolean;
}

function wholeNumber(value: string | undefined, min: number, max: number): number | null {
    if (value === undefined || !/^\d+$/.test(value)) return null;
    const number = Number(value);
    return number >= min && number <= max ? number : null;
}

/** `--days 14`, `--days=14`, `--min-starts 50`, `--json`, `--help`. */
export function parseReportArgs(argv: readonly string[]): ReportArgs | { error: string } {
    const args: ReportArgs = { days: DEFAULT_DAYS, minStarts: DEFAULT_MIN_STARTS, json: false, help: false };

    for (let index = 0; index < argv.length; index++) {
        const raw = argv[index] ?? "";
        const [flag, inline] = raw.includes("=")
            ? [raw.slice(0, raw.indexOf("=")), raw.slice(raw.indexOf("=") + 1)]
            : [raw];
        const value = () => (inline !== undefined ? inline : argv[++index]);

        switch (flag) {
            case "--json":
                args.json = true;
                break;
            case "--help":
            case "-h":
                args.help = true;
                break;
            case "--days": {
                const days = wholeNumber(value(), 1, MAX_DAYS);
                if (days === null) return { error: `--days needs a whole number from 1 to ${MAX_DAYS}` };
                args.days = days;
                break;
            }
            case "--min-starts": {
                const minStarts = wholeNumber(value(), 1, 1_000_000);
                if (minStarts === null) return { error: "--min-starts needs a whole number of at least 1" };
                args.minStarts = minStarts;
                break;
            }
            default:
                return { error: `unknown option ${raw}` };
        }
    }
    return args;
}

/** The window clause. Only ever built from a checked integer, so the SQL cannot be steered. */
function windowClause(days: number): string {
    if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) throw new RangeError(`invalid window: ${days} days`);
    return `timestamp > NOW() - INTERVAL '${days}' DAY AND double9 = ${SCHEMA_VERSION}`;
}

/**
 * Per level and kind: how many events, and the sums the rates and averages need.
 *
 * `SUM(_sample_interval)` rather than `COUNT()`, because Analytics Engine samples at volume and each
 * stored row then stands for several events. The median is computed per group, but only the
 * `complete` group's (time to clear) is used.
 */
export function totalsQuery(days: number): string {
    return [
        "SELECT",
        "    index1 AS subject,",
        "    blob1 AS kind,",
        "    SUM(_sample_interval) AS events,",
        "    SUM(_sample_interval * double1) AS seconds,",
        "    SUM(_sample_interval * double3) AS failed,",
        "    SUM(_sample_interval * double7) AS supersedes,",
        "    quantileExactWeighted(0.5)(double1, _sample_interval) AS medianSeconds",
        `FROM ${FUNNEL_DATASET}`,
        `WHERE ${windowClause(days)}`,
        "GROUP BY subject, kind",
    ].join("\n");
}

/** Where abandons stood, and which earlier abandons later events superseded. */
export function stepsQuery(days: number): string {
    return [
        "SELECT",
        "    index1 AS subject,",
        "    blob1 AS kind,",
        "    double5 AS step,",
        "    double8 AS supersededStep,",
        "    SUM(_sample_interval) AS events",
        `FROM ${FUNNEL_DATASET}`,
        `WHERE ${windowClause(days)} AND (blob1 = 'abandon' OR blob1 = 'complete')`,
        "GROUP BY subject, kind, step, supersededStep",
    ].join("\n");
}

/** The SQL API returns 64-bit integers as strings, so every number is read defensively. */
type Numeric = number | string | null | undefined;

export interface TotalsRow {
    subject: string;
    kind: string;
    events: Numeric;
    seconds: Numeric;
    failed: Numeric;
    supersedes: Numeric;
    medianSeconds: Numeric;
}

export interface StepsRow {
    subject: string;
    kind: string;
    step: Numeric;
    supersededStep: Numeric;
    events: Numeric;
}

function num(value: Numeric): number {
    const parsed = typeof value === "number" ? value : Number(value ?? 0);
    return Number.isFinite(parsed) ? parsed : 0;
}

export interface LevelStats {
    subject: string;
    starts: number;
    clears: number;
    /** Abandons that were not later superseded: attempts that really ended without a clear. */
    abandons: number;
    hintOpens: number;
    resets: number;
    /** Shares of starts, 0 to 1. Null when there were no starts. */
    clearRate: number | null;
    abandonRate: number | null;
    hintRate: number | null;
    medianClearSeconds: number | null;
    avgClearSeconds: number | null;
    failsPerClear: number | null;
    /** The objective (numbered from 0) most net abandons stopped at, and its share of them. */
    stuckStep: number | null;
    stuckShare: number | null;
    /** 0 to 1, higher needs more attention. Null for levels without enough starts to rank. */
    score: number | null;
}

export interface FunnelReport {
    days: number;
    minStarts: number;
    ranked: LevelStats[];
    notEnoughData: LevelStats[];
}

/** Every level the catalog knows, as "stage/level", in course order. */
export function knownSubjects(stageLevels: Readonly<Record<string, readonly number[]>>): string[] {
    return Object.entries(stageLevels).flatMap(([stage, levels]) => levels.map(level => `${stage}/${level}`));
}

export function attentionScore(stats: Pick<LevelStats, "abandonRate" | "hintRate" | "failsPerClear">): number {
    const fails = Math.min(1, (stats.failsPerClear ?? 0) / FAILS_PER_CLEAR_CEILING);
    return (
        SCORE_WEIGHTS.abandon * (stats.abandonRate ?? 0) +
        SCORE_WEIGHTS.hints * (stats.hintRate ?? 0) +
        SCORE_WEIGHTS.fails * fails
    );
}

interface Accumulator {
    starts: number;
    clears: number;
    abandonsSent: number;
    superseded: number;
    hintOpens: number;
    resets: number;
    clearSeconds: number;
    clearFails: number;
    medianClearSeconds: number | null;
    stuck: Map<number, number>;
}

const share = (part: number, whole: number): number | null =>
    whole > 0 ? Math.min(1, Math.max(0, part / whole)) : null;

/**
 * Turn the two queries' rows into per-level statistics, ranked.
 *
 * Abandons are netted: an abandon is sent whenever the page is hidden, and a later abandon or the
 * completion of the same attempt carries `supersedes = 1` and the replaced abandon's step. Taking
 * those back out — from the count and from the step histogram — leaves exactly one outcome per
 * attempt, which is what "gave up" has to mean.
 */
export function buildFunnelReport(
    totals: readonly TotalsRow[],
    steps: readonly StepsRow[],
    options: { days: number; minStarts: number; knownSubjects?: readonly string[] },
): FunnelReport {
    const levels = new Map<string, Accumulator>();
    const level = (subject: string): Accumulator => {
        let entry = levels.get(subject);
        if (!entry) {
            entry = {
                starts: 0,
                clears: 0,
                abandonsSent: 0,
                superseded: 0,
                hintOpens: 0,
                resets: 0,
                clearSeconds: 0,
                clearFails: 0,
                medianClearSeconds: null,
                stuck: new Map(),
            };
            levels.set(subject, entry);
        }
        return entry;
    };

    for (const subject of options.knownSubjects ?? []) level(subject);

    for (const row of totals) {
        const entry = level(row.subject);
        const events = num(row.events);
        switch (row.kind) {
            case "start":
                entry.starts += events;
                break;
            case "hint":
                entry.hintOpens += events;
                break;
            case "reset":
                entry.resets += events;
                break;
            case "complete":
                entry.clears += events;
                entry.clearSeconds += num(row.seconds);
                entry.clearFails += num(row.failed);
                entry.superseded += num(row.supersedes);
                entry.medianClearSeconds = events > 0 ? num(row.medianSeconds) : null;
                break;
            case "abandon":
                entry.abandonsSent += events;
                entry.superseded += num(row.supersedes);
                break;
            default:
                // A kind from a newer client than this report. Ignored rather than guessed at.
                break;
        }
    }

    for (const row of steps) {
        if (row.kind !== "abandon" && row.kind !== "complete") continue;
        const entry = level(row.subject);
        const events = num(row.events);
        const step = num(row.step);
        const replaced = num(row.supersededStep);
        if (row.kind === "abandon" && step >= 0) entry.stuck.set(step, (entry.stuck.get(step) ?? 0) + events);
        if (replaced >= 0) entry.stuck.set(replaced, (entry.stuck.get(replaced) ?? 0) - events);
    }

    const all: LevelStats[] = [...levels].map(([subject, entry]) => {
        const abandons = Math.max(0, entry.abandonsSent - entry.superseded);
        const hasClears = entry.clears > 0;

        let stuckStep: number | null = null;
        let stuckCount = 0;
        let stuckTotal = 0;
        for (const [step, count] of [...entry.stuck].sort(([a], [b]) => a - b)) {
            if (count <= 0) continue;
            stuckTotal += count;
            if (count > stuckCount) {
                stuckStep = step;
                stuckCount = count;
            }
        }

        const stats: LevelStats = {
            subject,
            starts: entry.starts,
            clears: entry.clears,
            abandons,
            hintOpens: entry.hintOpens,
            resets: entry.resets,
            clearRate: share(entry.clears, entry.starts),
            abandonRate: share(abandons, entry.starts),
            hintRate: share(entry.hintOpens, entry.starts),
            medianClearSeconds: hasClears ? entry.medianClearSeconds : null,
            avgClearSeconds: hasClears ? entry.clearSeconds / entry.clears : null,
            failsPerClear: hasClears ? entry.clearFails / entry.clears : null,
            stuckStep,
            stuckShare: stuckStep === null ? null : stuckCount / stuckTotal,
            score: null,
        };
        return stats;
    });

    const order = new Map((options.knownSubjects ?? []).map((subject, index) => [subject, index]));
    const catalogOrder = (a: LevelStats, b: LevelStats) =>
        (order.get(a.subject) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.subject) ?? Number.MAX_SAFE_INTEGER) ||
        a.subject.localeCompare(b.subject);

    const ranked = all
        .filter(stats => stats.starts >= options.minStarts)
        .map(stats => ({ ...stats, score: attentionScore(stats) }))
        .sort(
            (a, b) =>
                (b.score ?? 0) - (a.score ?? 0) ||
                (b.abandonRate ?? 0) - (a.abandonRate ?? 0) ||
                b.starts - a.starts ||
                catalogOrder(a, b),
        );
    const notEnoughData = all.filter(stats => stats.starts < options.minStarts).sort(catalogOrder);

    return { days: options.days, minStarts: options.minStarts, ranked, notEnoughData };
}

const EMPTY = "—";

export function formatDuration(seconds: number | null): string {
    if (seconds === null || !Number.isFinite(seconds)) return EMPTY;
    const total = Math.round(seconds);
    if (total < 60) return `${total}s`;
    if (total < 3600) return `${Math.floor(total / 60)}m ${String(total % 60).padStart(2, "0")}s`;
    return `${Math.floor(total / 3600)}h ${String(Math.floor((total % 3600) / 60)).padStart(2, "0")}m`;
}

const percent = (value: number | null) => (value === null ? EMPTY : `${Math.round(value * 100)}%`);

function stamp(date: Date): string {
    return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/** The report as Markdown, ready to paste into an issue for the content work. */
export function renderMarkdown(report: FunnelReport, generatedAt: Date): string {
    const lines = [
        `## Level funnel, last ${report.days} days`,
        "",
        `Generated ${stamp(generatedAt)} from the Analytics Engine dataset \`${FUNNEL_DATASET}\`. ` +
            `Ranked by attention score: ${SCORE_WEIGHTS.abandon * 100}% the share of starts that gave up, ` +
            `${SCORE_WEIGHTS.hints * 100}% the share that opened the hints, ` +
            `${SCORE_WEIGHTS.fails * 100}% failed commands per clear (${FAILS_PER_CLEAR_CEILING} or more counts as the maximum). ` +
            `"Most abandons at" is the furthest objective players reached and did not finish before they left. ` +
            `Levels with fewer than ${report.minStarts} starts are listed below instead of ranked.`,
        "",
    ];

    if (report.ranked.length === 0) {
        lines.push(`No level has ${report.minStarts} starts in this window yet.`);
    } else {
        lines.push(
            "| # | Level | Starts | Cleared | Gave up | Opened hints | Median clear | Avg clear | Fails / clear | Most abandons at | Score |",
            "| --: | :-- | --: | --: | --: | --: | --: | --: | --: | :-- | --: |",
        );
        report.ranked.forEach((stats, index) => {
            const stuck =
                stats.stuckStep === null ? EMPTY : `objective ${stats.stuckStep + 1} (${percent(stats.stuckShare)})`;
            lines.push(
                `| ${index + 1} | \`${stats.subject}\` | ${Math.round(stats.starts)} | ${percent(stats.clearRate)} | ` +
                    `${percent(stats.abandonRate)} | ${percent(stats.hintRate)} | ${formatDuration(stats.medianClearSeconds)} | ` +
                    `${formatDuration(stats.avgClearSeconds)} | ${stats.failsPerClear === null ? EMPTY : stats.failsPerClear.toFixed(1)} | ` +
                    `${stuck} | ${Math.round((stats.score ?? 0) * 100)} |`,
            );
        });
    }

    if (report.notEnoughData.length > 0) {
        lines.push(
            "",
            `### Not enough data yet (fewer than ${report.minStarts} starts)`,
            "",
            report.notEnoughData.map(stats => `\`${stats.subject}\` (${Math.round(stats.starts)})`).join(" · "),
        );
    }

    return lines.join("\n");
}
