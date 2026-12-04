import { describe, it, expect, beforeEach } from "vitest";
import {
    AttemptStore,
    FunnelQueue,
    MAX_HELD_EVENTS,
    LevelFunnel,
    MAX_EVENTS_PER_REQUEST,
    MAX_REQUEST_BYTES,
    MAX_RESETS_PER_ATTEMPT,
    FLUSH_DELAY_MS,
    encodeBatches,
    getLevelFunnel,
    noteLevelCommand,
    noteLevelMistake,
    telemetryAllowed,
    type FunnelEvent,
    type TelemetryEnvironment,
} from "~/lib/levelTelemetry";

/**
 * The level funnel's client half. These tests pin the rules that keep the numbers honest — one
 * start per level per tab session, never an abandon after a clear, one net outcome per attempt —
 * and the ones that keep it polite: no network at all without a configured Worker, in development,
 * or when the browser asks not to be tracked.
 */

const allowedEnvironment: TelemetryEnvironment = {
    apiUrl: "https://accounts.example.workers.dev",
    production: true,
    hostname: "gitmastery.me",
    optIn: false,
    globalPrivacyControl: undefined,
    doNotTrack: null,
};

describe("when telemetry may run at all", () => {
    it("runs in a production build of the real site with a Worker configured", () => {
        expect(telemetryAllowed(allowedEnvironment)).toBe(true);
    });

    it("is a complete no-op without the account Worker's URL", () => {
        expect(telemetryAllowed({ ...allowedEnvironment, apiUrl: "" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, apiUrl: "", optIn: true })).toBe(false);
    });

    it("respects Global Privacy Control and Do Not Track, even with the developer opt-in", () => {
        expect(telemetryAllowed({ ...allowedEnvironment, globalPrivacyControl: true })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, doNotTrack: "1" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, doNotTrack: "yes" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, globalPrivacyControl: true, optIn: true })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, doNotTrack: "0" })).toBe(true);
        expect(telemetryAllowed({ ...allowedEnvironment, doNotTrack: "unspecified" })).toBe(true);
    });

    it("stays off in development and on a local build unless a developer opts in", () => {
        expect(telemetryAllowed({ ...allowedEnvironment, production: false })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, hostname: "localhost" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, hostname: "127.0.0.1" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, hostname: "[::1]" })).toBe(false);
        expect(telemetryAllowed({ ...allowedEnvironment, production: false, optIn: true })).toBe(true);
        expect(telemetryAllowed({ ...allowedEnvironment, hostname: "localhost", optIn: true })).toBe(true);
    });

    // The test environment has no NEXT_PUBLIC_ACCOUNT_API_URL, exactly like a fork or a CI build.
    it("hands out no tracker in a build without the account Worker, and the GameContext hooks stay silent", () => {
        expect(getLevelFunnel()).toBeNull();
        expect(() => {
            noteLevelCommand("Intro", 1);
            noteLevelMistake("Intro", 1);
        }).not.toThrow();
    });
});

/** A hand-cranked world: a clock, a visibility flag, deferred tasks and the emitted events. */
function harness(storage: Pick<Storage, "getItem" | "setItem"> | null = null) {
    let now = 0;
    let visible = true;
    const deferred: Array<() => void> = [];
    const events: FunnelEvent[] = [];
    const store = new AttemptStore(storage);
    const funnel = new LevelFunnel({
        now: () => now,
        isVisible: () => visible,
        defer: task => deferred.push(task),
        emit: event => events.push(event),
        store,
    });
    funnel.setContext({ lang: "de", mode: "terminal", course: "beginner" });
    return {
        funnel,
        events,
        kinds: () => events.map(event => event.kind),
        advance: (seconds: number) => {
            now += seconds * 1000;
        },
        setVisible: (value: boolean) => {
            visible = value;
        },
        runDeferred: () => deferred.splice(0).forEach(task => task()),
        runOldestDeferred: () => deferred.shift()?.(),
    };
}

/** A sessionStorage stand-in that survives "reloads" (new harnesses sharing it). */
function memoryStorage() {
    const data = new Map<string, string>();
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
    };
}

const visit = (overrides: Partial<Parameters<LevelFunnel["beginVisit"]>[0]> = {}) => ({
    stage: "Intro",
    level: 2,
    completedAtStart: false,
    firstUnmetStep: () => 1,
    ...overrides,
});

describe("a level attempt", () => {
    let world: ReturnType<typeof harness>;
    beforeEach(() => {
        world = harness();
    });

    it("reports the start with the lowercase stage id and the player's context", () => {
        world.funnel.beginVisit(visit());
        expect(world.events).toEqual([
            { kind: "start", stage: "intro", level: 2, lang: "de", mode: "terminal", course: "beginner" },
        ]);
    });

    it("reports a clear with time, commands, mistakes, hints and stars, and nothing after it", () => {
        world.funnel.beginVisit(visit());
        world.advance(30);
        world.funnel.noteCommand("Intro", 2);
        world.funnel.noteCommand("intro", 2);
        world.funnel.noteMistake("Intro", 2);
        world.funnel.noteHintsOpened();
        world.advance(45.4);
        world.funnel.noteCommand("Intro", 2);
        world.funnel.complete(2);

        expect(world.events.at(-1)).toEqual({
            kind: "complete",
            stage: "intro",
            level: 2,
            lang: "de",
            mode: "terminal",
            course: "beginner",
            seconds: 75,
            commands: 3,
            failed: 1,
            hints: 1,
            stars: 2,
            supersedes: 0,
            supersededStep: -1,
        });

        // Leaving a cleared level is not giving up on it.
        world.funnel.endVisit();
        world.runDeferred();
        world.funnel.checkpoint();
        world.funnel.noteReset();
        world.funnel.noteHintsOpened();
        expect(world.kinds()).toEqual(["start", "hint", "complete"]);
    });

    it("reports the first hints opening once, with where the player stood", () => {
        world.funnel.beginVisit(visit());
        world.advance(12);
        world.funnel.noteMistake("Intro", 2);
        world.funnel.noteHintsOpened();
        world.funnel.noteHintsOpened();
        expect(world.events.filter(event => event.kind === "hint")).toEqual([
            {
                kind: "hint",
                stage: "intro",
                level: 2,
                lang: "de",
                mode: "terminal",
                course: "beginner",
                seconds: 12,
                commands: 0,
                failed: 1,
                step: 1,
            },
        ]);
    });

    it("reports resets, a bounded number of times", () => {
        world.funnel.beginVisit(visit());
        for (let press = 0; press < MAX_RESETS_PER_ATTEMPT + 3; press++) world.funnel.noteReset();
        expect(world.kinds().filter(kind => kind === "reset")).toHaveLength(MAX_RESETS_PER_ATTEMPT);
        expect(world.events[1]).toMatchObject({ kind: "reset", step: 1, seconds: 0 });
    });

    it("reports an abandon when the player leaves for another page", () => {
        world.funnel.beginVisit(visit({ firstUnmetStep: () => 2 }));
        world.advance(90);
        world.funnel.noteCommand("Intro", 2);
        world.funnel.noteMistake("Intro", 2);
        world.funnel.endVisit();
        world.runDeferred();

        expect(world.events.at(-1)).toEqual({
            kind: "abandon",
            stage: "intro",
            level: 2,
            lang: "de",
            mode: "terminal",
            course: "beginner",
            seconds: 90,
            commands: 1,
            failed: 1,
            hints: 0,
            step: 2,
            supersedes: 0,
            supersededStep: -1,
        });
    });

    it("sends at most one abandon for a visit, however many ways it ends", () => {
        world.funnel.beginVisit(visit());
        world.setVisible(false);
        world.funnel.checkpoint(); // visibilitychange: hidden
        world.funnel.checkpoint(); // pagehide
        world.funnel.endVisit(); // unmount
        world.runDeferred();
        expect(world.kinds()).toEqual(["start", "abandon"]);
    });

    it("ignores commands from a level other than the one being played", () => {
        world.funnel.beginVisit(visit());
        world.funnel.noteCommand("Files", 1);
        world.funnel.noteMistake("Intro", 3);
        world.funnel.complete(3);
        expect(world.events.at(-1)).toMatchObject({ kind: "complete", commands: 0, failed: 0 });
    });

    it("does not track a level that was already cleared when the visit began", () => {
        world.funnel.beginVisit(visit({ completedAtStart: true }));
        world.funnel.noteHintsOpened();
        world.funnel.noteReset();
        world.funnel.complete(3);
        world.funnel.endVisit();
        world.runDeferred();
        expect(world.events).toEqual([]);
    });

    it("keeps counting time only while the page is visible", () => {
        world.funnel.beginVisit(visit());
        world.advance(10);
        world.setVisible(false);
        world.funnel.checkpoint();
        world.advance(3600);
        world.setVisible(true);
        world.funnel.resume();
        world.advance(5);
        world.funnel.complete(3);
        expect(world.events.at(-1)).toMatchObject({ kind: "complete", seconds: 15 });
    });

    it("carries the mode the player is in at the moment of each event", () => {
        world.funnel.beginVisit(visit());
        world.funnel.setContext({ lang: "de", mode: "visual", course: "beginner" });
        world.funnel.complete(3);
        expect(world.events.map(event => event.mode)).toEqual(["terminal", "visual"]);
    });

    it("never lets a broken objective lookup break the game", () => {
        world.funnel.beginVisit(
            visit({
                firstUnmetStep: () => {
                    throw new Error("level vanished");
                },
            }),
        );
        expect(() => world.funnel.noteReset()).not.toThrow();
        expect(world.events.at(-1)).toMatchObject({ kind: "reset", step: -1 });
    });
});

describe("hidden tabs and superseded abandons", () => {
    it("takes back the abandon of a tab that was only hidden, when the player comes back and clears", () => {
        const world = harness();
        world.funnel.beginVisit(visit({ firstUnmetStep: () => 0 }));
        world.setVisible(false);
        world.funnel.checkpoint();
        world.setVisible(true);
        world.funnel.resume();
        world.funnel.complete(3);

        expect(world.kinds()).toEqual(["start", "abandon", "complete"]);
        expect(world.events[2]).toMatchObject({ supersedes: 1, supersededStep: 0 });
    });

    it("replaces the provisional abandon when the player got further before leaving for good", () => {
        let step = 0;
        const world = harness();
        world.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        world.setVisible(false);
        world.funnel.checkpoint();
        world.setVisible(true);
        world.funnel.resume();
        world.funnel.noteCommand("Intro", 2);
        step = 2;
        world.funnel.endVisit();
        world.runDeferred();

        expect(world.kinds()).toEqual(["start", "abandon", "abandon"]);
        expect(world.events[1]).toMatchObject({ step: 0, supersedes: 0 });
        expect(world.events[2]).toMatchObject({ step: 2, commands: 1, supersedes: 1, supersededStep: 0 });
    });

    // Reloading the page, or leaving the level and coming back to it later, sets the level up again
    // and puts its checklist back to the first objective. Where the player had already got to is
    // still where the level lost them.
    it("reports where the attempt got furthest, not where a reload put the checklist back", () => {
        const storage = memoryStorage();
        let step = 2;
        const first = harness(storage);
        first.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        first.funnel.noteCommand("Intro", 2);
        first.setVisible(false);
        first.funnel.checkpoint(); // the reload's pagehide
        expect(first.events.at(-1)).toMatchObject({ kind: "abandon", step: 2, supersedes: 0 });

        step = 0; // the reloaded page set the level up again
        const second = harness(storage);
        second.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        second.funnel.endVisit();
        second.runDeferred();
        // Nothing happened since the reload, so nothing is sent: no step-0 abandon replacing step 2.
        expect(second.events).toEqual([]);

        const third = harness(storage);
        third.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        third.funnel.noteCommand("Intro", 2);
        third.funnel.endVisit();
        third.runDeferred();
        expect(third.events).toEqual([
            expect.objectContaining({ kind: "abandon", step: 2, commands: 2, supersedes: 1, supersededStep: 2 }),
        ]);
    });

    it("keeps the furthest step when the player comes back to the level later in the same tab", () => {
        let step = 1;
        const world = harness();
        world.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        world.funnel.endVisit();
        world.runDeferred();
        expect(world.events.at(-1)).toMatchObject({ kind: "abandon", step: 1 });

        step = 0;
        world.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        world.funnel.noteMistake("Intro", 2);
        world.funnel.endVisit();
        world.runDeferred();
        expect(world.events.at(-1)).toMatchObject({ kind: "abandon", step: 1, failed: 1, supersededStep: 1 });
    });

    it("remembers how far the player got before a reset, even past the reported resets", () => {
        let step = 2;
        const world = harness();
        world.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        for (let press = 0; press < MAX_RESETS_PER_ATTEMPT; press++) world.funnel.noteReset();
        step = 3;
        world.funnel.noteReset(); // over the cap: not sent, but the step is still noted
        step = 0; // the reset put the checklist back
        world.funnel.endVisit();
        world.runDeferred();
        expect(world.kinds().filter(kind => kind === "reset")).toHaveLength(MAX_RESETS_PER_ATTEMPT);
        expect(world.events.at(-1)).toMatchObject({ kind: "abandon", step: 3 });
    });

    it("reports the step of the moment on a hint or a reset", () => {
        let step = 2;
        const world = harness();
        world.funnel.beginVisit(visit({ firstUnmetStep: () => step }));
        world.funnel.noteReset();
        step = 0;
        world.funnel.noteHintsOpened();
        expect(world.events.slice(1).map(event => [event.kind, event.step])).toEqual([
            ["reset", 2],
            ["hint", 0],
        ]);
    });

    it("sends nothing new when the player came back, did nothing, and left again", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.setVisible(false);
        world.funnel.checkpoint();
        world.setVisible(true);
        world.funnel.resume();
        world.advance(20);
        world.setVisible(false);
        world.funnel.checkpoint();
        expect(world.kinds()).toEqual(["start", "abandon"]);
    });
});

describe("a tab session", () => {
    it("sends a level's start once, however often the page is reloaded", () => {
        const storage = memoryStorage();
        const first = harness(storage);
        first.funnel.beginVisit(visit());
        first.advance(40);
        first.funnel.noteCommand("Intro", 2);
        first.setVisible(false);
        first.funnel.checkpoint(); // the reload's pagehide

        const second = harness(storage);
        second.funnel.beginVisit(visit());
        second.advance(20);
        second.funnel.noteCommand("Intro", 2);
        second.funnel.complete(3);

        expect(first.kinds()).toEqual(["start", "abandon"]);
        // No second start; the clear carries the whole sitting and takes back the reload's abandon.
        expect(second.events).toEqual([
            expect.objectContaining({ kind: "complete", seconds: 60, commands: 2, supersedes: 1, supersededStep: 1 }),
        ]);
    });

    it("does not track a level again after it was cleared in this tab session", () => {
        const storage = memoryStorage();
        const first = harness(storage);
        first.funnel.beginVisit(visit());
        first.funnel.complete(3);

        // Progress was reset, so the level counts as unfinished again — but this is a replay.
        const second = harness(storage);
        second.funnel.beginVisit(visit());
        second.funnel.endVisit();
        second.runDeferred();
        expect(second.events).toEqual([]);
    });

    it("works from memory when session storage is unavailable or corrupt", () => {
        const broken = {
            getItem: () => {
                throw new Error("SecurityError");
            },
            setItem: () => {
                throw new Error("QuotaExceededError");
            },
        };
        const world = harness(broken);
        world.funnel.beginVisit(visit());
        world.funnel.complete(3);
        expect(world.kinds()).toEqual(["start", "complete"]);

        const corrupt = memoryStorage();
        corrupt.setItem("gitgud-funnel-attempts", '{"intro/2":{"ms":"lots"},"__proto__":{"done":true}}');
        const again = harness(corrupt);
        again.funnel.beginVisit(visit());
        expect(again.kinds()).toEqual(["start"]);
    });

    // React StrictMode mounts, unmounts and remounts every effect in development. That must not
    // read as the player leaving.
    it("treats an end followed at once by the same level's start as no end at all", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.beginVisit(visit());
        world.runDeferred();
        world.funnel.complete(3);
        expect(world.kinds()).toEqual(["start", "complete"]);
    });

    // "Next level" on the level page shows the new level, then the previous one again for as long as
    // the router takes to fetch the new URL, then the new one for good. The player never left it.
    it("treats a bounce through another level and straight back as no end at all", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.beginVisit(visit({ level: 1, completedAtStart: true }));
        world.funnel.endVisit();
        world.funnel.beginVisit(visit());
        world.runDeferred();
        world.funnel.complete(3);
        expect(world.kinds()).toEqual(["start", "complete"]);
    });

    it("ends the previous level once it is clear the page is not coming back to it", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.beginVisit(visit({ stage: "Files", level: 1 }));
        expect(world.kinds()).toEqual(["start", "start"]);
        world.runDeferred();
        expect(world.events.map(event => `${event.kind}:${event.stage}/${event.level}`)).toEqual([
            "start:intro/2",
            "start:files/1",
            "abandon:intro/2",
        ]);
    });

    it("keeps each level's pending end apart", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.beginVisit(visit({ stage: "Files", level: 1 }));
        world.funnel.endVisit();
        world.funnel.beginVisit(visit());
        world.runDeferred();
        expect(world.events.map(event => `${event.kind}:${event.stage}/${event.level}`)).toEqual([
            "start:intro/2",
            "start:files/1",
            "abandon:files/1",
        ]);
    });

    it("does not count the moments between leaving a level and the end being settled", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.advance(10);
        world.funnel.endVisit();
        world.advance(4);
        world.runDeferred();
        expect(world.events.at(-1)).toMatchObject({ kind: "abandon", seconds: 10 });
    });

    it("starts the wait over when a visit that came back ends again", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.runOldestDeferred(); // the first end's timer: no longer the end that is pending
        expect(world.kinds()).toEqual(["start"]);
        world.runDeferred();
        expect(world.kinds()).toEqual(["start", "abandon"]);
    });

    it("finishes a pending end before the page goes away", () => {
        const world = harness();
        world.funnel.beginVisit(visit());
        world.funnel.endVisit();
        world.funnel.checkpoint(); // pagehide arrives before the deferred task could run
        expect(world.kinds()).toEqual(["start", "abandon"]);
        world.runDeferred();
        expect(world.kinds()).toEqual(["start", "abandon"]);
    });
});

/** jsdom's Blob has no `text()`, but it has FileReader. */
function readBlob(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blob);
    });
}

describe("batching", () => {
    const sample = (index: number): FunnelEvent => ({
        kind: "abandon",
        stage: "archaeology",
        level: 4,
        lang: "de",
        mode: "terminal",
        course: "advanced",
        seconds: 1234 + index,
        commands: 45,
        failed: 12,
        hints: 1,
        step: 2,
        supersedes: 1,
        supersededStep: 1,
    });

    it("wraps events in the versioned envelope the Worker expects", () => {
        expect(JSON.parse(encodeBatches([sample(0)])[0]!)).toEqual({ v: 1, events: [sample(0)] });
    });

    it("splits by count and by size, so no request is refused for being too big", () => {
        const events = Array.from({ length: 45 }, (_, index) => sample(index));
        const bodies = encodeBatches(events);
        expect(bodies.length).toBeGreaterThanOrEqual(3);
        for (const body of bodies) {
            const parsed = JSON.parse(body) as { events: FunnelEvent[] };
            expect(parsed.events.length).toBeLessThanOrEqual(MAX_EVENTS_PER_REQUEST);
            expect(new TextEncoder().encode(body).byteLength).toBeLessThanOrEqual(MAX_REQUEST_BYTES);
        }
        expect(bodies.flatMap(body => (JSON.parse(body) as { events: FunnelEvent[] }).events)).toEqual(events);
    });

    function queueWorld({ beaconAccepts = true, hasBeacon = true } = {}) {
        const beacons: Array<{ url: string; data: Blob }> = [];
        const posts: Array<{ url: string; body: string }> = [];
        let pending: (() => void) | null = null;
        const network = { online: true };
        const queue = new FunnelQueue(
            "https://accounts.example/v1/telemetry",
            {
                beacon: hasBeacon
                    ? (url, data) => {
                          beacons.push({ url, data });
                          return beaconAccepts;
                      }
                    : null,
                post: (url, body) => {
                    posts.push({ url, body });
                    return Promise.reject(new Error("offline"));
                },
            },
            {
                set: (task, ms) => {
                    expect(ms).toBe(FLUSH_DELAY_MS);
                    pending = task;
                    return 1;
                },
                clear: () => {
                    pending = null;
                },
            },
            () => network.online,
        );
        return { queue, beacons, posts, network, tick: () => pending?.() };
    }

    it("holds events while the browser is offline and sends them once it is back", () => {
        const world = queueWorld();
        world.network.online = false;
        world.queue.push(sample(0));
        world.tick();
        world.queue.push(sample(1));
        world.queue.flush(true);
        expect(world.posts).toEqual([]);
        expect(world.beacons).toEqual([]);

        world.network.online = true;
        world.queue.flush(false);
        expect(world.posts).toHaveLength(1);
        expect(JSON.parse(world.posts[0]!.body)).toEqual({ v: 1, events: [sample(0), sample(1)] });
    });

    it("keeps only the most recent events while offline, so a long trip cannot grow it without bound", () => {
        const world = queueWorld();
        world.network.online = false;
        const events = Array.from({ length: MAX_HELD_EVENTS + 15 }, (_, index) => sample(index));
        for (const event of events) world.queue.push(event);
        expect(world.posts).toEqual([]);

        world.network.online = true;
        world.queue.flush(false);
        const sent = world.posts.flatMap(post => (JSON.parse(post.body) as { events: FunnelEvent[] }).events);
        expect(sent).toEqual(events.slice(-MAX_HELD_EVENTS));
    });

    it("sends with a keepalive fetch after a short pause, and swallows its failure", async () => {
        const world = queueWorld();
        world.queue.push(sample(0));
        world.queue.push(sample(1));
        expect(world.posts).toEqual([]);
        world.tick();
        expect(world.posts).toHaveLength(1);
        expect(JSON.parse(world.posts[0]!.body)).toEqual({ v: 1, events: [sample(0), sample(1)] });
        // The rejected fetch must not surface as an unhandled rejection.
        await new Promise(resolve => setTimeout(resolve, 0));
    });

    it("sends a full batch straight away", () => {
        const world = queueWorld();
        for (let index = 0; index < MAX_EVENTS_PER_REQUEST; index++) world.queue.push(sample(index));
        expect(world.posts).toHaveLength(1);
    });

    it("uses the beacon when the page is going away, as text/plain so there is no preflight", async () => {
        const world = queueWorld();
        world.queue.push(sample(0));
        world.queue.flush(true);
        expect(world.posts).toEqual([]);
        expect(world.beacons).toHaveLength(1);
        expect(world.beacons[0]!.url).toBe("https://accounts.example/v1/telemetry");
        expect(world.beacons[0]!.data.type).toBe("text/plain");
        expect(JSON.parse(await readBlob(world.beacons[0]!.data))).toEqual({ v: 1, events: [sample(0)] });
        // Nothing left over for the timer to send twice.
        world.tick();
        expect(world.posts).toEqual([]);
    });

    it("falls back to fetch when the beacon is refused or missing", () => {
        const refused = queueWorld({ beaconAccepts: false });
        refused.queue.push(sample(0));
        refused.queue.flush(true);
        expect(refused.posts).toHaveLength(1);

        const missing = queueWorld({ hasBeacon: false });
        missing.queue.push(sample(0));
        missing.queue.flush(true);
        expect(missing.posts).toHaveLength(1);
    });

    it("never throws, whatever the transport does", () => {
        const queue = new FunnelQueue(
            "https://accounts.example/v1/telemetry",
            {
                beacon: () => {
                    throw new TypeError("beacon blocked");
                },
                post: () => {
                    throw new TypeError("fetch blocked");
                },
            },
            { set: () => 1, clear: () => undefined },
        );
        queue.push(sample(0));
        expect(() => queue.flush(true)).not.toThrow();
        expect(() => queue.flush(false)).not.toThrow();
    });
});
