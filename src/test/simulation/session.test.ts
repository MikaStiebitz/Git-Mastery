import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProgressManager } from "~/models/ProgressManager";
import { SimulationSession } from "~/simulation/session";
import { loadSimProgress, recordSimResult, SIM_PROGRESS_KEY } from "~/simulation/progress";
import { SCENARIOS } from "~/simulation/scenarios";
import { solutionCommand, type Scenario, type SimEvent, type SimState } from "~/simulation/types";
import sitemap from "~/app/sitemap";
import { play, said } from "./sim-test-utils";

/**
 * The session's rules, on a tiny made-up case where every rule has exactly one thing to show.
 * The real cases have their own tests; these pin down what they all rely on.
 */

const branchExists = (name: string) => (state: SimState) => !!state.repo.getBranchHeads()[name];
const onMain = (state: SimState) => state.repo.getCurrentBranch() === "main";

function makeCase(overrides: Partial<Scenario> = {}): Scenario {
    return {
        id: "test-case",
        number: 99,
        difficulty: "beginner",
        colleague: { name: "Testa", roleKey: "sim.role.frontend", initials: "TE" },
        teammates: { jo: { name: "Jo", roleKey: "sim.role.techLead", initials: "JO" } },
        repoName: "test-repo",
        titleKey: "t.title",
        teaserKey: "t.teaser",
        topics: ["git branch"],
        setup: b => {
            b.init({ user: "Testa", repo: "test-repo" });
            b.fact("first", b.commit("Initial commit", { author: "Testa", files: { "README.md": "# test\n" } }));
            b.publish();
        },
        intro: [{ from: "colleague", key: "t.intro" }],
        questions: [{ id: "q1", askKey: "t.q1", answer: [{ from: "colleague", key: "t.a1" }] }],
        hints: [{ key: "t.hintA", when: state => !branchExists("a")(state) }, { key: "t.hintB" }],
        goals: [
            { id: "a", labelKey: "t.goal.a", check: branchExists("a") },
            { id: "b", labelKey: "t.goal.b", check: branchExists("b") },
        ],
        bonus: { labelKey: "t.bonus", check: state => !state.marks.has("wandered") },
        marks: [{ id: "wandered", when: state => !onMain(state) }],
        reactions: [
            { id: "first", when: branchExists("a"), lines: [{ from: "colleague", key: "t.r.first" }] },
            { id: "second", when: branchExists("a"), lines: [{ from: "colleague", key: "t.r.second" }] },
            {
                id: "boom",
                when: () => {
                    throw new Error("a check that throws");
                },
                lines: [{ from: "colleague", key: "t.r.boom" }],
            },
        ],
        failures: [
            {
                id: "deleted-main",
                when: state => !state.repo.getBranchHeads().main,
                lines: [{ from: "colleague", key: "t.fail" }],
                explanationKey: "t.fail.why",
                rescueKey: "t.fail.rescue",
            },
        ],
        outro: [{ from: "colleague", key: "t.outro" }],
        debrief: { summaryKey: "t.summary", solution: ["git branch a", "git branch b"], tipKey: "t.tip" },
        ...overrides,
    };
}

function sitAt(scenario: Scenario): SimulationSession {
    const session = new SimulationSession(scenario, new ProgressManager());
    session.start();
    return session;
}

const types = (events: SimEvent[]) => events.map(event => event.type);

describe("judging a step", () => {
    it("solves when every goal is met, with the outro and the stars", () => {
        const session = sitAt(makeCase());
        const events = play(session, "git branch a", "git branch b");
        expect(session.status).toBe("solved");
        expect(said(events)).toContain("t.outro");
        expect(session.stars()).toEqual({ solved: true, noHints: true, bonus: true, total: 3 });
        expect(events.at(-1)?.type).toBe("solved");
    });

    it("says only the first of the comments that come true together, and never the others", () => {
        const session = sitAt(makeCase());
        const first = play(session, "git branch a");
        expect(said(first)).toContain("t.r.first");
        expect(said(first)).not.toContain("t.r.second");
        // Dropped for good: still true on the next step, still silent.
        expect(said(play(session, "git status"))).not.toContain("t.r.second");
    });

    it("treats a check that throws as not met, instead of crashing or completing", () => {
        const session = sitAt(makeCase());
        expect(() => play(session, "git branch a")).not.toThrow();
        expect(session.status).toBe("playing");
    });

    it("reports a disaster before anything else, with the command that caused it", () => {
        // The goal comes true in the very step that is a disaster: the disaster wins.
        const mainGone = (state: SimState) => !state.repo.getBranchHeads().main;
        const session = sitAt(makeCase({ goals: [{ id: "x", labelKey: "t.x", check: mainGone }] }));
        play(session, "git switch -c other");
        const events = play(session, "git branch -D main");
        expect(session.status).toBe("failed");
        expect(types(events)).toEqual(["chat", "failed"]);
        expect(session.getFailure()).toMatchObject({ id: "deleted-main", command: "git branch -D main" });
    });

    it("judges `a && b` as two steps, in order", () => {
        const session = sitAt(makeCase());
        const { events } = session.run("git branch a && git branch b");
        expect(said(events)).toEqual(["t.r.first", "t.outro"]);
        expect(session.commandCount).toBe(2);
    });

    it("stops judging once the case is over", () => {
        const session = sitAt(makeCase());
        play(session, "git branch a", "git branch b");
        expect(play(session, "git branch -D main")).toEqual([]);
        expect(session.status).toBe("solved");
        expect(session.hasHint()).toBe(false);
    });
});

describe("marks", () => {
    it("are set the first time they hold and never cleared, so the bonus remembers", () => {
        const session = sitAt(makeCase());
        play(session, "git switch -c a", "git switch main", "git branch b");
        expect(session.status).toBe("solved");
        expect(session.stars()).toMatchObject({ bonus: false, total: 2 });
    });
});

describe("events and interrupts", () => {
    it("lets an event change the world, then judges it again from the top", () => {
        const session = sitAt(
            makeCase({
                reactions: [
                    {
                        id: "jo-pushes",
                        when: branchExists("a"),
                        apply: state => {
                            state.repo.createBranch("b");
                        },
                        lines: [{ from: "teammate", who: "jo", key: "t.jo" }],
                    },
                ],
            }),
        );
        const events = play(session, "git branch a");
        expect(said(events)).toEqual(["t.jo", "t.outro"]);
        expect(session.status).toBe("solved");
    });

    it("an event is said even when a comment came true in the same step", () => {
        const session = sitAt(
            makeCase({
                reactions: [
                    { id: "comment", when: branchExists("a"), lines: [{ from: "colleague", key: "t.comment" }] },
                    {
                        id: "event",
                        when: branchExists("a"),
                        apply: () => undefined,
                        lines: [{ from: "system", key: "t.event" }],
                    },
                ],
            }),
        );
        expect(said(play(session, "git branch a"))).toEqual(["t.comment", "t.event"]);
    });

    it("still says an event whose change to the world throws, and goes on", () => {
        const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const session = sitAt(
            makeCase({
                reactions: [
                    {
                        id: "broken",
                        when: branchExists("a"),
                        apply: () => {
                            throw new Error("an event that throws");
                        },
                        lines: [{ from: "system", key: "t.event" }],
                    },
                ],
            }),
        );
        expect(said(play(session, "git branch a"))).toEqual(["t.event"]);
        expect(said(play(session, "git branch b"))).toEqual(["t.outro"]);
        expect(errors).toHaveBeenCalledOnce();
        errors.mockRestore();
    });

    it("fires an interrupt before the command runs, once, so the command meets the changed world", () => {
        const session = sitAt(
            makeCase({
                interrupts: [
                    {
                        id: "jo-first",
                        when: (_state, command) => command.startsWith("git branch a"),
                        apply: state => {
                            state.repo.createBranch("a");
                        },
                        lines: [{ from: "teammate", who: "jo", key: "t.jo.first" }],
                    },
                ],
            }),
        );
        const { output, events } = session.run("git branch a");
        expect(output.join("\n")).toMatch(/already exists/);
        expect(said(events)[0]).toBe("t.jo.first");
        expect(said(session.run("git branch -d a && git branch a").events)).not.toContain("t.jo.first");
    });
});

describe("questions and hints", () => {
    it("answers each question once", () => {
        const session = sitAt(makeCase());
        expect(said(session.ask("q1"))).toEqual(["t.q1", "t.a1"]);
        expect(session.ask("q1")).toEqual([]);
        expect(session.hasAsked("q1")).toBe(true);
        expect(session.ask("nope")).toEqual([]);
    });

    it("gives the first relevant hint, costs the star once however many are taken", () => {
        const session = sitAt(makeCase());
        expect(said(session.hint())).toEqual(["t.hintA"]);
        play(session, "git branch a");
        // hintA no longer applies (and was used); hintB is next.
        expect(said(session.hint())).toEqual(["t.hintB"]);
        expect(session.hasHint()).toBe(false);
        expect(session.hint()).toEqual([]);
        play(session, "git branch b");
        expect(session.stars()).toMatchObject({ noHints: false, total: 2 });
        expect(session.hintsUsed).toBe(2);
    });

    it("answers no question once the case is over", () => {
        const session = sitAt(makeCase());
        play(session, "git branch a", "git branch b");
        expect(session.ask("q1")).toEqual([]);
    });

    it("skips a hint whose condition throws, instead of breaking the page", () => {
        const session = sitAt(
            makeCase({
                hints: [
                    {
                        key: "t.broken",
                        when: () => {
                            throw new Error("a hint condition that throws");
                        },
                    },
                    { key: "t.hintB" },
                ],
            }),
        );
        expect(session.hasHint()).toBe(true);
        expect(said(session.hint())).toEqual(["t.hintB"]);
    });

    it("skips a hint whose moment has passed", () => {
        const session = sitAt(makeCase());
        play(session, "git branch a");
        expect(said(session.hint())).toEqual(["t.hintB"]);
    });
});

describe("a fresh sitting", () => {
    it("rebuilds the same repository and forgets everything", () => {
        const scenario = makeCase();
        const one = sitAt(scenario);
        play(one, "git branch a");
        const two = sitAt(scenario);
        expect(two.gitRepository.getBranchHeads().a).toBeUndefined();
        expect(two.commandCount).toBe(0);
        expect(two.goals().every(goal => !goal.done)).toBe(true);
    });
});

describe("progress in this browser", () => {
    beforeEach(() => localStorage.clear());

    it("keeps the best star count and reports what was there before", () => {
        expect(recordSimResult("wrong-branch", 2)).toEqual({ previous: 0, best: 2 });
        expect(recordSimResult("wrong-branch", 1)).toEqual({ previous: 2, best: 2 });
        expect(recordSimResult("wrong-branch", 3)).toEqual({ previous: 2, best: 3 });
        expect(loadSimProgress()["wrong-branch"]?.stars).toBe(3);
    });

    it("ignores a broken or hand-edited save instead of breaking the page", () => {
        localStorage.setItem(SIM_PROGRESS_KEY, "{not json");
        expect(loadSimProgress()).toEqual({});
        localStorage.setItem(
            SIM_PROGRESS_KEY,
            JSON.stringify({ a: { stars: 9, solvedAt: "x" }, b: { stars: 2, solvedAt: "y" } }),
        );
        expect(loadSimProgress()).toEqual({ b: { stars: 2, solvedAt: "y" } });
    });
});

describe("the registry", () => {
    it("numbers the cases 1..n in order, with URL-safe ids", () => {
        expect(SCENARIOS.map(s => s.number)).toEqual(SCENARIOS.map((_, i) => i + 1));
        for (const scenario of SCENARIOS) expect(scenario.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("lists the overview and every case in the sitemap", () => {
        const urls = sitemap().map(entry => entry.url);
        expect(urls.some(url => url.endsWith("/simulation/") || url.endsWith("/simulation"))).toBe(true);
        for (const scenario of SCENARIOS) {
            expect(urls.some(url => url.includes(`/simulation/${scenario.id}`))).toBe(true);
        }
    });

    it("solves every case with its own debrief solution, typed literally", () => {
        for (const scenario of SCENARIOS) {
            // A step with a note cannot be typed as it stands (an edit in the editor, an id that
            // differs every run); those cases play that route in their own tests.
            if (scenario.debrief.solution.some(step => typeof step !== "string")) continue;
            const session = sitAt(scenario);
            for (const line of scenario.debrief.solution) session.run(solutionCommand(line));
            expect(session.status, scenario.id).toBe("solved");
        }
    });

    it("keeps at least two debriefs whose solution can be typed as it stands", () => {
        // Otherwise the test above would quietly check nothing.
        const typed = SCENARIOS.filter(scenario => scenario.debrief.solution.every(step => typeof step === "string"));
        expect(typed.length).toBeGreaterThanOrEqual(2);
    });
});
