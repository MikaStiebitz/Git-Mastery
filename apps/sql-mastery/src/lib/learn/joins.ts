/**
 * The join lab's data and rules: a small slice of the Byte Shop and which rows each join type
 * keeps. The page shows SQLite's real output for the result table; this module decides how the two
 * source tables are drawn (which rows match, which are kept with NULLs, which drop out). A test runs
 * every join in SQLite and checks that both agree.
 *
 * The slice is real Byte Shop data: customers 1 to 4, and orders 1, 2, 3, 6 and 7. That gives every
 * case a join has to handle:
 * - Anna Becker has two orders, so she appears twice in the result (one row per pair);
 * - Deniz Kaya has no order in the slice, so only LEFT and FULL OUTER JOIN keep him;
 * - order 6 belongs to customer 9, who is not in the slice, so only RIGHT and FULL OUTER keep it.
 */

export interface SliceCustomer {
    id: number;
    name: string;
}

export interface SliceOrder {
    id: number;
    customerId: number;
    orderedAt: string;
}

export const SLICE_CUSTOMERS: readonly SliceCustomer[] = [
    { id: 1, name: "Anna Becker" },
    { id: 2, name: "Ben Okafor" },
    { id: 3, name: "Chiara Rossi" },
    { id: 4, name: "Deniz Kaya" },
];

export const SLICE_ORDERS: readonly SliceOrder[] = [
    { id: 1, customerId: 1, orderedAt: "2026-01-04" },
    { id: 2, customerId: 3, orderedAt: "2026-01-06" },
    { id: 3, customerId: 2, orderedAt: "2026-01-09" },
    { id: 6, customerId: 9, orderedAt: "2026-01-21" },
    { id: 7, customerId: 1, orderedAt: "2026-01-28" },
];

const quote = (text: string) => `'${text.replaceAll("'", "''")}'`;

/**
 * The slice as a database. There is no REFERENCES clause: order 6 points at a customer who is not
 * in the slice, which is exactly the gap the outer joins are about.
 */
export const SLICE_SEED = `
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    ordered_at TEXT NOT NULL
);
INSERT INTO customers (id, name) VALUES
${SLICE_CUSTOMERS.map(c => `    (${c.id}, ${quote(c.name)})`).join(",\n")};
INSERT INTO orders (id, customer_id, ordered_at) VALUES
${SLICE_ORDERS.map(o => `    (${o.id}, ${o.customerId}, ${quote(o.orderedAt)})`).join(",\n")};
`;

export const JOIN_TYPES = ["inner", "left", "right", "full", "cross"] as const;
export type JoinType = (typeof JOIN_TYPES)[number];

/** The keywords as written in SQL. */
export const JOIN_KEYWORD: Record<JoinType, string> = {
    inner: "INNER JOIN",
    left: "LEFT JOIN",
    right: "RIGHT JOIN",
    full: "FULL OUTER JOIN",
    cross: "CROSS JOIN",
};

/** What the result table's columns are, in the order the SELECT lists them. */
export const RESULT_COLUMNS = ["c.id", "c.name", "o.id", "o.customer_id"] as const;

/** The statement the lab runs for a join type, exactly as it is shown. */
export function joinSql(type: JoinType): string {
    const select = `SELECT ${RESULT_COLUMNS.join(", ")}\nFROM customers AS c\n`;
    if (type === "cross") return `${select}CROSS JOIN orders AS o;`;
    return `${select}${JOIN_KEYWORD[type]} orders AS o\n    ON o.customer_id = c.id;`;
}

/** One result row, named by the source rows it came from. NULL means "no partner". */
export interface JoinPair {
    customerId: number | null;
    orderId: number | null;
}

const keepsLeft = (type: JoinType) => type === "left" || type === "full";
const keepsRight = (type: JoinType) => type === "right" || type === "full";

/** The rows a join produces, from the rule alone: every customer, then the orders nobody matched. */
export function computeJoin(
    type: JoinType,
    customers: readonly SliceCustomer[] = SLICE_CUSTOMERS,
    orders: readonly SliceOrder[] = SLICE_ORDERS,
): JoinPair[] {
    if (type === "cross") {
        return customers.flatMap(c => orders.map(o => ({ customerId: c.id, orderId: o.id })));
    }
    const pairs: JoinPair[] = [];
    for (const c of customers) {
        const matches = orders.filter(o => o.customerId === c.id);
        for (const o of matches) pairs.push({ customerId: c.id, orderId: o.id });
        if (matches.length === 0 && keepsLeft(type)) pairs.push({ customerId: c.id, orderId: null });
    }
    if (keepsRight(type)) {
        for (const o of orders) {
            if (!customers.some(c => c.id === o.customerId)) pairs.push({ customerId: null, orderId: o.id });
        }
    }
    return pairs;
}

/**
 * What happens to one source row:
 * - "matched": it found a partner through ON and is in the result;
 * - "kept": it found none, but this join keeps it anyway, filled up with NULL;
 * - "dropped": it found none and is not in the result;
 * - "every": CROSS JOIN, which pairs it with every row of the other table.
 */
export type RowFate = "matched" | "kept" | "dropped" | "every";

export function fates(
    type: JoinType,
    customers: readonly SliceCustomer[] = SLICE_CUSTOMERS,
    orders: readonly SliceOrder[] = SLICE_ORDERS,
): { customers: Map<number, RowFate>; orders: Map<number, RowFate> } {
    const customerFates = new Map<number, RowFate>();
    const orderFates = new Map<number, RowFate>();
    for (const c of customers) {
        const matched = orders.some(o => o.customerId === c.id);
        customerFates.set(
            c.id,
            type === "cross" ? "every" : matched ? "matched" : keepsLeft(type) ? "kept" : "dropped",
        );
    }
    for (const o of orders) {
        const matched = customers.some(c => c.id === o.customerId);
        orderFates.set(o.id, type === "cross" ? "every" : matched ? "matched" : keepsRight(type) ? "kept" : "dropped");
    }
    return { customers: customerFates, orders: orderFates };
}

/** The lines between the two tables: the ON matches, or every pair for CROSS JOIN. */
export function links(
    type: JoinType,
    customers: readonly SliceCustomer[] = SLICE_CUSTOMERS,
    orders: readonly SliceOrder[] = SLICE_ORDERS,
): { customerId: number; orderId: number }[] {
    if (type === "cross") return computeJoin("cross", customers, orders) as { customerId: number; orderId: number }[];
    return customers.flatMap(c =>
        orders.filter(o => o.customerId === c.id).map(o => ({ customerId: c.id, orderId: o.id })),
    );
}

/** Reads the source rows back out of a result row (c.id is column 0, o.id column 2). */
export function pairOf(row: readonly unknown[]): JoinPair {
    const id = (value: unknown) => (value === null || value === undefined ? null : Number(value));
    return { customerId: id(row[0]), orderId: id(row[2]) };
}

/** A stable text key for a pair, to compare results regardless of row order. */
export const pairKey = (pair: JoinPair) => `${pair.customerId ?? "NULL"}|${pair.orderId ?? "NULL"}`;

/**
 * The regions a Venn-style icon fills: the left circle's own part, the overlap, the right circle's
 * own part. CROSS JOIN has no such picture, so it gets null and a grid icon instead.
 */
export function vennRegions(type: JoinType): { left: boolean; both: boolean; right: boolean } | null {
    if (type === "cross") return null;
    return { left: keepsLeft(type), both: true, right: keepsRight(type) };
}
