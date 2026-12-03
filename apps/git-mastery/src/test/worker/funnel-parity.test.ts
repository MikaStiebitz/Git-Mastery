import { describe, it, expect } from "vitest";

import { allStages } from "~/levels";
import { LANGUAGES } from "~/lib/languages";
import { difficulties } from "~/config/difficulties";
import {
    AttemptStore,
    LevelFunnel,
    MAX_EVENTS_PER_REQUEST,
    MAX_REQUEST_BYTES,
    encodeBatches,
    type FunnelEvent,
} from "~/lib/levelTelemetry";
import {
    FUNNEL_LANGUAGES,
    FUNNEL_SCHEMA_VERSION,
    MAX_TELEMETRY_BODY_BYTES,
    MAX_TELEMETRY_EVENTS,
    OTHER,
    validateFunnelBatch,
} from "../../../../../worker/src/funnelEvents";

/**
 * The browser and the Worker each hold half of the level funnel's contract, and a drift between
 * them fails silently: the Worker drops what it does not accept and the beacon never reads the 400.
 * So the real client builds the events here and the real Worker validator judges them.
 */

function playEveryKind(stage: string, level: number): FunnelEvent[] {
    const events: FunnelEvent[] = [];
    const store = new AttemptStore(null);
    let now = 0;
    const funnel = new LevelFunnel({
        now: () => now,
        isVisible: () => true,
        defer: task => task(),
        emit: event => events.push(event),
        store,
    });
    funnel.setContext({ lang: "fa", mode: "visual", course: "advanced" });
    funnel.beginVisit({ stage, level, completedAtStart: false, firstUnmetStep: () => 1 });
    now += 61_000;
    funnel.noteCommand(stage, level);
    funnel.noteMistake(stage, level);
    funnel.noteHintsOpened();
    funnel.noteReset();
    funnel.checkpoint();
    funnel.noteCommand(stage, level);
    funnel.complete(2);
    return events;
}

describe("the level funnel's wire contract", () => {
    it("is accepted in full by the Worker, for every kind of event", () => {
        const events = playEveryKind("Rebase", 3);
        expect(events.map(event => event.kind)).toEqual(["start", "hint", "reset", "abandon", "complete"]);

        const [body] = encodeBatches(events);
        const parsed = validateFunnelBatch(JSON.parse(body!));
        expect(parsed?.dropped).toBe(0);
        expect(parsed?.events).toHaveLength(events.length);

        // Every field the client sent survives validation unchanged.
        parsed!.events.forEach((accepted, index) => expect(accepted).toMatchObject(events[index]!));
        expect(parsed!.events.at(-1)).toMatchObject({ kind: "complete", supersedes: 1, supersededStep: 1, stars: 2 });
    });

    it("speaks the same schema version and stays within the Worker's limits", () => {
        expect(JSON.parse(encodeBatches(playEveryKind("Intro", 1))[0]!).v).toBe(FUNNEL_SCHEMA_VERSION);
        expect(MAX_EVENTS_PER_REQUEST).toBeLessThanOrEqual(MAX_TELEMETRY_EVENTS);
        expect(MAX_REQUEST_BYTES).toBeLessThanOrEqual(MAX_TELEMETRY_BODY_BYTES);
    });

    // A level the Worker refuses would vanish from the report without anyone noticing.
    it("covers every level the game has", () => {
        const refused: string[] = [];
        for (const [stageKey, stage] of Object.entries(allStages)) {
            for (const level of Object.keys(stage.levels).map(Number)) {
                const [body] = encodeBatches(playEveryKind(stageKey, level));
                if (validateFunnelBatch(JSON.parse(body!))?.dropped !== 0) refused.push(`${stageKey}/${level}`);
            }
        }
        expect(refused).toEqual([]);
    });

    it("knows every language and course the game offers, so none is folded into 'other'", () => {
        for (const { code } of LANGUAGES) expect(FUNNEL_LANGUAGES as readonly string[]).toContain(code);

        for (const { id } of difficulties) {
            const event = { kind: "start", stage: "intro", level: 1, lang: "en", mode: "terminal", course: id };
            const parsed = validateFunnelBatch({ v: FUNNEL_SCHEMA_VERSION, events: [event] });
            expect(parsed?.events[0]?.course, id).not.toBe(OTHER);
        }
    });
});
