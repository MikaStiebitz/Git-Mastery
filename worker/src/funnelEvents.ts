/**
 * The level funnel's wire contract: what the game may report about a level attempt, and the exact
 * Analytics Engine data point each report becomes.
 *
 * Kept free of Worker-only types so the game's own test suite can import it and check that the
 * events the browser builds are events this Worker accepts
 * (`apps/git-mastery/src/test/worker/funnel-parity.test.ts`).
 *
 * The contract is deliberately anonymous. There is no field for a user, a session, a device or a
 * time zone, so none can be stored however a request is forged — the same "unrepresentable rather
 * than rejected" idea as the sync protocol having no coins field. An event says only "somebody
 * playing level X in language Y did Z after N seconds".
 */

import { DIFFICULTY_STAGES, isKnownLevel } from "./catalog";

/**
 * Written into every data point. Analytics Engine columns are positional and a dataset cannot be
 * migrated, so a future change to what a column means bumps this and the report filters on it.
 */
export const FUNNEL_SCHEMA_VERSION = 1;

/** A batch is a handful of events, so 4 KB is generous and keeps a hostile request cheap. */
export const MAX_TELEMETRY_BODY_BYTES = 4 * 1024;

/** Comfortably under Analytics Engine's 250 data points per invocation. */
export const MAX_TELEMETRY_EVENTS = 20;

export const FUNNEL_EVENT_KINDS = ["start", "hint", "complete", "abandon", "reset"] as const;
export type FunnelEventKind = (typeof FUNNEL_EVENT_KINDS)[number];

export const FUNNEL_MODES = ["terminal", "visual"] as const;
export type FunnelMode = (typeof FUNNEL_MODES)[number];

/**
 * The game's languages. One the Worker has not heard of yet is folded into "other" rather than
 * dropped, so shipping a translation before redeploying the Worker loses no data.
 */
export const FUNNEL_LANGUAGES = ["de", "en", "es", "fa", "hi", "pt-BR", "tr"] as const;

/** What an unknown, well-formed language or course is recorded as. Never free text. */
export const OTHER = "other";

/**
 * Upper bounds for the counters. Four hours of visible time on one level is already a player who
 * walked away from an open tab; the bound stops one forged event from dragging an average.
 */
export const FUNNEL_LIMITS = Object.freeze({
    seconds: 4 * 60 * 60,
    commands: 2000,
    failed: 2000,
    hints: 1,
    /** Objectives are numbered from 0; -1 means "none unmet" or "not applicable". */
    step: 63,
    stars: 3,
});

/** One validated event, with every counter present. */
export interface FunnelEvent {
    kind: FunnelEventKind;
    /** Lowercase stage id, as in the catalog: "intro", "teamwork". */
    stage: string;
    level: number;
    lang: string;
    mode: FunnelMode;
    course: string;
    /** Visible seconds spent on the level in this tab session so far. */
    seconds: number;
    commands: number;
    /** Commands the star rating counts as mistakes. */
    failed: number;
    /** 1 when the hints panel was opened during the attempt. */
    hints: number;
    /**
     * The first objective not yet done, numbered from 0; -1 if none. On a `hint` or `reset` it is
     * where the player stood at that moment. On an `abandon` it is the furthest the attempt got,
     * because a reload or a reset puts the checklist back to the start without the player having
     * gone anywhere.
     */
    step: number;
    /** Stars earned, on `complete` only. */
    stars: number;
    /**
     * 1 when this event replaces an `abandon` the same attempt already sent.
     *
     * A browser gets no reliable "the player is leaving for good" signal, only "the page is now
     * hidden" — which also fires for every switch to another tab. So the game reports an abandon
     * when the page is hidden and, if the player comes back, a later abandon or the completion
     * supersedes it. The report subtracts superseded abandons, so each attempt nets out to exactly
     * one outcome without the Worker ever needing an id to tie the events together.
     */
    supersedes: number;
    /** The `step` of the abandon being superseded, so the report can take it out of the histogram. */
    supersededStep: number;
}

const KINDS = new Set<string>(FUNNEL_EVENT_KINDS);
const MODES = new Set<string>(FUNNEL_MODES);
const LANGUAGES = new Set<string>(FUNNEL_LANGUAGES);
const COURSES = new Set<string>(Object.keys(DIFFICULTY_STAGES));

/** Short, lowercase, and nothing else — what a language code or a course id looks like. */
const LANGUAGE_SHAPE = /^[a-z]{2,3}$/;
const COURSE_SHAPE = /^[a-z][a-z0-9-]{0,23}$/;
const STAGE_SHAPE = /^[a-z][a-z0-9-]{0,31}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value) as unknown;
    return proto === Object.prototype || proto === null;
}

/** A known value, "other" for a well-formed unknown one, or null for anything else. */
function vocabulary(value: unknown, known: ReadonlySet<string>, shape: RegExp): string | null {
    if (typeof value !== "string") return null;
    if (known.has(value)) return value;
    return shape.test(value) ? OTHER : null;
}

/**
 * A counter: absent means the default, present must be a finite number, which is then rounded and
 * clamped. A string or null is refused rather than coerced — a client sending "5" is broken, and a
 * guess would hide that.
 */
function counter(value: unknown, min: number, max: number, fallback: number): number | null {
    if (value === undefined) return fallback;
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * Validate one event. Returns null for anything that should not be written.
 *
 * Unlike the sync protocol, an unknown level is refused here rather than recorded: a funnel row for
 * a level the catalog does not have is noise at best, and each row spends shared write quota.
 */
export function validateFunnelEvent(raw: unknown): FunnelEvent | null {
    if (!isPlainRecord(raw)) return null;

    const { kind, stage, level } = raw;
    if (typeof kind !== "string" || !KINDS.has(kind)) return null;
    if (typeof stage !== "string" || !STAGE_SHAPE.test(stage)) return null;
    if (typeof level !== "number" || !Number.isInteger(level) || !isKnownLevel(stage, level)) return null;

    const lang = vocabulary(raw.lang, LANGUAGES, LANGUAGE_SHAPE);
    const course = vocabulary(raw.course, COURSES, COURSE_SHAPE);
    const mode = typeof raw.mode === "string" && MODES.has(raw.mode) ? (raw.mode as FunnelMode) : null;
    if (lang === null || course === null || mode === null) return null;

    const seconds = counter(raw.seconds, 0, FUNNEL_LIMITS.seconds, 0);
    const commands = counter(raw.commands, 0, FUNNEL_LIMITS.commands, 0);
    const failed = counter(raw.failed, 0, FUNNEL_LIMITS.failed, 0);
    const hints = counter(raw.hints, 0, FUNNEL_LIMITS.hints, 0);
    const step = counter(raw.step, -1, FUNNEL_LIMITS.step, -1);
    const stars = counter(raw.stars, 0, FUNNEL_LIMITS.stars, 0);
    const supersedes = counter(raw.supersedes, 0, 1, 0);
    const supersededStep = counter(raw.supersededStep, -1, FUNNEL_LIMITS.step, -1);
    if (
        seconds === null ||
        commands === null ||
        failed === null ||
        hints === null ||
        step === null ||
        stars === null ||
        supersedes === null ||
        supersededStep === null
    ) {
        return null;
    }

    // Each field only means something for some kinds. Resetting it everywhere else keeps a forged
    // `start` from claiming stars or subtracting someone else's abandon in the report.
    const outcome = kind === "complete" || kind === "abandon";
    const replaces = outcome ? supersedes : 0;
    return {
        kind: kind as FunnelEventKind,
        stage,
        level,
        lang,
        mode,
        course,
        seconds,
        commands,
        failed,
        hints,
        step: kind === "abandon" || kind === "hint" || kind === "reset" ? step : -1,
        stars: kind === "complete" ? stars : 0,
        supersedes: replaces,
        supersededStep: replaces === 1 ? supersededStep : -1,
    };
}

export interface FunnelBatch {
    events: FunnelEvent[];
    /** Events that failed validation and were left out. */
    dropped: number;
}

/**
 * Validate a whole request body: `{ v: 1, events: [...] }`.
 *
 * Null when the envelope is wrong or when nothing in it is usable — a batch of only bad events is a
 * broken or forged client, and answering 400 is how a developer finds out. Otherwise the bad events
 * are dropped and the good ones kept, so a level the Worker has not been told about yet cannot
 * take the rest of the batch down with it.
 */
export function validateFunnelBatch(raw: unknown): FunnelBatch | null {
    if (!isPlainRecord(raw) || raw.v !== FUNNEL_SCHEMA_VERSION) return null;
    const { events } = raw;
    if (!Array.isArray(events) || events.length === 0 || events.length > MAX_TELEMETRY_EVENTS) return null;

    const valid: FunnelEvent[] = [];
    for (const candidate of events) {
        const parsed = validateFunnelEvent(candidate);
        if (parsed) valid.push(parsed);
    }
    if (valid.length === 0) return null;
    return { events: valid, dropped: events.length - valid.length };
}

/** The positional columns, named. The report and the README use the same numbering. */
export interface FunnelDataPoint {
    /** index1: "stage/level", the sampling key. */
    indexes: [string];
    /** blob1..blob6: kind, stage, level, language, mode, course. */
    blobs: [string, string, string, string, string, string];
    /**
     * double1..double9: seconds, commands, failed, hints, step, stars, supersedes, supersededStep,
     * schema version.
     */
    doubles: [number, number, number, number, number, number, number, number, number];
}

export function toDataPoint(event: FunnelEvent): FunnelDataPoint {
    return {
        indexes: [`${event.stage}/${event.level}`],
        blobs: [event.kind, event.stage, String(event.level), event.lang, event.mode, event.course],
        doubles: [
            event.seconds,
            event.commands,
            event.failed,
            event.hints,
            event.step,
            event.stars,
            event.supersedes,
            event.supersededStep,
            FUNNEL_SCHEMA_VERSION,
        ],
    };
}
