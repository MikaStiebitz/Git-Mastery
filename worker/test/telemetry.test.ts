import { describe, expect, it, vi } from "vitest";

import worker from "../src/index";
import {
    FUNNEL_SCHEMA_VERSION,
    MAX_TELEMETRY_BODY_BYTES,
    MAX_TELEMETRY_EVENTS,
    toDataPoint,
    validateFunnelBatch,
    validateFunnelEvent,
} from "../src/funnelEvents";
import { handleTelemetry } from "../src/telemetry";
import type { Env } from "../src/types";

/**
 * The level funnel endpoint. It is anonymous, unauthenticated and writes to a dataset the whole
 * account's quota depends on, so what it refuses matters as much as what it records: nothing that
 * is not a known level, nothing that could identify a player, and nothing from a page that is not
 * the game.
 */

const DEPLOYED = "https://gitmastery-accounts.workers.dev/v1/telemetry";
const LOCAL = "http://localhost:8787/v1/telemetry";
const SITE = "https://gitmastery.me";

interface FakeDataset {
    writeDataPoint: ReturnType<typeof vi.fn>;
}

/** An Env with a recording dataset; `bound: false` leaves the binding out entirely. */
function makeEnv(
    overrides: Partial<Env> = {},
    { dataset = { writeDataPoint: vi.fn() } as FakeDataset, bound = true } = {},
): { env: Env; dataset: FakeDataset } {
    const env = {
        ALLOWED_ORIGINS: "https://gitmastery.me,https://www.gitmastery.me",
        SESSION_TTL_DAYS: "90",
        LEVEL_FUNNEL: bound ? (dataset as unknown as AnalyticsEngineDataset) : undefined,
        ...overrides,
    } as Env;
    return { env, dataset };
}

const event = (overrides: Record<string, unknown> = {}) => ({
    kind: "start",
    stage: "intro",
    level: 1,
    lang: "de",
    mode: "terminal",
    course: "beginner",
    ...overrides,
});

function post(
    body: unknown,
    {
        url = DEPLOYED,
        origin = SITE as string | null,
        contentType = "text/plain;charset=UTF-8" as string | null,
        headers = {} as Record<string, string>,
    } = {},
): Request {
    const all: Record<string, string> = { ...headers };
    if (origin !== null) all.Origin = origin;
    if (contentType !== null) all["Content-Type"] = contentType;
    const request = new Request(url, {
        method: "POST",
        headers: all,
        body: typeof body === "string" ? body : JSON.stringify(body),
    });
    // A string body gets a text/plain Content-Type by default; take it away to test a request
    // that genuinely has none.
    if (contentType === null) request.headers.delete("Content-Type");
    return request;
}

const batch = (...events: unknown[]) => ({ v: FUNNEL_SCHEMA_VERSION, events });

describe("validating one event", () => {
    it("accepts a known level and fills defaults for the counters it did not send", () => {
        expect(validateFunnelEvent(event())).toEqual({
            kind: "start",
            stage: "intro",
            level: 1,
            lang: "de",
            mode: "terminal",
            course: "beginner",
            seconds: 0,
            commands: 0,
            failed: 0,
            hints: 0,
            step: -1,
            stars: 0,
            supersedes: 0,
            supersededStep: -1,
        });
    });

    it("refuses levels the catalog does not know, including capitalised stage keys", () => {
        expect(validateFunnelEvent(event({ stage: "intro", level: 99 }))).toBeNull();
        expect(validateFunnelEvent(event({ stage: "Intro" }))).toBeNull();
        expect(validateFunnelEvent(event({ stage: "nowhere" }))).toBeNull();
        expect(validateFunnelEvent(event({ stage: "__proto__" }))).toBeNull();
        expect(validateFunnelEvent(event({ level: "1" }))).toBeNull();
        expect(validateFunnelEvent(event({ level: 1.5 }))).toBeNull();
    });

    it("refuses kinds, modes and shapes outside the fixed vocabulary", () => {
        expect(validateFunnelEvent(event({ kind: "purchase" }))).toBeNull();
        expect(validateFunnelEvent(event({ kind: "toString" }))).toBeNull();
        expect(validateFunnelEvent(event({ mode: "vr" }))).toBeNull();
        expect(validateFunnelEvent(null)).toBeNull();
        expect(validateFunnelEvent([event()])).toBeNull();
        expect(validateFunnelEvent("start")).toBeNull();
    });

    // A language or course added to the game before the Worker hears of it is still counted, but
    // never stored as free text.
    it("folds an unknown but well-formed language or course into 'other', and refuses the rest", () => {
        expect(validateFunnelEvent(event({ lang: "fr" }))?.lang).toBe("other");
        expect(validateFunnelEvent(event({ course: "expert" }))?.course).toBe("other");
        expect(validateFunnelEvent(event({ lang: "de-DE" }))).toBeNull();
        expect(validateFunnelEvent(event({ lang: "<script>" }))).toBeNull();
        expect(validateFunnelEvent(event({ lang: 7 }))).toBeNull();
        expect(validateFunnelEvent(event({ course: "x".repeat(40) }))).toBeNull();
    });

    it("clamps counters to sane ranges and rounds them", () => {
        const parsed = validateFunnelEvent(
            event({ kind: "abandon", seconds: 1e9, commands: -4, failed: 12.6, hints: 9, step: 500 }),
        );
        expect(parsed).toMatchObject({ seconds: 14_400, commands: 0, failed: 13, hints: 1, step: 63 });
    });

    it("refuses a counter that is not a finite number rather than guessing", () => {
        expect(validateFunnelEvent(event({ kind: "abandon", seconds: "5" }))).toBeNull();
        expect(validateFunnelEvent(event({ kind: "abandon", commands: null }))).toBeNull();
        expect(validateFunnelEvent(event({ kind: "abandon", step: true }))).toBeNull();
    });

    /**
     * A forged `start` that claims to supersede an abandon would quietly subtract a real player's
     * abandon from the report, so fields that only mean something for one kind are reset on the
     * others.
     */
    it("keeps each field to the kinds it belongs to", () => {
        expect(
            validateFunnelEvent(event({ kind: "start", stars: 3, supersedes: 1, supersededStep: 2, step: 4 })),
        ).toMatchObject({ stars: 0, supersedes: 0, supersededStep: -1, step: -1 });
        expect(validateFunnelEvent(event({ kind: "hint", stars: 3, supersedes: 1 }))).toMatchObject({
            stars: 0,
            supersedes: 0,
        });
        expect(
            validateFunnelEvent(event({ kind: "complete", stars: 9, step: 2, supersedes: 1, supersededStep: 1 })),
        ).toMatchObject({ stars: 3, step: -1, supersedes: 1, supersededStep: 1 });
        expect(validateFunnelEvent(event({ kind: "abandon", supersedes: 0, supersededStep: 3 }))).toMatchObject({
            supersedes: 0,
            supersededStep: -1,
        });
    });
});

describe("validating a batch", () => {
    it("needs the current schema version and a non-empty, bounded event list", () => {
        expect(validateFunnelBatch(batch(event()))?.events).toHaveLength(1);
        expect(validateFunnelBatch({ events: [event()] })).toBeNull();
        expect(validateFunnelBatch({ v: 2, events: [event()] })).toBeNull();
        expect(validateFunnelBatch(batch())).toBeNull();
        expect(validateFunnelBatch({ v: 1, events: "start" })).toBeNull();
        expect(
            validateFunnelBatch(batch(...Array.from({ length: MAX_TELEMETRY_EVENTS + 1 }, () => event()))),
        ).toBeNull();
        expect(
            validateFunnelBatch(batch(...Array.from({ length: MAX_TELEMETRY_EVENTS }, () => event())))?.events,
        ).toHaveLength(MAX_TELEMETRY_EVENTS);
    });

    it("drops the events it cannot use and keeps the rest", () => {
        const parsed = validateFunnelBatch(batch(event(), event({ level: 99 }), event({ kind: "hint" })));
        expect(parsed?.events.map(entry => entry.kind)).toEqual(["start", "hint"]);
        expect(parsed?.dropped).toBe(1);
    });

    it("is malformed when nothing in it is usable", () => {
        expect(validateFunnelBatch(batch(event({ level: 99 }), event({ kind: "nope" })))).toBeNull();
    });
});

describe("the data point", () => {
    it("is indexed by level and carries only the documented columns", () => {
        const parsed = validateFunnelEvent(
            event({
                kind: "abandon",
                stage: "rebase",
                level: 3,
                lang: "fa",
                mode: "visual",
                course: "pro",
                seconds: 312,
                commands: 14,
                failed: 5,
                hints: 1,
                step: 2,
                supersedes: 1,
                supersededStep: 1,
            }),
        );
        expect(parsed).not.toBeNull();
        expect(toDataPoint(parsed!)).toEqual({
            indexes: ["rebase/3"],
            blobs: ["abandon", "rebase", "3", "fa", "visual", "pro"],
            doubles: [312, 14, 5, 1, 2, 0, 1, 1, FUNNEL_SCHEMA_VERSION],
        });
    });
});

describe("POST /v1/telemetry", () => {
    it("writes one data point per event and answers 204", async () => {
        const { env, dataset } = makeEnv();
        const response = await handleTelemetry(
            post(batch(event(), event({ kind: "hint", seconds: 40, commands: 3, failed: 1, step: 0 }))),
            env,
        );

        expect(response.status).toBe(204);
        expect(response.headers.get("Access-Control-Allow-Origin")).toBe(SITE);
        expect(dataset.writeDataPoint).toHaveBeenCalledTimes(2);
        expect(dataset.writeDataPoint.mock.calls[1]![0]).toEqual({
            indexes: ["intro/1"],
            blobs: ["hint", "intro", "1", "de", "terminal", "beginner"],
            doubles: [40, 3, 1, 0, 0, 0, 0, -1, FUNNEL_SCHEMA_VERSION],
        });
    });

    // Nothing that identifies a person or a device reaches the dataset, whatever the request carried.
    it("stores no IP, user agent, cookie or session, even when the request has them", async () => {
        const { env, dataset } = makeEnv();
        await handleTelemetry(
            post(batch(event({ sessionId: "abc-123", userId: 42 })), {
                headers: {
                    "CF-Connecting-IP": "203.0.113.7",
                    "User-Agent": "Mozilla/5.0 (Unique Fingerprint)",
                    Cookie: "sid=secret",
                    Authorization: "Bearer token-value",
                },
            }),
            env,
        );
        const written = JSON.stringify(dataset.writeDataPoint.mock.calls);
        for (const needle of ["203.0.113.7", "Fingerprint", "secret", "token-value", "abc-123", "42"]) {
            expect(written).not.toContain(needle);
        }
    });

    it("accepts the beacon's text/plain and a fetch's application/json", async () => {
        for (const contentType of ["text/plain", "text/plain;charset=UTF-8", "application/json"]) {
            const { env, dataset } = makeEnv();
            const response = await handleTelemetry(post(batch(event()), { contentType }), env);
            expect(response.status, contentType).toBe(204);
            expect(dataset.writeDataPoint, contentType).toHaveBeenCalledOnce();
        }
    });

    it("refuses other content types, which a form on another site could send", async () => {
        for (const contentType of ["application/x-www-form-urlencoded", "multipart/form-data; boundary=x", null]) {
            const { env, dataset } = makeEnv();
            const response = await handleTelemetry(post(batch(event()), { contentType }), env);
            expect(response.status, String(contentType)).toBe(415);
            expect(dataset.writeDataPoint).not.toHaveBeenCalled();
        }
    });

    it("refuses a page that is not the game", async () => {
        for (const origin of ["https://evil.com", "https://gitmastery.me.evil.com", "http://gitmastery.me", "null"]) {
            const { env, dataset } = makeEnv();
            const response = await handleTelemetry(post(batch(event()), { origin }), env);
            expect(response.status, origin).toBe(403);
            expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
            expect(dataset.writeDataPoint).not.toHaveBeenCalled();
        }
    });

    it("applies the same localhost rule as the rest of the API", async () => {
        const deployed = makeEnv();
        expect(
            (await handleTelemetry(post(batch(event()), { origin: "http://localhost:3000" }), deployed.env)).status,
        ).toBe(403);

        const local = makeEnv();
        const response = await handleTelemetry(
            post(batch(event()), { url: LOCAL, origin: "http://localhost:3000" }),
            local.env,
        );
        expect(response.status).toBe(204);
        expect(local.dataset.writeDataPoint).toHaveBeenCalledOnce();
    });

    it("accepts a request with no Origin at all, as a server-side or curl client sends", async () => {
        const { env, dataset } = makeEnv();
        expect((await handleTelemetry(post(batch(event()), { origin: null }), env)).status).toBe(204);
        expect(dataset.writeDataPoint).toHaveBeenCalledOnce();
    });

    it("does nothing, successfully, when the dataset is not bound", async () => {
        const { env } = makeEnv({}, { bound: false });
        const response = await handleTelemetry(post("not even json"), env);
        expect(response.status).toBe(204);
    });

    it("refuses an oversized body by its declared length, before reading it", async () => {
        const { env, dataset } = makeEnv();
        const request = post(batch(event()), { headers: { "Content-Length": String(MAX_TELEMETRY_BODY_BYTES + 1) } });
        const response = await handleTelemetry(request, env);
        expect(response.status).toBe(413);
        expect(request.bodyUsed).toBe(false);
        expect(dataset.writeDataPoint).not.toHaveBeenCalled();
    });

    it("refuses an oversized body that did not declare its length", async () => {
        const { env, dataset } = makeEnv();
        const padding = "x".repeat(MAX_TELEMETRY_BODY_BYTES);
        const stream = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(new TextEncoder().encode(JSON.stringify({ ...batch(event()), padding })));
                controller.close();
            },
        });
        const request = new Request(DEPLOYED, {
            method: "POST",
            headers: { Origin: SITE, "Content-Type": "text/plain" },
            body: stream,
            duplex: "half",
        } as RequestInit);
        const response = await handleTelemetry(request, env);
        expect(response.status).toBe(413);
        expect(dataset.writeDataPoint).not.toHaveBeenCalled();
    });

    it("answers 400 to anything malformed and writes nothing", async () => {
        for (const body of [
            "{not json",
            "[]",
            "null",
            JSON.stringify({ v: 1 }),
            JSON.stringify(batch()),
            JSON.stringify(batch(event({ stage: "intro", level: 99 }))),
            JSON.stringify(batch(...Array.from({ length: MAX_TELEMETRY_EVENTS + 1 }, () => event()))),
        ]) {
            const { env, dataset } = makeEnv();
            const response = await handleTelemetry(post(body), env);
            expect(response.status, body.slice(0, 40)).toBe(400);
            expect(dataset.writeDataPoint).not.toHaveBeenCalled();
        }
    });

    it("is rate limited per IP when the limiter says so, and fails open when the limiter breaks", async () => {
        const limited = makeEnv({
            RL_TELEMETRY_IP: { limit: vi.fn().mockResolvedValue({ success: false }) } as unknown as RateLimit,
        });
        const response = await handleTelemetry(post(batch(event())), limited.env);
        expect(response.status).toBe(429);
        expect(response.headers.get("Retry-After")).toBe("60");
        expect(limited.dataset.writeDataPoint).not.toHaveBeenCalled();

        const broken = makeEnv({
            RL_TELEMETRY_IP: { limit: vi.fn().mockRejectedValue(new Error("down")) } as unknown as RateLimit,
        });
        expect((await handleTelemetry(post(batch(event())), broken.env)).status).toBe(204);
        expect(broken.dataset.writeDataPoint).toHaveBeenCalledOnce();
    });

    // Each event becomes its own data point, and the data points are what the daily quota counts.
    // A limiter counting requests would let one script send twenty times its budget.
    it("spends the per-IP budget per data point, not per request", async () => {
        let budget = 5;
        const limit = vi.fn(async () => ({ success: budget-- > 0 }));
        const { env, dataset } = makeEnv({ RL_TELEMETRY_IP: { limit } as unknown as RateLimit });
        const headers = { "CF-Connecting-IP": "203.0.113.7" };

        // Two valid events and one for a level that does not exist: only the two are written or counted.
        const first = post(batch(event(), event({ kind: "hint" }), event({ level: 99 })), { headers });
        expect((await handleTelemetry(first, env)).status).toBe(204);
        expect(limit).toHaveBeenCalledTimes(2);
        expect(limit).toHaveBeenCalledWith({ key: "telemetry:ip:203.0.113.7" });
        expect(dataset.writeDataPoint).toHaveBeenCalledTimes(2);

        // Four more do not fit in the three left: refused whole, and it stops asking at the first no.
        const second = post(batch(event(), event(), event(), event()), { headers });
        const refused = await handleTelemetry(second, env);
        expect(refused.status).toBe(429);
        expect(refused.headers.get("Retry-After")).toBe("60");
        expect(limit).toHaveBeenCalledTimes(6);
        expect(dataset.writeDataPoint).toHaveBeenCalledTimes(2);
    });

    it("spends no budget on a request it refuses as malformed", async () => {
        const limit = vi.fn(async () => ({ success: true }));
        const { env } = makeEnv({ RL_TELEMETRY_IP: { limit } as unknown as RateLimit });
        expect((await handleTelemetry(post("{not json"), env)).status).toBe(400);
        expect((await handleTelemetry(post(batch(event({ level: 99 }))), env)).status).toBe(400);
        expect(limit).not.toHaveBeenCalled();
    });

    it("never lets a failing write surface", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const dataset = {
            writeDataPoint: vi.fn(() => {
                throw new Error("analytics engine unavailable");
            }),
        };
        const { env } = makeEnv({}, { dataset });
        const response = await handleTelemetry(post(batch(event(), event({ kind: "hint" }))), env);
        expect(response.status).toBe(204);
        expect(dataset.writeDataPoint).toHaveBeenCalledTimes(2);
        // Logged once for the request, not once per event, and without the request in it.
        expect(log).toHaveBeenCalledOnce();
        expect(JSON.stringify(log.mock.calls)).not.toContain("intro");
        log.mockRestore();
    });

    // Telemetry has no secret to protect, so a Worker that has not been given its pepper (a fresh
    // deploy, a local run without .dev.vars) must still accept it rather than 500.
    it("is routed before the pepper check", async () => {
        const { env, dataset } = makeEnv({ PASSWORD_PEPPER: undefined });
        const response = await worker.fetch(post(batch(event())), env);
        expect(response.status).toBe(204);
        expect(dataset.writeDataPoint).toHaveBeenCalledOnce();
    });

    it("only answers POST", async () => {
        const { env } = makeEnv({ PASSWORD_PEPPER: "a-long-enough-local-test-pepper" });
        const response = await worker.fetch(new Request(DEPLOYED, { method: "GET", headers: { Origin: SITE } }), env);
        expect(response.status).not.toBe(204);
    });
});
