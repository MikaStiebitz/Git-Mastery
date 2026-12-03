import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * The level funnel wired to a real (jsdom) browser: the singleton's gating, the page-lifecycle
 * listeners, sessionStorage across a reload, and the exact requests that leave the page. The pure
 * rules are covered in levelTelemetry.test.ts; this file checks they are hooked up.
 */

const API = "https://accounts.example.workers.dev";

vi.mock("~/lib/accountApi", () => ({ ACCOUNT_API_URL: "https://accounts.example.workers.dev" }));

let visibility: DocumentVisibilityState = "visible";
const beacon = vi.fn((_url: string, _data: Blob) => true);
const fetchMock = vi.fn((_url: string, _init: RequestInit) => Promise.resolve({ ok: true }));

/** A fresh copy of the module: what a page load gets. sessionStorage survives, like a reload. */
async function load() {
    vi.resetModules();
    return import("~/lib/levelTelemetry");
}

function readBlob(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blob);
    });
}

async function beaconEvents(): Promise<Array<Record<string, unknown>>> {
    const all: Array<Record<string, unknown>> = [];
    for (const [, data] of beacon.mock.calls) {
        all.push(...(JSON.parse(await readBlob(data)) as { events: Array<Record<string, unknown>> }).events);
    }
    return all;
}

function setVisibility(state: DocumentVisibilityState) {
    visibility = state;
    document.dispatchEvent(new Event("visibilitychange"));
}

const level = { stage: "Intro", level: 1, completedAtStart: false, firstUnmetStep: () => 0 };

beforeEach(() => {
    visibility = "visible";
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: beacon });
    Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: null });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: undefined });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("NODE_ENV", "production");
    localStorage.clear();
    sessionStorage.clear();
    // jsdom serves the page from localhost, so the developer opt-in stands in for the real site.
    localStorage.setItem("gitgud-funnel-dev", "1");
    beacon.mockClear();
    fetchMock.mockClear();
});

afterEach(() => {
    // Each test's module copy leaves its listeners on the shared jsdom document. Let them report
    // whatever they still hold now, so it is cleared before the next test instead of landing in it.
    window.dispatchEvent(new Event("pagehide"));
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
});

describe("the browser tracker", () => {
    it("beacons the batch as text/plain to the Worker when the tab is hidden", async () => {
        const { getLevelFunnel } = await load();
        const funnel = getLevelFunnel();
        expect(funnel).not.toBeNull();

        funnel!.setContext({ lang: "de", mode: "visual", course: "beginner" });
        funnel!.beginVisit(level);
        setVisibility("hidden");

        expect(beacon).toHaveBeenCalledOnce();
        expect(beacon.mock.calls[0]![0]).toBe(`${API}/v1/telemetry`);
        expect(beacon.mock.calls[0]![1].type).toBe("text/plain");
        expect(await beaconEvents()).toEqual([
            { kind: "start", stage: "intro", level: 1, lang: "de", mode: "visual", course: "beginner" },
            expect.objectContaining({ kind: "abandon", stage: "intro", level: 1, step: 0, supersedes: 0 }),
        ]);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("sends with a keepalive, credential-free, no-cors fetch after a pause while the page stays open", async () => {
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        const { getLevelFunnel, FLUSH_DELAY_MS } = await load();
        getLevelFunnel()!.beginVisit(level);
        expect(fetchMock).not.toHaveBeenCalled();

        vi.advanceTimersByTime(FLUSH_DELAY_MS);
        expect(fetchMock).toHaveBeenCalledOnce();
        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe(`${API}/v1/telemetry`);
        expect(init).toMatchObject({
            method: "POST",
            keepalive: true,
            mode: "no-cors",
            credentials: "omit",
            headers: { "Content-Type": "text/plain" },
        });
        expect(JSON.parse(init.body as string)).toEqual({
            v: 1,
            events: [{ kind: "start", stage: "intro", level: 1, lang: "en", mode: "terminal", course: "beginner" }],
        });
    });

    it("continues the attempt across a reload instead of starting it again", async () => {
        const first = await load();
        first.getLevelFunnel()!.beginVisit(level);
        window.dispatchEvent(new Event("pagehide"));

        const second = await load();
        second.getLevelFunnel()!.beginVisit(level);
        second.getLevelFunnel()!.complete(3);
        setVisibility("hidden");

        const kinds = (await beaconEvents()).map(event => event.kind);
        expect(kinds).toEqual(["start", "abandon", "complete"]);
    });

    it("is never created when the browser sends Global Privacy Control", async () => {
        Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
        const { getLevelFunnel, noteLevelCommand } = await load();
        expect(getLevelFunnel()).toBeNull();
        noteLevelCommand("Intro", 1);
        setVisibility("hidden");
        expect(beacon).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("is never created when the browser sends Do Not Track", async () => {
        Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: "1" });
        const { getLevelFunnel } = await load();
        expect(getLevelFunnel()).toBeNull();
    });

    it("stays off on a local build unless the developer opted in", async () => {
        localStorage.removeItem("gitgud-funnel-dev");
        const { getLevelFunnel } = await load();
        expect(getLevelFunnel()).toBeNull();
    });

    it("stays off in a development build even on the real host name", async () => {
        vi.stubEnv("NODE_ENV", "development");
        localStorage.removeItem("gitgud-funnel-dev");
        const { readTelemetryEnvironment, telemetryAllowed } = await load();
        const environment = readTelemetryEnvironment()!;
        expect(telemetryAllowed({ ...environment, hostname: "gitmastery.me" })).toBe(false);
    });
});
