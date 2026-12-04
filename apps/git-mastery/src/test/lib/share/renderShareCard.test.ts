import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderShareCard } from "~/lib/share/renderShareCard";
import { layoutCardGraph, type CardGraph, type RepositorySnapshot, type SnapshotCommit } from "~/lib/share/cardGraph";
import { getCertificates } from "~/lib/certificate";
import type { ShareCard } from "~/lib/share/shareCard";
import { translations } from "~/translations";

/**
 * jsdom has no canvas, so the renderer draws into a context that records every call. That is
 * enough to catch what matters without pixels: a crash in some language or format, a placeholder
 * left unfilled on the image, and the geometry of the commit graph.
 */

type Call = { name: string; args: unknown[]; state: Record<string, unknown> };

function recordingContext() {
    const calls: Call[] = [];
    const state: Record<string, unknown> = { font: "10px sans-serif", direction: "ltr" };
    const ctx = new Proxy(state, {
        get(target, prop: string) {
            if (prop in target) return target[prop];
            if (prop === "measureText") {
                return (text: string) => {
                    const size = Number(/(\d+(?:\.\d+)?)px/.exec(String(target.font))?.[1] ?? 10);
                    return { width: Array.from(text).length * size * 0.6 };
                };
            }
            if (prop === "createLinearGradient") return () => ({ addColorStop() {} });
            return (...args: unknown[]) => {
                calls.push({ name: prop, args, state: { ...target } });
            };
        },
        set(target, prop: string, value) {
            target[prop] = value;
            return true;
        },
    });
    return { ctx, calls };
}

let calls: Call[] = [];

beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
        const recorder = recordingContext();
        calls = recorder.calls;
        return recorder.ctx as unknown as CanvasRenderingContext2D;
    });
});

afterEach(() => vi.restoreAllMocks());

function snapshot(spec: [string, string[]][], heads: Record<string, string>, branch: string, head: string) {
    const commits: Record<string, SnapshotCommit> = {};
    spec.forEach(([id, parents], seq) => {
        commits[id] = { message: `commit ${id}`, timestamp: new Date(0), parents, seq };
    });
    return { commits, branchHeads: heads, currentBranch: branch, headCommitId: head } satisfies RepositorySnapshot;
}

const stages = [
    { name: "Introduction to Git", done: 4, total: 4 },
    { name: "Working with Files", done: 2, total: 4 },
    { name: "Branches", done: 0, total: 6 },
];

const cards: ShareCard[] = [
    {
        kind: "level",
        stageId: "Merge",
        stageName: "Merging Branches",
        levelId: 1,
        levelName: "Merging Feature Branch",
        stars: 3,
        stageCleared: true,
        graph: layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["b", ["a"]],
                    ["c", ["a"]],
                    ["m", ["b", "c"]],
                ],
                { main: "m", "fix/x": "c" },
                "main",
                "m",
            ),
        ),
        commands: ["git merge fix/x"],
    },
    {
        kind: "level",
        stageId: "Intro",
        stageName: "Introduction",
        levelId: 1,
        levelName: "A very long level name that has to wrap over several lines on the card",
        stars: 1,
        stageCleared: false,
        graph: null,
        commands: ["git init", "git status"],
    },
    {
        kind: "progress",
        rankId: "brancher",
        rankName: "Brancher",
        difficultyName: "Beginner",
        levelsDone: 12,
        levelsTotal: 55,
        stars: 31,
        score: 1200,
        stages,
        currentStage: 1,
    },
    {
        kind: "certificate",
        certificate: getCertificates({})[0]!,
        holderName: "Ada Lovelace",
        certId: "GM-BEG-ABC1234",
        issuedAt: "2026-09-29T10:00:00.000Z",
        stages,
    },
    {
        kind: "minigame",
        gameId: "commit-champion",
        gameName: "Commit Champion",
        score: 1234567,
        best: 1234567,
        newBest: true,
    },
    { kind: "minigame", gameId: "commit-champion", gameName: "Commit Champion", score: 12, best: 300, newBest: false },
];

describe("renderShareCard", () => {
    for (const language of ["en", "de", "fa", "hi", "pt-BR"] as const) {
        const t = (key: string) => (translations[language] as Record<string, string>)[key] ?? key;

        for (const format of ["landscape", "square", "story"] as const) {
            it(`draws every card in ${language} as ${format}, with every placeholder filled`, async () => {
                for (const card of cards) {
                    const canvas = await renderShareCard(card, format, { t, language });
                    expect(canvas.width).toBeGreaterThan(0);
                    const texts = calls.filter(call => call.name === "fillText").map(call => String(call.args[0]));
                    expect(texts.length).toBeGreaterThan(3);
                    for (const text of texts) {
                        expect(text).not.toMatch(/\{\w+\}|undefined|NaN|share\./);
                    }
                }
            });
        }
    }

    it("draws right-to-left text in Persian, including the stage names on the rail", async () => {
        const t = (key: string) => (translations.fa as Record<string, string>)[key] ?? key;
        await renderShareCard(
            {
                ...(cards[2] as Extract<ShareCard, { kind: "progress" }>),
                stages: [{ name: "مقدمه‌ای بر Git", done: 1, total: 4 }],
            },
            "square",
            {
                t,
                language: "fa",
            },
        );
        const stageName = calls.find(call => call.name === "fillText" && call.args[0] === "مقدمه‌ای بر Git");
        expect(stageName?.state.direction).toBe("rtl");
    });

    it("draws a merge of main into a branch as arriving, not as a fork through another commit", async () => {
        // a ─ f1 ─ f2 ─ m on feature; main moved on to b and was merged into feature at m.
        const graph = graphOf(
            [
                ["a", []],
                ["f1", ["a"]],
                ["b", ["a"]],
                ["f2", ["f1"]],
                ["m", ["f2", "b"]],
            ],
            { main: "b", feature: "m" },
            "feature",
            "m",
        );
        await drawLevel(graph, "landscape");
        const { centre, radius } = nodes(graph);
        expect(centre("b")[0]).not.toBe(centre("f2")[0]);
        const merge = edgePath(centre("b"), centre("m"));
        expect(merge).toBeDefined();
        expect(passesThrough(merge!, centre("f2"), radius)).toBe(false);
    });

    it("routes a merge around commits that took over the merged branch's lane", async () => {
        // experiment branched off feature's tip f and committed e; then main merged feature (f).
        // Lane 1 belongs to experiment (f, e), so a merge line down it would cross e.
        const graph = graphOf(
            [
                ["a", []],
                ["f", ["a"]],
                ["e", ["f"]],
                ["d", ["a"]],
                ["m", ["d", "f"]],
            ],
            { main: "m", feature: "f", experiment: "e" },
            "main",
            "m",
        );
        await drawLevel(graph, "landscape");
        const { centre, radius } = nodes(graph);
        expect(centre("e")[0]).toBe(centre("f")[0]);
        const merge = edgePath(centre("f"), centre("m"));
        expect(merge).toBeDefined();
        expect(passesThrough(merge!, centre("e"), radius)).toBe(false);
        expect(passesThrough(merge!, centre("d"), radius)).toBe(false);
    });

    it("keeps the subject of a commit whose branch name is very long, after a +N for the rest", async () => {
        const graph = graphOf(
            [
                ["a", []],
                ["b", ["a"], "Add login form"],
                ["c", ["b"]],
            ],
            { main: "c", "feature/user-authentication-and-signup-flow": "b", "feature/zz": "b" },
            "main",
            "c",
        );
        await drawLevel(graph, "landscape");
        const texts = calls.filter(call => call.name === "fillText");
        const subject = texts.find(call => String(call.args[0]).startsWith("Add login"));
        const more = texts.find(call => call.args[0] === "+1");
        const name = texts.find(call => String(call.args[0]).startsWith("feature/user"));
        expect(name).toBeDefined();
        expect(String(name!.args[0])).toMatch(/…$/);
        expect(more).toBeDefined();
        expect(subject).toBeDefined();
        expect(Number(subject!.args[1])).toBeGreaterThan(Number(more!.args[1]));
    });

    it("shows fewer commits on a story card with a tall headline instead of squeezing the rows", async () => {
        const spec: [string, string[]][] = [["c0", []]];
        for (let i = 1; i < 6; i++) spec.push([`c${i}`, [`c${i - 1}`]]);
        const graph = graphOf(spec, { main: "c5", "feature/a": "c4" }, "main", "c5");
        await drawLevel(graph, "story", "Handling Merge Conflicts in Teams Today");
        // The pill font is 14px at the card's scale, the pill 26px tall: a row must hold one.
        const head = calls.find(call => call.name === "fillText" && call.args[0] === "HEAD")!;
        const pillHeight = (26 / 14) * Number(/(\d+)px/.exec(String(head.state.font))![1]);
        const ys = nodes(graph, true).ys;
        expect(ys.length).toBeGreaterThan(1);
        for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeGreaterThanOrEqual(pillHeight);
    });
});

function graphOf(spec: [string, string[], string?][], heads: Record<string, string>, branch: string, head: string) {
    const commits: Record<string, SnapshotCommit> = {};
    spec.forEach(([id, parents, message], seq) => {
        commits[id] = { message: message ?? `commit ${id}`, timestamp: new Date(0), parents, seq };
    });
    return layoutCardGraph({ commits, branchHeads: heads, currentBranch: branch, headCommitId: head })!;
}

async function drawLevel(graph: CardGraph, format: "landscape" | "square" | "story", levelName?: string) {
    const t = (key: string) => (translations.en as Record<string, string>)[key] ?? key;
    const level = cards[0] as Extract<ShareCard, { kind: "level" }>;
    await renderShareCard({ ...level, graph, levelName: levelName ?? level.levelName }, format, { t, language: "en" });
}

/**
 * Node centres as drawn. A commit is a ring with a dot of 0.38 its radius at the same centre,
 * drawn right after it; nothing else on the card draws that pair. With `drawnOnly`, the centres
 * are those of the commits actually drawn (a short card can drop the oldest), top to bottom.
 */
function nodes(graph: CardGraph, drawnOnly = false) {
    const arcs = calls.filter(call => call.name === "arc").map(call => call.args.map(Number));
    const rings = arcs.filter((arc, i) => {
        const dot = arcs[i + 1];
        return dot !== undefined && dot[0] === arc[0] && dot[1] === arc[1] && Math.abs(dot[2]! - arc[2]! * 0.38) < 0.01;
    });
    if (!drawnOnly) expect(rings).toHaveLength(graph.nodes.length);
    const centre = (id: string) => {
        const ring = rings[graph.nodes.findIndex(n => n.id === id)]!;
        return [ring[0]!, ring[1]!] as const;
    };
    return { centre, radius: rings[0]![2]!, ys: rings.map(ring => ring[1]!) };
}

type Point = readonly [number, number];
type Segment = { from: Point; to: Point; c1?: Point; c2?: Point };

/** Every stroked path as a list of pieces; a curve keeps its control points. */
function strokedPaths(): Segment[][] {
    const paths: Segment[][] = [];
    let current: Segment[] = [];
    let at: Point | null = null;
    for (const call of calls) {
        const n = call.args.map(Number);
        if (call.name === "beginPath") ((current = []), (at = null));
        if (call.name === "moveTo") at = [n[0]!, n[1]!];
        if (call.name === "lineTo" && at) current.push({ from: at, to: (at = [n[0]!, n[1]!]) });
        if (call.name === "bezierCurveTo" && at) {
            current.push({ from: at, c1: [n[0]!, n[1]!], c2: [n[2]!, n[3]!], to: (at = [n[4]!, n[5]!]) });
        }
        if (call.name === "stroke" && current.length > 0) paths.push(current);
    }
    return paths;
}

const near = (p: Point, q: Point) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.5;

/** The line drawn from one commit to another. */
function edgePath(from: Point, to: Point): Segment[] | undefined {
    return strokedPaths().find(path => near(path[0]!.from, from) && near(path.at(-1)!.to, to));
}

/** Whether a path comes within `radius` of a point anywhere along it, curves included. */
function passesThrough(path: Segment[], point: Point, radius: number): boolean {
    return path.some(({ from, to, c1, c2 }) => {
        for (let i = 0; i <= 32; i++) {
            const t = i / 32;
            const u = 1 - t;
            const [x, y] =
                c1 && c2
                    ? [0, 1].map(
                          k => u ** 3 * from[k]! + 3 * u * u * t * c1[k]! + 3 * u * t * t * c2[k]! + t ** 3 * to[k]!,
                      )
                    : [0, 1].map(k => from[k]! + (to[k]! - from[k]!) * t);
            if (Math.hypot(x! - point[0], y! - point[1]) < radius) return true;
        }
        return false;
    });
}
