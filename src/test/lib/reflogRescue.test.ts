import { describe, it, expect } from "vitest";
import {
    MOVE_PENALTY,
    RESCUE_OPTIONS,
    ROUNDS,
    ROUND_BASE,
    ROUND_FLOOR,
    SCENARIOS,
    TIME_BONUS_MAX,
    TIME_BONUS_WINDOW_MS,
    VISIBLE_ENTRIES,
    WRONG_RESCUE_PENALTY,
    bonusSecondsLeft,
    buildDeck,
    buildRound,
    chooseRescue,
    diffSummary,
    freshProgress,
    fullHash,
    inspectEntry,
    maxRoundScore,
    maxScore,
    movesUsed,
    optionKey,
    pickEntry,
    relativeDate,
    roundScore,
    scenarioKey,
    scoreBreakdown,
    statBar,
    timeBonus,
    verdictFor,
    whyNot,
    type Difficulty,
    type Round,
    type Scenario,
} from "~/lib/reflogRescue";
import reflogRescueDe from "~/translations/de/reflogRescue";
import reflogRescueEn from "~/translations/en/reflogRescue";
import reflogRescueEs from "~/translations/es/reflogRescue";
import reflogRescueFa from "~/translations/fa/reflogRescue";
import reflogRescueHi from "~/translations/hi/reflogRescue";
import reflogRescueTr from "~/translations/tr/reflogRescue";

const DIFFICULTIES: Difficulty[] = ["beginner", "advanced", "pro"];

/** A deterministic stand-in for Math.random, so a "shuffled" deck is reproducible. */
function seeded(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 2 ** 32;
    };
}

/** Every round the game can deal: each scenario at each difficulty. */
function everyRound(): Array<{ round: Round; difficulty: Difficulty }> {
    return DIFFICULTIES.flatMap(difficulty =>
        SCENARIOS.map(scenario => ({ round: buildRound(scenario, difficulty, seeded(7)), difficulty })),
    );
}

describe("the scenarios are honest puzzles", () => {
    it("has enough distinct accidents for a full game", () => {
        const ids = SCENARIOS.map(s => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(SCENARIOS.length).toBeGreaterThanOrEqual(ROUNDS);
    });

    it("shows the lost commit exactly once at every difficulty, so the right entry is unique", () => {
        for (const { round } of everyRound()) {
            const hits = round.entries.filter(entry => entry.hash === round.scenario.lostHash);
            expect(hits, round.scenario.id).toHaveLength(1);
            expect(round.entries[round.lostIndex]?.hash).toBe(round.scenario.lostHash);
        }
    });

    it("keeps the lost commit inside the shortest (beginner) reflog", () => {
        for (const scenario of SCENARIOS) {
            const index = scenario.reflog.findIndex(entry => entry.hash === scenario.lostHash);
            expect(index, scenario.id).toBeGreaterThan(0); // HEAD@{0} is where you are, never what you lost
            expect(index, scenario.id).toBeLessThan(VISIBLE_ENTRIES.beginner);
        }
    });

    it("has a full reflog for the hardest difficulty, and harder means more decoys", () => {
        expect(VISIBLE_ENTRIES.beginner).toBeLessThan(VISIBLE_ENTRIES.advanced);
        expect(VISIBLE_ENTRIES.advanced).toBeLessThan(VISIBLE_ENTRIES.pro);
        for (const scenario of SCENARIOS) {
            expect(scenario.reflog.length, scenario.id).toBeGreaterThanOrEqual(VISIBLE_ENTRIES.pro);
        }
    });

    it("prints reflog lines the way Git does", () => {
        // The actions Git writes into HEAD's reflog for the commands these accidents use.
        const gitAction =
            /^(commit|commit \(amend\)|reset|checkout|pull|merge [\w./-]+|rebase \((start|pick|finish)\)): \S/;
        for (const scenario of SCENARIOS) {
            for (const entry of scenario.reflog) {
                expect(entry.message, scenario.id).toMatch(gitAction);
                expect(entry.hash, scenario.id).toMatch(/^[0-9a-f]{7}$/);
            }
        }
    });

    it("knows the commit behind every reflog entry, so any entry can be inspected", () => {
        for (const scenario of SCENARIOS) {
            for (const entry of scenario.reflog) {
                expect(scenario.commits[entry.hash], `${scenario.id} ${entry.hash}`).toBeDefined();
            }
        }
    });

    it("lists commit subjects in the reflog exactly as the commit itself has them", () => {
        for (const scenario of SCENARIOS) {
            for (const entry of scenario.reflog) {
                const subject = /^(commit|commit \(amend\)|rebase \(pick\)): (.+)$/.exec(entry.message)?.[2];
                if (subject) expect(scenario.commits[entry.hash]?.subject, scenario.id).toBe(subject);
            }
        }
    });

    it("explains why every other entry is not the lost commit", () => {
        for (const { round } of everyRound()) {
            round.entries.forEach((entry, index) => {
                const reason = whyNot(round, index);
                if (index === round.lostIndex) {
                    expect(reason).toBeNull();
                    return;
                }
                expect(reason, `${round.scenario.id} HEAD@{${index}}`).not.toBeNull();
                expect(reflogRescueEn[reason!.key], reason!.key).toBeTruthy();
                // Every placeholder the sentence uses is filled.
                for (const placeholder of reflogRescueEn[reason!.key]!.match(/\{\w+\}/g) ?? []) {
                    expect(reason!.params[placeholder.slice(1, -1)], `${reason!.key} ${placeholder}`).toBeTruthy();
                }
            });
        }
    });

    it("only calls an entry 'where HEAD is now' when it really is HEAD's commit", () => {
        for (const { round } of everyRound()) {
            const head = round.entries[0]!.hash;
            round.entries.forEach((entry, index) => {
                const reason = whyNot(round, index);
                if (reason?.key.endsWith(".why.current")) expect(entry.hash).toBe(head);
            });
        }
    });

    it("points rewritten commits at a copy the game actually knows", () => {
        for (const scenario of SCENARIOS) {
            for (const entry of scenario.reflog) {
                if (entry.why?.kind !== "rewritten") continue;
                // A rebase copy keeps the subject (and the author date) of the commit it replays.
                const copy = scenario.commits[entry.why.copy];
                const original = scenario.commits[entry.hash];
                expect(copy, scenario.id).toBeDefined();
                expect(copy?.subject).toBe(original?.subject);
                expect(copy?.minutesAgo).toBe(original?.minutesAgo);
            }
        }
    });
});

/** Every commit `from` reaches by following parents, itself included. Unknown parents end the walk. */
function ancestors(scenario: Scenario, from: string): Set<string> {
    const seen = new Set<string>();
    const queue = [from];
    while (queue.length > 0) {
        const hash = queue.pop()!;
        if (seen.has(hash)) continue;
        seen.add(hash);
        queue.push(...(scenario.commits[hash]?.parents ?? []));
    }
    return seen;
}

/** Every commit some branch still reaches. */
function reachable(scenario: Scenario): Set<string> {
    return new Set(Object.values(scenario.branches).flatMap(tip => [...ancestors(scenario, tip)]));
}

describe("the histories are ones Git could have written", () => {
    // Replays each reflog against the commits' parents: whatever HEAD did, the commit it landed
    // on has to be the one that command really produces. This is what would have caught a merge
    // Git would have fast-forwarded, or an amend drawn as a child of the commit it replaced.
    for (const scenario of SCENARIOS) {
        it(`${scenario.id}: every reflog line lands where its command would`, () => {
            const { commits, reflog } = scenario;
            reflog.forEach((entry, index) => {
                const before = reflog[index + 1]?.hash; // where HEAD was just before this line
                const commit = commits[entry.hash]!;
                const where = `${scenario.id} HEAD@{${index}} ${entry.message}`;
                const [action] = entry.message.split(": ");

                if (action === "commit" || action === "rebase (pick)") {
                    expect(commit.parents, where).toHaveLength(1);
                    if (before) expect(commit.parents[0], where).toBe(before);
                } else if (action === "commit (amend)") {
                    // An amend replaces HEAD's commit: same parents, new hash.
                    expect(before, where).toBeDefined();
                    expect(commit.parents, where).toEqual(commits[before!]!.parents);
                    expect(entry.hash, where).not.toBe(before);
                } else if (action === "rebase (finish)") {
                    expect(entry.hash, where).toBe(before);
                } else if (action === "reset") {
                    const steps = Number(/^reset: moving to HEAD~(\d+)$/.exec(entry.message)?.[1]);
                    expect(steps, where).toBeGreaterThan(0);
                    let target = before!;
                    for (let i = 0; i < steps; i++) target = commits[target]!.parents[0]!;
                    expect(entry.hash, where).toBe(target);
                } else if (/^merge /.test(action ?? "") || action === "pull") {
                    if (entry.message.endsWith("Fast-forward")) {
                        // A fast-forward only ever moves HEAD to a descendant.
                        if (before) expect(ancestors(scenario, entry.hash).has(before), where).toBe(true);
                    } else {
                        // A real merge commit: first parent is where HEAD was, and neither side
                        // contains the other, or Git would have fast-forwarded or said "Already up
                        // to date" instead.
                        const [ours, theirs] = commit.parents;
                        expect(commit.parents, where).toHaveLength(2);
                        if (before) expect(ours, where).toBe(before);
                        expect(ancestors(scenario, theirs!).has(ours!), where).toBe(false);
                        expect(ancestors(scenario, ours!).has(theirs!), where).toBe(false);
                    }
                } else if (action === "checkout") {
                    const from = /^checkout: moving from (\S+) to (\S+)$/.exec(entry.message)?.[1];
                    expect(from, where).toBeDefined();
                    // Leaving a detached HEAD, Git names the commit it was on, in full.
                    if (/^[0-9a-f]{40}$/.test(from!)) expect(from, where).toBe(fullHash(before!));
                } else {
                    expect(action, where).toBe("rebase (start)");
                }
            });
        });

        it(`${scenario.id}: the lost commit is the one no branch reaches`, () => {
            const head = scenario.reflog[0]!.hash;
            expect(scenario.branches[scenario.graph.branch], "HEAD is on the graph's branch").toBe(head);
            expect(reachable(scenario).has(scenario.lostHash)).toBe(false);
            // Every other entry is either reachable, or comes with a reason why it isn't the one.
            for (const entry of scenario.reflog) {
                if (entry.hash === scenario.lostHash || reachable(scenario).has(entry.hash)) continue;
                expect(entry.why?.kind, `${entry.hash} is unreachable but not explained`).toMatch(
                    /^(custom|rewritten)$/,
                );
            }
        });

        it(`${scenario.id}: "still on a branch" is true`, () => {
            for (const entry of scenario.reflog) {
                if (entry.why?.kind === "reachable" || entry.why?.kind === "rewritten") {
                    const tip = scenario.branches[entry.why.branch];
                    expect(tip, `${entry.why.branch} has a tip`).toBeDefined();
                    const onBranch = ancestors(scenario, tip!);
                    expect(onBranch.has(entry.why.kind === "reachable" ? entry.hash : entry.why.copy)).toBe(true);
                    if (entry.why.kind === "rewritten") expect(onBranch.has(entry.hash)).toBe(false);
                }
            }
        });

        it(`${scenario.id}: no commit is older than its parent`, () => {
            // A commit is never older than its parent, apart from a rebase or amend, which keeps
            // the author date of the commit it replays.
            for (const [hash, commit] of Object.entries(scenario.commits)) {
                const parent = commit.parents[0] && scenario.commits[commit.parents[0]];
                const rewritten = scenario.reflog.some(
                    entry => entry.hash === hash && /^(rebase \(pick\)|commit \(amend\))/.test(entry.message),
                );
                if (parent && !rewritten) expect(commit.minutesAgo, hash).toBeLessThanOrEqual(parent.minutesAgo);
            }
        });
    }
});

describe("the graph draws what the rescue really does", () => {
    for (const scenario of SCENARIOS) {
        it(`${scenario.id}: ${scenario.graph.rescue.kind}`, () => {
            const { commits, graph, lostHash } = scenario;
            const head = scenario.reflog[0]!.hash;
            const lost = commits[lostHash]!;
            const right = scenario.options.find(option => option.correct)!.command;
            const onHead = ancestors(scenario, head);

            switch (graph.rescue.kind) {
                case "extend":
                    // The lost commit sits right on top of HEAD: moving the branch forward is enough.
                    expect(lost.parents[0]).toBe(head);
                    expect(right).toBe(`git reset --hard ${lostHash}`);
                    break;
                case "move":
                    // A sibling of HEAD's commit: the branch has to move sideways, not forward.
                    expect(lost.parents[0]).toBe(commits[head]!.parents[0]);
                    expect(right).toBe(`git reset --soft ${lostHash}`);
                    break;
                case "copy":
                    // Hangs off history the branch no longer has, so only a copy can join it.
                    expect(onHead.has(lost.parents[0]!)).toBe(false);
                    expect(graph.rescue.copy).toMatch(/^[0-9a-f]{7}$/);
                    expect(commits[graph.rescue.copy]).toBeUndefined();
                    expect(right).toBe(`git cherry-pick ${lostHash}`);
                    break;
                case "branch": {
                    // `commits` lost commits, then a commit HEAD's branch still has.
                    let base = lostHash;
                    for (let i = 0; i < graph.rescue.commits; i++) {
                        expect(onHead.has(base), base).toBe(false);
                        base = commits[base]!.parents[0]!;
                    }
                    expect(onHead.has(base)).toBe(true);
                    expect(graph.rescue.from).toBeGreaterThanOrEqual(0);
                    expect(graph.rescue.from).toBeLessThan(graph.nodes - 1);
                    expect(right).toBe(`git branch ${graph.rescue.name} ${lostHash}`);
                    break;
                }
            }
        });
    }
});

describe("rescue commands", () => {
    it("offers exactly one right answer, and the right number of options per difficulty", () => {
        for (const { round, difficulty } of everyRound()) {
            expect(
                round.options.filter(o => o.correct),
                round.scenario.id,
            ).toHaveLength(1);
            expect(round.options, `${round.scenario.id} ${difficulty}`).toHaveLength(RESCUE_OPTIONS[difficulty]);
        }
    });

    it("never offers the same command twice", () => {
        for (const scenario of SCENARIOS) {
            const commands = scenario.options.map(o => o.command);
            expect(new Set(commands).size, scenario.id).toBe(commands.length);
            const ids = scenario.options.map(o => o.id);
            expect(new Set(ids).size, scenario.id).toBe(ids.length);
        }
    });

    it("names the lost commit in the right answer", () => {
        for (const scenario of SCENARIOS) {
            const right = scenario.options.find(o => o.correct);
            expect(right?.command, scenario.id).toContain(scenario.lostHash);
            expect(right?.command, scenario.id).toMatch(/^git /);
        }
    });

    it("explains every option, right or wrong", () => {
        for (const scenario of SCENARIOS) {
            for (const option of scenario.options) {
                expect(reflogRescueEn[optionKey(scenario, option)], optionKey(scenario, option)).toBeTruthy();
            }
        }
    });
});

describe("every string a scenario needs exists", () => {
    it("has a title, story and goal for each accident", () => {
        for (const scenario of SCENARIOS) {
            for (const part of ["title", "story", "goal"] as const) {
                expect(reflogRescueEn[scenarioKey(scenario, part)], scenarioKey(scenario, part)).toBeTruthy();
            }
        }
    });

    it("describes the rescued graph for every kind of rescue", () => {
        for (const scenario of SCENARIOS) {
            const key = `minigame.reflogRescue.graph.rescued.${scenario.graph.rescue.kind}`;
            expect(reflogRescueEn[key], key).toBeTruthy();
        }
    });
});

describe("every translation keeps the parts Git owns", () => {
    const translations = {
        de: reflogRescueDe,
        es: reflogRescueEs,
        fa: reflogRescueFa,
        hi: reflogRescueHi,
        tr: reflogRescueTr,
    };
    // Placeholders are filled by the component, and backticked spans are commands, hashes and Git's
    // own messages rendered as left-to-right code. A translation that drops or renames one would
    // print a raw `{hash}` or let an RTL sentence mirror `HEAD@{1}`.
    const placeholders = (text: string) =>
        [...text.replace(/`[^`]+`/g, "").matchAll(/\{[a-z]+\}/gi)].map(match => match[0]).sort();
    const codeSpans = (text: string) => [...text.matchAll(/`[^`]+`/g)].map(match => match[0]).sort();

    for (const [lang, strings] of Object.entries(translations)) {
        it(`${lang} has every key with the same placeholders and code as English`, () => {
            expect(Object.keys(strings).sort()).toEqual(Object.keys(reflogRescueEn).sort());
            for (const [key, english] of Object.entries(reflogRescueEn)) {
                const translated = strings[key] ?? "";
                expect(placeholders(translated), `${lang} ${key}`).toEqual(placeholders(english));
                expect(codeSpans(translated), `${lang} ${key}`).toEqual(codeSpans(english));
            }
        });
    }
});

describe("dealing a game", () => {
    it("deals ROUNDS distinct accidents", () => {
        for (const difficulty of DIFFICULTIES) {
            const deck = buildDeck(difficulty, seeded(42));
            expect(deck).toHaveLength(ROUNDS);
            expect(new Set(deck.map(r => r.scenario.id)).size).toBe(ROUNDS);
        }
    });

    it("is reproducible for the same random source and varies between runs", () => {
        const a = buildDeck("advanced", seeded(1)).map(r => r.scenario.id);
        const b = buildDeck("advanced", seeded(1)).map(r => r.scenario.id);
        expect(a).toEqual(b);

        const orders = new Set<string>();
        for (let seed = 0; seed < 20; seed++)
            orders.add(
                buildDeck("advanced", seeded(seed))
                    .map(r => r.scenario.id)
                    .join(),
            );
        expect(orders.size).toBeGreaterThan(1);
    });

    it("shows more of the reflog the harder the difficulty", () => {
        const scenario = SCENARIOS[0]!;
        expect(buildRound(scenario, "beginner").entries).toHaveLength(VISIBLE_ENTRIES.beginner);
        expect(buildRound(scenario, "advanced").entries).toHaveLength(VISIBLE_ENTRIES.advanced);
        expect(buildRound(scenario, "pro").entries).toHaveLength(VISIBLE_ENTRIES.pro);
    });

    it("never trims the newest entries: HEAD@{n} means the same line at every difficulty", () => {
        for (const scenario of SCENARIOS) {
            const beginner = buildRound(scenario, "beginner").entries;
            const pro = buildRound(scenario, "pro").entries;
            expect(pro.slice(0, beginner.length)).toEqual(beginner);
        }
    });
});

describe("moves", () => {
    const round = buildRound(SCENARIOS[0]!, "pro");
    const wrong = round.lostIndex === 0 ? 1 : 0;

    it("counts a straight pick as the one move every round needs", () => {
        const { progress, result } = pickEntry(round, freshProgress(), round.lostIndex);
        expect(result).toBe("found");
        expect(movesUsed(progress)).toBe(1);
    });

    it("charges one move per inspected entry, once", () => {
        let progress = inspectEntry(round, freshProgress(), wrong);
        progress = inspectEntry(round, progress, wrong);
        expect(movesUsed(progress)).toBe(1);
        progress = inspectEntry(round, progress, round.lostIndex);
        expect(movesUsed(progress)).toBe(2);
    });

    it("charges a wrong guess a move, and ignores guessing the same wrong entry again", () => {
        const first = pickEntry(round, freshProgress(), wrong);
        expect(first.result).toBe("wrong");
        expect(movesUsed(first.progress)).toBe(1);

        const again = pickEntry(round, first.progress, wrong);
        expect(again.result).toBe("ignored");
        expect(movesUsed(again.progress)).toBe(1);
    });

    it("freezes the hunt once the commit is found", () => {
        const { progress } = pickEntry(round, freshProgress(), round.lostIndex);
        expect(inspectEntry(round, progress, wrong)).toBe(progress);
        expect(pickEntry(round, progress, wrong).result).toBe("ignored");
    });

    it("ignores entries that are not on screen", () => {
        expect(inspectEntry(round, freshProgress(), 99)).toEqual(freshProgress());
        expect(pickEntry(round, freshProgress(), -1).result).toBe("ignored");
    });

    it("only takes a rescue command after the commit is found, and only once", () => {
        const right = round.options.find(o => o.correct)!;
        const wrongOption = round.options.find(o => !o.correct)!;

        expect(chooseRescue(round, freshProgress(), right.id)).toBeNull();

        const { progress: found } = pickEntry(round, freshProgress(), round.lostIndex);
        const chosen = chooseRescue(round, found, wrongOption.id);
        expect(chosen?.correct).toBe(false);
        expect(chooseRescue(round, chosen!.progress, right.id)).toBeNull();
        expect(chooseRescue(round, found, "no-such-option")).toBeNull();
    });
});

describe("scoring", () => {
    it("is 200 at most: five rounds of a perfect, instant rescue", () => {
        expect(maxRoundScore()).toBe(ROUND_BASE + TIME_BONUS_MAX);
        expect(maxScore()).toBe(ROUNDS * maxRoundScore());
        expect(maxScore()).toBe(200);
    });

    it("pays the full round for one move, the right command and no time spent", () => {
        expect(roundScore({ moves: 1, rescuedCorrectly: true, elapsedMs: 0 })).toBe(maxRoundScore());
    });

    it("takes a penalty for every move beyond the first and for the wrong command", () => {
        const base = roundScore({ moves: 1, rescuedCorrectly: true, elapsedMs: TIME_BONUS_WINDOW_MS });
        expect(base).toBe(ROUND_BASE);
        expect(roundScore({ moves: 3, rescuedCorrectly: true, elapsedMs: TIME_BONUS_WINDOW_MS })).toBe(
            ROUND_BASE - 2 * MOVE_PENALTY,
        );
        expect(roundScore({ moves: 1, rescuedCorrectly: false, elapsedMs: TIME_BONUS_WINDOW_MS })).toBe(
            ROUND_BASE - WRONG_RESCUE_PENALTY,
        );
    });

    it("pays the speed bonus only for a rescue that works", () => {
        expect(roundScore({ moves: 1, rescuedCorrectly: false, elapsedMs: 0 })).toBe(ROUND_BASE - WRONG_RESCUE_PENALTY);
        expect(roundScore({ moves: 1, rescuedCorrectly: true, elapsedMs: 0 })).toBe(ROUND_BASE + TIME_BONUS_MAX);
    });

    it("never lets a wrong command outscore a right one found in as many moves", () => {
        for (let moves = 1; moves <= 10; moves++) {
            const slowestRight = roundScore({ moves, rescuedCorrectly: true, elapsedMs: 10 * TIME_BONUS_WINDOW_MS });
            const fastestWrong = roundScore({ moves, rescuedCorrectly: false, elapsedMs: 0 });
            expect(fastestWrong, `${moves} moves`).toBeLessThanOrEqual(slowestRight);
        }
    });

    it("breaks every score into parts that add up to it", () => {
        for (const moves of [1, 2, 3, 6, 7, 20]) {
            for (const rescuedCorrectly of [true, false]) {
                for (const elapsedMs of [0, 10_000, TIME_BONUS_WINDOW_MS, Number.NaN]) {
                    const parts = scoreBreakdown({ moves, rescuedCorrectly, elapsedMs });
                    const label = `${moves} ${rescuedCorrectly} ${elapsedMs}`;
                    expect(parts.base + parts.moves + parts.wrongCommand + parts.floor + parts.speed, label).toBe(
                        parts.total,
                    );
                    expect(parts.total, label).toBe(roundScore({ moves, rescuedCorrectly, elapsedMs }));
                    // `toBe` compares with Object.is, so this also proves a clean round reports 0, not -0.
                    expect(parts.moves, label).toBe(0 - (moves - 1) * MOVE_PENALTY);
                    expect(parts.wrongCommand, label).toBe(rescuedCorrectly ? 0 : -WRONG_RESCUE_PENALTY);
                    expect(parts.floor, label).toBeGreaterThanOrEqual(0);
                    if (!rescuedCorrectly) expect(parts.speed, label).toBe(0);
                }
            }
        }
        expect(scoreBreakdown({ moves: 1, rescuedCorrectly: true, elapsedMs: 0 })).toEqual({
            base: ROUND_BASE,
            moves: 0,
            wrongCommand: 0,
            floor: 0,
            speed: TIME_BONUS_MAX,
            total: maxRoundScore(),
        });
        // Only a disastrous round needs the floor, and the floor makes up exactly the difference.
        const floored = scoreBreakdown({ moves: 9, rescuedCorrectly: false, elapsedMs: 0 });
        expect(floored.total).toBe(ROUND_FLOOR);
        expect(floored.floor).toBe(ROUND_FLOOR - (ROUND_BASE - 8 * MOVE_PENALTY - WRONG_RESCUE_PENALTY));
    });

    it("never drops a finished round below the floor", () => {
        expect(roundScore({ moves: 50, rescuedCorrectly: false, elapsedMs: 10 * TIME_BONUS_WINDOW_MS })).toBe(
            ROUND_FLOOR,
        );
    });

    it("stays within its bounds for any play", () => {
        for (const moves of [0, 1, 2, 3, 5, 8, 13, 100]) {
            for (const rescuedCorrectly of [true, false]) {
                for (const elapsedMs of [-5000, 0, 1, 999, 5000, 22_500, 44_999, 45_000, 90_000, Number.NaN]) {
                    const score = roundScore({ moves, rescuedCorrectly, elapsedMs });
                    expect(Number.isInteger(score)).toBe(true);
                    expect(score).toBeGreaterThanOrEqual(ROUND_FLOOR);
                    expect(score).toBeLessThanOrEqual(maxRoundScore());
                }
            }
        }
    });

    it("gives a modest time bonus that shrinks to nothing", () => {
        expect(timeBonus(0)).toBe(TIME_BONUS_MAX);
        expect(timeBonus(TIME_BONUS_WINDOW_MS / 2)).toBe(Math.round(TIME_BONUS_MAX / 2));
        expect(timeBonus(TIME_BONUS_WINDOW_MS)).toBe(0);
        expect(timeBonus(TIME_BONUS_WINDOW_MS * 3)).toBe(0);
        expect(timeBonus(Number.NaN)).toBe(0);

        let previous = Infinity;
        for (let ms = 0; ms <= TIME_BONUS_WINDOW_MS; ms += 1000) {
            expect(timeBonus(ms)).toBeLessThanOrEqual(previous);
            previous = timeBonus(ms);
        }
    });

    it("counts the bonus clock down in whole seconds", () => {
        expect(bonusSecondsLeft(0)).toBe(TIME_BONUS_WINDOW_MS / 1000);
        expect(bonusSecondsLeft(1)).toBe(TIME_BONUS_WINDOW_MS / 1000);
        expect(bonusSecondsLeft(TIME_BONUS_WINDOW_MS)).toBe(0);
        expect(bonusSecondsLeft(TIME_BONUS_WINDOW_MS * 2)).toBe(0);
    });

    it("can be won perfectly in every round the game deals", () => {
        for (const { round } of everyRound()) {
            const { progress } = pickEntry(round, freshProgress(), round.lostIndex);
            const right = round.options.find(o => o.correct)!;
            const rescued = chooseRescue(round, progress, right.id)!;
            expect(rescued.correct).toBe(true);
            expect(roundScore({ moves: movesUsed(rescued.progress), rescuedCorrectly: true, elapsedMs: 0 })).toBe(
                maxRoundScore(),
            );
        }
    });

    it("can still be finished after inspecting and guessing every wrong entry", () => {
        for (const { round } of everyRound()) {
            let progress = freshProgress();
            round.entries.forEach((_, index) => (progress = inspectEntry(round, progress, index)));
            round.entries.forEach((_, index) => {
                if (index !== round.lostIndex) progress = pickEntry(round, progress, index).progress;
            });
            const found = pickEntry(round, progress, round.lostIndex);
            expect(found.result).toBe("found");
            // Every entry inspected, every wrong one guessed, plus the final pick.
            expect(movesUsed(found.progress)).toBe(round.entries.length * 2);
        }
    });
});

describe("the results screen", () => {
    it("calls a run flawless only when every round was a straight pick and the right command", () => {
        const clean = { moves: 1, rescuedCorrectly: true };
        expect(verdictFor(Array.from({ length: ROUNDS }, () => clean))).toBe("flawless");
        expect(
            verdictFor([...Array.from({ length: ROUNDS - 1 }, () => clean), { moves: 2, rescuedCorrectly: true }]),
        ).toBe("solid");
        expect(verdictFor(Array.from({ length: ROUNDS }, () => ({ moves: 4, rescuedCorrectly: false })))).toBe(
            "learning",
        );
        expect(verdictFor([])).toBe("learning");
    });
});

describe("git show output", () => {
    it("spells out full hashes that start with the short ones and never change", () => {
        const all = SCENARIOS.flatMap(scenario => Object.keys(scenario.commits));
        for (const short of all) {
            expect(fullHash(short)).toMatch(/^[0-9a-f]{40}$/);
            expect(fullHash(short).startsWith(short)).toBe(true);
            expect(fullHash(short)).toBe(fullHash(short));
        }
        expect(new Set(all.map(fullHash)).size).toBe(new Set(all).size);
    });

    it("lists a commit's files in the order `git show --stat` does", () => {
        // Git sorts the diffstat by path, byte by byte: capitals before lower case.
        for (const scenario of SCENARIOS) {
            for (const [hash, commit] of Object.entries(scenario.commits)) {
                const paths = commit.files.map(file => file.path);
                expect(paths, `${scenario.id} ${hash}`).toEqual([...paths].sort());
                expect(paths.length, `${scenario.id} ${hash} changes something`).toBeGreaterThan(0);
            }
        }
    });

    it("dates commits the way `--date=relative` does", () => {
        // Git switches units late on purpose (minutes up to 90, hours up to 36) and rounds.
        expect(relativeDate(1)).toBe("1 minute ago");
        expect(relativeDate(25)).toBe("25 minutes ago");
        expect(relativeDate(60)).toBe("60 minutes ago");
        expect(relativeDate(95)).toBe("2 hours ago");
        expect(relativeDate(150)).toBe("3 hours ago");
        expect(relativeDate(2880)).toBe("2 days ago");
    });

    it("summarises a diffstat like Git", () => {
        expect(diffSummary([{ path: "a", added: 3, removed: 0 }])).toBe("1 file changed, 3 insertions(+)");
        expect(
            diffSummary([
                { path: "a", added: 1, removed: 1 },
                { path: "b", added: 0, removed: 4 },
            ]),
        ).toBe("2 files changed, 1 insertion(+), 5 deletions(-)");
    });

    it("scales the +/- bar to fit, without hiding a change entirely", () => {
        expect(statBar({ path: "a", added: 3, removed: 1 }, 4)).toEqual({ plus: 3, minus: 1 });
        // A small change next to a big one shrinks, but never below one character.
        expect(statBar({ path: "a", added: 3, removed: 1 }, 100)).toEqual({ plus: 1, minus: 1 });
        const big = statBar({ path: "a", added: 600, removed: 1 }, 601);
        expect(big.plus + big.minus).toBeLessThanOrEqual(20);
        expect(big.minus).toBe(1);
    });
});
