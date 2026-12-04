/**
 * Cardinality: how many rows on one side belong to how many on the other. This module holds the
 * three kinds with their example rows (all from the Byte Shop, except the imagined customer card),
 * the line ends of crow's foot notation, and the small quiz.
 */

export const CARDINALITIES = ["1:1", "1:n", "n:m"] as const;
export type Cardinality = (typeof CARDINALITIES)[number];

/** One end of a relationship line: at least `min`, at most one or many. */
export interface End {
    min: 0 | 1;
    max: "one" | "many";
}

export const EXACTLY_ONE: End = { min: 1, max: "one" };
export const ZERO_OR_ONE: End = { min: 0, max: "one" };
export const ONE_OR_MANY: End = { min: 1, max: "many" };
export const ZERO_OR_MANY: End = { min: 0, max: "many" };

/** The four ends, in the order the notation table lists them. */
export const ALL_ENDS: readonly End[] = [EXACTLY_ONE, ZERO_OR_ONE, ONE_OR_MANY, ZERO_OR_MANY];

/** "1" or "n": the short label notation, which only says the maximum. */
export const shortLabel = (end: End) => (end.max === "one" ? "1" : "n");

/** "0..1", "1..n": the minimum and maximum together. */
export const rangeLabel = (end: End) => `${end.min}..${end.max === "one" ? "1" : "n"}`;

/** A stable id for an end ("0-many"), used for translation keys. */
export const endId = (end: End) => `${end.min}-${end.max}` as EndId;
export type EndId = "1-one" | "0-one" | "1-many" | "0-many";

// ── Example rows ─────────────────────────────────────────────────────────────

/** A row in an instance picture: what it shows, and which table it is from. */
export interface InstanceNode {
    id: string;
    label: string;
}

export interface InstanceExample {
    kind: Cardinality;
    /** The tables, left to right. Two for 1:1 and 1:n, three for n:m (the middle one connects). */
    tables: string[];
    columns: InstanceNode[][];
    /** Lines between neighbouring columns, by node id. */
    edges: [string, string][];
}

export const INSTANCES: Record<Cardinality, InstanceExample> = {
    // Imagined for the example: the Byte Shop has no customer cards (yet).
    "1:1": {
        kind: "1:1",
        tables: ["customers", "cards"],
        columns: [
            [
                { id: "c1", label: "Anna Becker" },
                { id: "c2", label: "Ben Okafor" },
                { id: "c3", label: "Chiara Rossi" },
            ],
            [
                { id: "k1", label: "#1001" },
                { id: "k2", label: "#1002" },
            ],
        ],
        edges: [
            ["c1", "k1"],
            ["c3", "k2"],
        ],
    },
    // Customers 1 to 4 and their orders among the first seven.
    "1:n": {
        kind: "1:n",
        tables: ["customers", "orders"],
        columns: [
            [
                { id: "c1", label: "Anna Becker" },
                { id: "c2", label: "Ben Okafor" },
                { id: "c3", label: "Chiara Rossi" },
                { id: "c4", label: "Deniz Kaya" },
            ],
            [
                { id: "o1", label: "#1" },
                { id: "o7", label: "#7" },
                { id: "o3", label: "#3" },
                { id: "o2", label: "#2" },
            ],
        ],
        edges: [
            ["c1", "o1"],
            ["c1", "o7"],
            ["c2", "o3"],
            ["c3", "o2"],
        ],
    },
    // Real orders: Anna bought two games, Chiara a console and a pad, Emil the same pad.
    "n:m": {
        kind: "n:m",
        tables: ["customers", "orders", "products"],
        columns: [
            [
                { id: "c1", label: "Anna Becker" },
                { id: "c3", label: "Chiara Rossi" },
                { id: "c5", label: "Emil Novak" },
            ],
            [
                { id: "o1", label: "#1" },
                { id: "o7", label: "#7" },
                { id: "o2", label: "#2" },
                { id: "o14", label: "#14" },
                { id: "o5", label: "#5" },
            ],
            [
                { id: "p4", label: "Dungeon Dash" },
                { id: "p10", label: "Pixel Puzzle" },
                { id: "p2", label: "Retro Box" },
                { id: "p11", label: "Wireless Pad" },
            ],
        ],
        edges: [
            ["c1", "o1"],
            ["c1", "o7"],
            ["c3", "o2"],
            ["c3", "o14"],
            ["c5", "o5"],
            ["o1", "p4"],
            ["o7", "p10"],
            ["o2", "p2"],
            ["o14", "p11"],
            ["o5", "p11"],
        ],
    },
};

/** How many partners each node of the first column has, read through the middle table for n:m. */
export function partnerCounts(example: InstanceExample): Map<string, number> {
    const counts = new Map<string, number>();
    const first = example.columns[0]!;
    const last = example.columns[example.columns.length - 1]!;
    const next = (id: string) => example.edges.filter(([from]) => from === id).map(([, to]) => to);
    for (const node of first) {
        let reached = next(node.id);
        while (reached.length > 0 && !reached.every(id => last.some(n => n.id === id))) {
            reached = reached.flatMap(next);
        }
        counts.set(node.id, new Set(reached).size);
    }
    return counts;
}

// ── The quiz ─────────────────────────────────────────────────────────────────

export interface QuizItem {
    id: "customers-orders" | "customers-products" | "customers-cards" | "products-orders";
    left: string;
    right: string;
    answer: Cardinality;
}

export const QUIZ: readonly QuizItem[] = [
    { id: "customers-orders", left: "customers", right: "orders", answer: "1:n" },
    { id: "customers-products", left: "customers", right: "products", answer: "n:m" },
    { id: "customers-cards", left: "customers", right: "cards", answer: "1:1" },
    { id: "products-orders", left: "products", right: "orders", answer: "1:n" },
];

export type QuizAnswers = Partial<Record<QuizItem["id"], Cardinality>>;

export function isCorrect(item: QuizItem, choice: Cardinality | undefined): boolean {
    return choice === item.answer;
}

export function quizScore(answers: QuizAnswers): { answered: number; correct: number; total: number } {
    let answered = 0;
    let correct = 0;
    for (const item of QUIZ) {
        const choice = answers[item.id];
        if (!choice) continue;
        answered++;
        if (isCorrect(item, choice)) correct++;
    }
    return { answered, correct, total: QUIZ.length };
}
