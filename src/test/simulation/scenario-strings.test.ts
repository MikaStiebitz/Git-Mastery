import { describe, expect, it } from "vitest";
import { translations } from "~/translations";
import { SCENARIOS } from "~/simulation/scenarios";
import { missingStrings } from "./sim-test-utils";

describe("simulation cases", () => {
    it("have unique ids and consecutive numbers", () => {
        expect(new Set(SCENARIOS.map(s => s.id)).size).toBe(SCENARIOS.length);
        expect(SCENARIOS.map(s => s.number)).toEqual(SCENARIOS.map((_, i) => i + 1));
    });

    for (const scenario of SCENARIOS) {
        describe(scenario.id, () => {
            it("gives every reaction, event, mark, failure, goal and question its own id", () => {
                const ids = [
                    ...scenario.reactions.map(r => r.id),
                    ...(scenario.interrupts ?? []).map(i => i.id),
                    ...(scenario.marks ?? []).map(m => m.id),
                    ...scenario.failures.map(f => f.id),
                ];
                expect(new Set(ids).size).toBe(ids.length);
                expect(new Set(scenario.goals.map(g => g.id)).size).toBe(scenario.goals.length);
                expect(new Set(scenario.questions.map(q => q.id)).size).toBe(scenario.questions.length);
                expect(new Set(scenario.hints.map(h => h.key)).size).toBe(scenario.hints.length);
            });

            it("names only teammates it introduces", () => {
                const lines = [
                    ...scenario.intro,
                    ...scenario.reactions.flatMap(r => r.lines),
                    ...(scenario.interrupts ?? []).flatMap(i => i.lines),
                    ...scenario.failures.flatMap(f => f.lines),
                    ...scenario.outro,
                    ...scenario.questions.flatMap(q => q.answer),
                ];
                for (const line of lines.filter(l => l.from === "teammate")) {
                    expect(line.who && scenario.teammates?.[line.who], line.key).toBeTruthy();
                }
            });

            for (const lang of Object.keys(translations) as (keyof typeof translations)[]) {
                it(`has every line in ${lang}, with its placeholders filled`, () => {
                    expect(missingStrings(scenario, lang)).toEqual([]);
                });
            }
        });
    }
});
