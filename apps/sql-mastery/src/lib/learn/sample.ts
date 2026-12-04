/**
 * The first rows of each Byte Shop table, exactly as SQLite shows them (`149.0` stays `149.0`, NULL
 * is null). The Basics chapter on tables explains rows, columns and types with them; a test checks
 * them against the real data, so the excerpt can never drift from what the course uses.
 */

export type SampleType = "INTEGER" | "REAL" | "TEXT";

export interface SampleTable {
    name: "products" | "customers" | "orders";
    /** Rows in the whole table, for the "5 of 13 rows" caption. */
    total: number;
    columns: { name: string; type: SampleType; primaryKey?: boolean; references?: string }[];
    rows: (string | null)[][];
}

export const SAMPLE_TABLES: readonly SampleTable[] = [
    {
        name: "products",
        total: 13,
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "name", type: "TEXT" },
            { name: "category", type: "TEXT" },
            { name: "price", type: "REAL" },
            { name: "stock", type: "INTEGER" },
            { name: "released", type: "INTEGER" },
        ],
        rows: [
            ["1", "Super Comet", "Game", "29.99", "14", "1991"],
            ["2", "Retro Box", "Console", "149.0", "3", "1994"],
            ["3", "Arcade Stick", "Accessory", "59.5", "0", "2019"],
            ["4", "Dungeon Dash", "Game", "20.0", "22", "2012"],
            ["5", "Pocket Glow", "Console", "89.0", "0", "1989"],
        ],
    },
    {
        name: "customers",
        total: 12,
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "name", type: "TEXT" },
            { name: "city", type: "TEXT" },
            { name: "email", type: "TEXT" },
            { name: "joined", type: "TEXT" },
        ],
        rows: [
            ["1", "Anna Becker", "Berlin", "anna@example.com", "2023-02-11"],
            ["2", "Ben Okafor", "Hamburg", null, "2023-05-30"],
            ["3", "Chiara Rossi", "Munich", "chiara@example.com", "2024-01-08"],
            ["4", "Deniz Kaya", "Cologne", "deniz@example.com", "2022-11-19"],
            ["5", "Emil Novak", "Berlin", null, "2024-03-02"],
        ],
    },
    {
        name: "orders",
        total: 14,
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "customer_id", type: "INTEGER", references: "customers" },
            { name: "product_id", type: "INTEGER", references: "products" },
            { name: "quantity", type: "INTEGER" },
            { name: "ordered_at", type: "TEXT" },
            { name: "status", type: "TEXT" },
        ],
        rows: [
            ["1", "1", "4", "1", "2026-01-04", "shipped"],
            ["2", "3", "2", "1", "2026-01-06", "shipped"],
            ["3", "2", "7", "2", "2026-01-09", "cancelled"],
            ["4", "7", "1", "1", "2026-01-12", "shipped"],
            ["5", "5", "11", "1", "2026-01-15", "shipped"],
        ],
    },
];

/** The SQL that reads the excerpt back, for the test. */
export const sampleSql = (table: SampleTable) => `SELECT * FROM ${table.name} ORDER BY id LIMIT ${table.rows.length};`;
