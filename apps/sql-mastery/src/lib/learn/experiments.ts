/**
 * The statements the Basics pages run in real SQLite, apart from the join lab's: the primary key
 * experiment, the self join example and the queries suggested for the playground.
 */

import { SLICE_SEED } from "./joins";

export { SLICE_SEED };

export interface KeyExperiment {
    id: "duplicate" | "automatic";
    sql: string;
    /** The id the statement tries to reuse, if any: the row it clashes with. */
    takenId?: number;
}

/**
 * Two tries on the slice's customers table: a second customer with an id that is taken (SQLite
 * refuses it), and a second "Anna Becker" without an id (SQLite gives her the highest id so far plus one).
 */
export const KEY_EXPERIMENTS: readonly KeyExperiment[] = [
    {
        id: "duplicate",
        sql: "INSERT INTO customers (id, name)\nVALUES (3, 'Chiara Rossi');",
        takenId: 3,
    },
    {
        id: "automatic",
        sql: "INSERT INTO customers (name)\nVALUES ('Anna Becker');\nSELECT * FROM customers;",
    },
];

/** A table joined with itself: pairs of customers who live in the same city. */
export const SELF_JOIN_SQL = `SELECT a.name, b.name, a.city
FROM customers AS a
JOIN customers AS b
    ON a.city = b.city AND a.id < b.id;`;

/** Queries to try in the playground, on the whole Byte Shop. */
export const PLAYGROUND_QUERIES = {
    left: `SELECT c.name, o.id, o.status
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id;`,
    nm: `SELECT c.name, p.name
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
JOIN products AS p ON p.id = o.product_id;`,
} as const;
