import { ACCOUNT_API_URL } from "~/lib/accountApi";
import { toStageId } from "~/lib/stageIds";

/**
 * The level funnel, client half: where players start a level, open its hints, reset it, clear it
 * or give up on it, reported anonymously to the account Worker so the levels that lose people can
 * be found and reworked first.
 *
 * Three promises shape everything here.
 *
 * It is anonymous. An event names a level, the UI language, terminal or visual mode and the course,
 * plus a few counters. No id of any kind exists to send — not a user, not a session, not a random
 * per-tab token — so nothing can be stitched into a profile, here or on the server. No cookies, and
 * the only storage is `sessionStorage`, which dies with the tab.
 *
 * It honours privacy signals. There is no consent prompt — the production site runs it for every
 * visitor, which is why it carries nothing that could identify anyone — but nothing runs when the
 * browser sends Global Privacy Control or Do Not Track, without the account Worker's URL in the
 * build, or outside a production build of the real site. A developer can opt in on a local build
 * with `localStorage.setItem("gitgud-funnel-dev", "1")`; the privacy signals still win over that.
 *
 * It never costs the player anything. Every call is synchronous bookkeeping on a few numbers;
 * sending is batched, deferred and fire-and-forget (`sendBeacon`, or a `keepalive` fetch), and every
 * error is swallowed. A broken Worker, an ad blocker or a full storage quota changes nothing about
 * the game.
 *
 * The numbers the report relies on, and how this file keeps them true:
 *
 * - **One start per level per tab session.** An attempt is "this level, in this tab": its record
 *   lives in `sessionStorage`, so a reload continues the attempt instead of starting another.
 * - **Replays are not attempts.** A level already cleared when the visit begins is not tracked at
 *   all — revisiting intro/1 from the map is not giving up on it.
 * - **One net outcome per attempt.** The browser offers no reliable "leaving for good" signal, only
 *   "the page is now hidden", which a tab switch also fires. So hiding the page reports an abandon,
 *   and if the player returns, the completion — or a later abandon from further in — carries
 *   `supersedes: 1` and the step of the abandon it replaces. The report subtracts those, so an
 *   attempt nets out to exactly one clear or one abandon, and the "stuck at" histogram to exactly
 *   where the player finally stopped. An abandon is never sent after a clear.
 * - **Stuck where the player got furthest.** A reload, a reset, or coming back to the level later
 *   sets it up again and puts its checklist back to the first objective. An abandon therefore
 *   reports the furthest objective the attempt was seen to reach, not where the fresh repository
 *   happens to stand; otherwise every reload would move the level's "stuck at" to objective 1.
 * - **Leaving a level and coming straight back is not leaving.** The level page shows a level and
 *   a moment later can show it again: React StrictMode remounts it, and "Next level" flashes the
 *   previous level while the router fetches the new URL. So the end of a visit settles only after
 *   `END_GRACE_MS`; the same level starting again before then continues the visit.
 */

export const FUNNEL_OPT_IN_KEY = "gitgud-funnel-dev";
export const ATTEMPTS_STORAGE_KEY = "gitgud-funnel-attempts";

/** The Worker accepts 20 events and 4 KB per request; stay a little under the byte limit. */
export const MAX_EVENTS_PER_REQUEST = 20;
export const MAX_REQUEST_BYTES = 4000;

/** Long enough to batch a hint and a reset into one request, short enough to beat a closing tab. */
export const FLUSH_DELAY_MS = 2000;

/**
 * How many events wait for the network while the browser is offline (the installed app on a train).
 * The oldest go first past this, so a long trip costs a few early rows rather than unbounded memory.
 */
export const MAX_HELD_EVENTS = 2 * MAX_EVENTS_PER_REQUEST;

/**
 * How long the end of a visit waits for the same level to come back. Longer than the router takes to
 * fetch a level's URL on a slow connection; leaving for good loses nothing by it, because hiding or
 * unloading the page settles every pending end at once.
 */
export const END_GRACE_MS = 5000;

/** A player hammering reset learns us nothing after the first few, and each one is a data point. */
export const MAX_RESETS_PER_ATTEMPT = 5;

/** Bumped together with the Worker's `FUNNEL_SCHEMA_VERSION`. */
const SCHEMA_VERSION = 1;

export type FunnelEventKind = "start" | "hint" | "complete" | "abandon" | "reset";
export type FunnelMode = "terminal" | "visual";

/** Who is playing, in the only terms the funnel records. */
export interface FunnelContext {
    lang: string;
    mode: FunnelMode;
    course: string;
}

/** One event, as sent. The Worker's `validateFunnelEvent` is the authority on its shape. */
export interface FunnelEvent extends FunnelContext {
    kind: FunnelEventKind;
    /** Lowercase stage id: "intro", "teamwork". */
    stage: string;
    level: number;
    /** Visible seconds spent on the level in this tab session. */
    seconds?: number;
    commands?: number;
    /** Commands the star rating counts as mistakes. */
    failed?: number;
    /** 1 if the hints panel was opened during the attempt. */
    hints?: number;
    /**
     * The first objective not yet done, numbered from 0; -1 when there is none. On a hint or a reset
     * it is the step of that moment; on an abandon, the furthest the attempt got.
     */
    step?: number;
    stars?: number;
    /** 1 when this replaces the attempt's earlier abandon (see the file comment). */
    supersedes?: number;
    /** The step of the abandon being replaced. */
    supersededStep?: number;
}

// ---------------------------------------------------------------------------------------------
// May it run?
// ---------------------------------------------------------------------------------------------

export interface TelemetryEnvironment {
    /** The account Worker's base URL; empty when the build has none. */
    apiUrl: string;
    /** `NODE_ENV === "production"`. */
    production: boolean;
    hostname: string;
    /** The developer opt-in flag in localStorage. */
    optIn: boolean;
    /** `navigator.globalPrivacyControl`. */
    globalPrivacyControl: unknown;
    /** `navigator.doNotTrack` (or the legacy `window.doNotTrack`). */
    doNotTrack: unknown;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export function telemetryAllowed(environment: TelemetryEnvironment): boolean {
    if (!environment.apiUrl) return false;
    // A browser asking not to be tracked is never overridden — not even by the developer flag.
    if (environment.globalPrivacyControl === true) return false;
    if (environment.doNotTrack === "1" || environment.doNotTrack === "yes") return false;
    if (environment.optIn) return true;
    // Development servers and local production builds would only pollute the real numbers.
    return environment.production && !LOCAL_HOSTS.has(environment.hostname);
}

/** The environment as the browser reports it, or null outside a browser. */
export function readTelemetryEnvironment(): TelemetryEnvironment | null {
    if (typeof window === "undefined" || typeof document === "undefined") return null;

    let optIn = false;
    try {
        optIn = window.localStorage.getItem(FUNNEL_OPT_IN_KEY) === "1";
    } catch {
        // Storage blocked: no opt-in.
    }

    const browser = navigator as Navigator & { globalPrivacyControl?: unknown };
    const legacy = window as Window & { doNotTrack?: unknown };
    return {
        apiUrl: ACCOUNT_API_URL,
        production: process.env.NODE_ENV === "production",
        hostname: window.location.hostname,
        optIn,
        globalPrivacyControl: browser.globalPrivacyControl,
        doNotTrack: browser.doNotTrack ?? legacy.doNotTrack ?? null,
    };
}

// ---------------------------------------------------------------------------------------------
// Sending
// ---------------------------------------------------------------------------------------------

const byteLength = (text: string) => new TextEncoder().encode(text).byteLength;
const envelope = (events: readonly FunnelEvent[]) => JSON.stringify({ v: SCHEMA_VERSION, events });

/**
 * Request bodies for `events`, each within the Worker's count and size limits. An event that could
 * not fit even alone (it cannot, with bounded fields) is dropped rather than sent to be refused.
 */
export function encodeBatches(
    events: readonly FunnelEvent[],
    maxEvents = MAX_EVENTS_PER_REQUEST,
    maxBytes = MAX_REQUEST_BYTES,
): string[] {
    const bodies: string[] = [];
    let batch: FunnelEvent[] = [];

    for (const event of events) {
        const candidate = [...batch, event];
        if (candidate.length <= maxEvents && byteLength(envelope(candidate)) <= maxBytes) {
            batch = candidate;
            continue;
        }
        if (batch.length > 0) bodies.push(envelope(batch));
        batch = byteLength(envelope([event])) <= maxBytes ? [event] : [];
    }
    if (batch.length > 0) bodies.push(envelope(batch));
    return bodies;
}

export interface FunnelTransport {
    /** `navigator.sendBeacon`, or null where it does not exist. Returns false when refused. */
    beacon: ((url: string, data: Blob) => boolean) | null;
    /** A fire-and-forget POST; its result is never read. */
    post: ((url: string, body: string) => Promise<unknown>) | null;
}

export interface FunnelTimers {
    set: (task: () => void, ms: number) => unknown;
    clear: (handle: unknown) => void;
}

/**
 * Events waiting to be sent.
 *
 * Normally they leave in one `keepalive` fetch a couple of seconds after the last one arrived, so a
 * hint and a reset a moment apart share a request. When the page is being hidden or unloaded they
 * leave at once by beacon, which the browser delivers even after the page is gone.
 *
 * While the browser says it is offline nothing is sent: a request that cannot arrive loses the event
 * for good (and Chrome logs each one as a console error). The events wait, the most recent
 * `MAX_HELD_EVENTS` of them, until the page sees the `online` event and flushes.
 */
export class FunnelQueue {
    private pending: FunnelEvent[] = [];
    private timer: unknown = null;

    constructor(
        private readonly url: string,
        private readonly transport: FunnelTransport,
        private readonly timers: FunnelTimers,
        private readonly isOnline: () => boolean = () => true,
    ) {}

    push(event: FunnelEvent): void {
        this.pending.push(event);
        if (!this.online()) {
            if (this.pending.length > MAX_HELD_EVENTS) this.pending.splice(0, this.pending.length - MAX_HELD_EVENTS);
            return;
        }
        if (this.pending.length >= MAX_EVENTS_PER_REQUEST) {
            this.flush(false);
            return;
        }
        this.cancelTimer();
        this.timer = this.timers.set(() => this.flush(false), FLUSH_DELAY_MS);
    }

    /** Send everything now. `viaBeacon` when the page may not live to see a fetch through. */
    flush(viaBeacon: boolean): void {
        this.cancelTimer();
        if (!this.online()) return;
        const events = this.pending.splice(0);
        if (events.length === 0) return;
        for (const body of encodeBatches(events)) this.send(body, viaBeacon);
    }

    private online(): boolean {
        try {
            return this.isOnline();
        } catch {
            return true;
        }
    }

    private cancelTimer(): void {
        if (this.timer === null) return;
        try {
            this.timers.clear(this.timer);
        } catch {
            // Nothing to undo.
        }
        this.timer = null;
    }

    private send(body: string, viaBeacon: boolean): void {
        try {
            // text/plain is CORS-safelisted, so the beacon needs no preflight it could not wait for.
            if (viaBeacon && this.transport.beacon?.(this.url, new Blob([body], { type: "text/plain" }))) return;
        } catch {
            // A blocked beacon falls through to fetch.
        }
        try {
            this.transport.post?.(this.url, body).catch(() => undefined);
        } catch {
            // Telemetry never surfaces an error.
        }
    }
}

// ---------------------------------------------------------------------------------------------
// Attempts
// ---------------------------------------------------------------------------------------------

/** Where an abandon left the attempt, so a later event can tell whether anything changed. */
interface AbandonSnapshot {
    step: number;
    commands: number;
    failed: number;
    hints: boolean;
}

/** One level in one tab session. Its existence means the start was sent. */
export interface AttemptRecord {
    /** Visible milliseconds from finished stretches; the current one is added on top. */
    ms: number;
    commands: number;
    failed: number;
    hints: boolean;
    resets: number;
    /**
     * The highest first-open objective seen in this attempt, or -1. Only ever goes up: a reload or a
     * reset puts the checklist back, not the player's progress through the level.
     */
    furthest: number;
    /** Cleared: nothing more is sent for this level in this tab. */
    done: boolean;
    /** The abandon this attempt last sent and has not yet superseded. */
    abandon: AbandonSnapshot | null;
}

const isCount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;

function isSnapshot(value: unknown): value is AbandonSnapshot {
    if (typeof value !== "object" || value === null) return false;
    const snapshot = value as Record<string, unknown>;
    return (
        typeof snapshot.step === "number" &&
        Number.isInteger(snapshot.step) &&
        isCount(snapshot.commands) &&
        isCount(snapshot.failed) &&
        typeof snapshot.hints === "boolean"
    );
}

const isStep = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= -1;

function isRecord(value: unknown): value is AttemptRecord {
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    return (
        isCount(record.ms) &&
        isCount(record.commands) &&
        isCount(record.failed) &&
        isCount(record.resets) &&
        isStep(record.furthest) &&
        typeof record.hints === "boolean" &&
        typeof record.done === "boolean" &&
        (record.abandon === null || isSnapshot(record.abandon))
    );
}

/**
 * The tab session's attempts, kept in memory and mirrored to `sessionStorage` so a reload resumes
 * them. Storage that is missing, blocked, full or corrupt degrades to memory only: a reload then
 * counts as a new attempt, which is the worst that can happen.
 */
export class AttemptStore {
    private readonly records = new Map<string, AttemptRecord>();

    constructor(private readonly storage: Pick<Storage, "getItem" | "setItem"> | null) {
        try {
            const raw = storage?.getItem(ATTEMPTS_STORAGE_KEY);
            const parsed = raw ? (JSON.parse(raw) as unknown) : null;
            if (typeof parsed === "object" && parsed !== null) {
                for (const [key, record] of Object.entries(parsed)) {
                    if (/^[a-z0-9-]+\/\d+$/.test(key) && isRecord(record)) this.records.set(key, record);
                }
            }
        } catch {
            // Start empty.
        }
    }

    get(key: string): AttemptRecord | undefined {
        return this.records.get(key);
    }

    save(key: string, record: AttemptRecord): void {
        this.records.set(key, record);
        try {
            this.storage?.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(Object.fromEntries(this.records)));
        } catch {
            // Memory only.
        }
    }
}

export interface VisitOptions {
    /** As GameContext has it: "Intro" or "intro". */
    stage: string;
    level: number;
    /** Already cleared before this visit: a replay, which is not tracked. */
    completedAtStart: boolean;
    /** The first objective not yet done, numbered from 0, or -1. Asked at the moment of an event. */
    firstUnmetStep: () => number;
}

interface Visit {
    key: string;
    stage: string;
    level: number;
    record: AttemptRecord;
    firstUnmetStep: () => number;
    /** When the current visible stretch began, or null while hidden. */
    since: number | null;
    /** The step captured when the visit was ended, before anything could change the level. */
    endedAt?: number;
}

export interface FunnelDeps {
    /** Milliseconds from a monotonic clock. */
    now: () => number;
    isVisible: () => boolean;
    /** Run a task once `END_GRACE_MS` has passed (a timeout in the browser). */
    defer: (task: () => void) => void;
    emit: (event: FunnelEvent) => void;
    store: AttemptStore;
}

const attemptKey = (stage: string, level: number) => `${toStageId(stage)}/${level}`;

/**
 * The bookkeeping for the level being played. Every method is cheap, synchronous and safe to call at
 * any time: with no visit in progress, or for a level other than the current one, it does nothing.
 */
export class LevelFunnel {
    private context: FunnelContext = { lang: "en", mode: "terminal", course: "beginner" };
    private visit: Visit | null = null;
    /** Visits whose end is still settling, by attempt; see `END_GRACE_MS`. */
    private readonly ending = new Map<string, { visit: Visit }>();

    constructor(private readonly deps: FunnelDeps) {}

    setContext(context: FunnelContext): void {
        this.context = { ...context };
    }

    /** The level page now shows this level. */
    beginVisit(options: VisitOptions): void {
        const key = attemptKey(options.stage, options.level);
        if (this.visit) this.finish(this.visit);
        this.visit = null;

        const pending = this.ending.get(key);
        if (pending) {
            // The level came back before its end settled: the player never left it.
            this.ending.delete(key);
            const { visit } = pending;
            delete visit.endedAt;
            visit.firstUnmetStep = options.firstUnmetStep;
            visit.since = this.deps.isVisible() ? this.deps.now() : null;
            this.visit = visit;
            return;
        }

        if (options.completedAtStart) return;
        const existing = this.deps.store.get(key);
        if (existing?.done) return;

        const record: AttemptRecord = existing ?? {
            ms: 0,
            commands: 0,
            failed: 0,
            hints: false,
            resets: 0,
            furthest: -1,
            done: false,
            abandon: null,
        };
        this.visit = {
            key,
            stage: toStageId(options.stage),
            level: options.level,
            record,
            firstUnmetStep: options.firstUnmetStep,
            since: this.deps.isVisible() ? this.deps.now() : null,
        };
        if (!existing) {
            this.deps.store.save(key, record);
            this.send("start", this.visit, {});
        }
    }

    /**
     * The level page stopped showing the level: another level, another page, or unmount. The clock
     * stops now; the abandon waits for `END_GRACE_MS`, in case the level comes straight back.
     */
    endVisit(): void {
        const visit = this.visit;
        if (!visit) return;
        this.visit = null;
        visit.endedAt = this.observeStep(visit);
        this.pause(visit);
        // Its own entry, so the timer of an earlier end of the same visit cannot settle this one.
        const entry = { visit };
        this.ending.set(visit.key, entry);
        this.deps.defer(() => {
            if (this.ending.get(visit.key) !== entry) return;
            this.ending.delete(visit.key);
            this.finish(visit);
        });
    }

    noteCommand(stage: string, level: number): void {
        const visit = this.current(stage, level);
        if (!visit) return;
        visit.record.commands += 1;
        this.persist(visit);
    }

    noteMistake(stage: string, level: number): void {
        const visit = this.current(stage, level);
        if (!visit) return;
        visit.record.failed += 1;
        this.persist(visit);
    }

    /** The hints panel is open. Only the first time in an attempt is reported. */
    noteHintsOpened(): void {
        const visit = this.visit;
        if (!visit || visit.record.hints) return;
        const step = this.observeStep(visit);
        visit.record.hints = true;
        this.persist(visit);
        this.send("hint", visit, { ...this.progress(visit), step });
    }

    /** Called just before the level is set up again, while the checklist still shows how far it got. */
    noteReset(): void {
        const visit = this.visit;
        if (!visit) return;
        // Noted even past the cap, because the abandon reports the furthest step and the reset is
        // about to wipe the only evidence of it.
        const step = this.observeStep(visit);
        if (visit.record.resets < MAX_RESETS_PER_ATTEMPT) {
            visit.record.resets += 1;
            this.send("reset", visit, { ...this.progress(visit), step });
        }
        this.persist(visit);
    }

    /** The level was cleared. Ends the attempt: nothing else is sent for it in this tab. */
    complete(stars: number): void {
        const visit = this.visit;
        if (!visit) return;
        const replaced = visit.record.abandon;
        this.send("complete", visit, {
            ...this.progress(visit),
            hints: visit.record.hints ? 1 : 0,
            stars,
            supersedes: replaced ? 1 : 0,
            supersededStep: replaced ? replaced.step : -1,
        });
        this.pause(visit);
        visit.record.done = true;
        visit.record.abandon = null;
        this.persist(visit);
        this.visit = null;
    }

    /**
     * The page is being hidden or unloaded. Stop the clock and report where the attempt stands as an
     * abandon, which a return to the level supersedes. Every end still settling is finished first,
     * because there may be no later task to finish it in.
     */
    checkpoint(): void {
        const pending = [...this.ending.values()];
        this.ending.clear();
        for (const { visit } of pending) this.finish(visit);
        if (!this.visit) return;
        this.pause(this.visit);
        this.leave(this.visit, this.stepOf(this.visit));
    }

    /** The page is visible again. */
    resume(): void {
        if (this.visit && this.visit.since === null && this.deps.isVisible()) this.visit.since = this.deps.now();
    }

    private current(stage: string, level: number): Visit | null {
        return this.visit && this.visit.key === attemptKey(stage, level) ? this.visit : null;
    }

    private finish(visit: Visit): void {
        this.pause(visit);
        this.leave(visit, visit.endedAt ?? this.stepOf(visit));
    }

    /**
     * Report an abandon, unless nothing changed since the one already sent. `step` is where the
     * checklist stands now; the abandon reports the furthest the attempt got, so a reload or a
     * return to the level that set it up again neither moves the abandon back to objective 1 nor
     * counts as a change worth another data point.
     */
    private leave(visit: Visit, now: number): void {
        const { record } = visit;
        if (record.done) return;
        const step = this.reach(visit, now);
        const snapshot: AbandonSnapshot = {
            step,
            commands: record.commands,
            failed: record.failed,
            hints: record.hints,
        };
        const replaced = record.abandon;
        if (
            replaced &&
            replaced.step === snapshot.step &&
            replaced.commands === snapshot.commands &&
            replaced.failed === snapshot.failed &&
            replaced.hints === snapshot.hints
        ) {
            return;
        }
        this.send("abandon", visit, {
            ...this.progress(visit),
            hints: record.hints ? 1 : 0,
            step,
            supersedes: replaced ? 1 : 0,
            supersededStep: replaced ? replaced.step : -1,
        });
        record.abandon = snapshot;
        this.persist(visit);
    }

    private pause(visit: Visit): void {
        if (visit.since === null) return;
        visit.record.ms += Math.max(0, this.deps.now() - visit.since);
        visit.since = null;
        this.persist(visit);
    }

    private stepOf(visit: Visit): number {
        try {
            const step = visit.firstUnmetStep();
            return Number.isInteger(step) && step >= 0 ? step : -1;
        } catch {
            return -1;
        }
    }

    /** Raise the attempt's furthest step to `step` if it got further; returns the furthest. */
    private reach(visit: Visit, step: number): number {
        visit.record.furthest = Math.max(visit.record.furthest, step);
        return visit.record.furthest;
    }

    /** Where the checklist stands now, noted towards the furthest step. The caller persists. */
    private observeStep(visit: Visit): number {
        const step = this.stepOf(visit);
        this.reach(visit, step);
        return step;
    }

    private progress(visit: Visit): Partial<FunnelEvent> {
        const running = visit.since === null ? 0 : Math.max(0, this.deps.now() - visit.since);
        return {
            seconds: Math.round((visit.record.ms + running) / 1000),
            commands: visit.record.commands,
            failed: visit.record.failed,
        };
    }

    private persist(visit: Visit): void {
        this.deps.store.save(visit.key, visit.record);
    }

    private send(kind: FunnelEventKind, visit: Visit, fields: Partial<FunnelEvent>): void {
        try {
            this.deps.emit({ kind, stage: visit.stage, level: visit.level, ...this.context, ...fields });
        } catch {
            // Telemetry never surfaces an error.
        }
    }
}

// ---------------------------------------------------------------------------------------------
// The browser's one instance
// ---------------------------------------------------------------------------------------------

let instance: LevelFunnel | null | undefined;

function sessionStore(): Pick<Storage, "getItem" | "setItem"> | null {
    try {
        return window.sessionStorage;
    } catch {
        return null;
    }
}

function createBrowserFunnel(apiUrl: string): LevelFunnel {
    const queue = new FunnelQueue(
        `${apiUrl}/v1/telemetry`,
        {
            beacon: typeof navigator.sendBeacon === "function" ? (url, data) => navigator.sendBeacon(url, data) : null,
            post:
                typeof fetch === "function"
                    ? (url, body) =>
                          fetch(url, {
                              method: "POST",
                              body,
                              keepalive: true,
                              // Never read: no-cors keeps a refused origin or a Worker without this
                              // route from turning into console noise, and text/plain needs no preflight.
                              mode: "no-cors",
                              credentials: "omit",
                              headers: { "Content-Type": "text/plain" },
                          })
                    : null,
        },
        { set: (task, ms) => window.setTimeout(task, ms), clear: handle => window.clearTimeout(handle as number) },
        // `onLine === false` is the one answer that is certain; anything else may try the network.
        () => navigator.onLine !== false,
    );

    const funnel = new LevelFunnel({
        now: () => performance.now(),
        isVisible: () => document.visibilityState === "visible",
        defer: task => void window.setTimeout(task, END_GRACE_MS),
        emit: event => queue.push(event),
        store: new AttemptStore(sessionStore()),
    });

    // `visibilitychange` to hidden is the last event a mobile browser reliably delivers before it
    // may discard the page; `pagehide` covers desktop unloads and the back-forward cache. Both are
    // safe to see twice: the second checkpoint finds nothing new to report.
    const leaving = () => {
        funnel.checkpoint();
        queue.flush(true);
    };
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") leaving();
        else funnel.resume();
    });
    window.addEventListener("pagehide", leaving);
    window.addEventListener("pageshow", () => funnel.resume());
    // Whatever waited out a dropped connection leaves as soon as it is back.
    window.addEventListener("online", () => queue.flush(false));

    return funnel;
}

/** The tracker, or null when telemetry may not run here. Decided once per page load. */
export function getLevelFunnel(): LevelFunnel | null {
    if (instance !== undefined) return instance;
    const environment = readTelemetryEnvironment();
    // Outside the browser nothing is cached, so the first call in the browser still decides.
    if (!environment) return null;
    try {
        instance = telemetryAllowed(environment) ? createBrowserFunnel(environment.apiUrl) : null;
    } catch {
        instance = null;
    }
    return instance;
}

/** GameContext's hooks: a command was entered on a level, or counted as a mistake. */
export function noteLevelCommand(stage: string, level: number): void {
    getLevelFunnel()?.noteCommand(stage, level);
}

export function noteLevelMistake(stage: string, level: number): void {
    getLevelFunnel()?.noteMistake(stage, level);
}
