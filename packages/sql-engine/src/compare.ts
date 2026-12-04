import type { ResultSet, SqlValue } from "./types";

/**
 * Compares the rows a learner's query returned with the rows the model solution returns.
 *
 * The rules are the ones a teacher would apply by eye:
 * - columns count by position, not by name (`SELECT name AS n` is as right as `SELECT name`), unless
 *   a level explicitly asks for names;
 * - row order only matters when the task asks for an order (`ordered`), otherwise the rows are
 *   compared as a multiset, duplicates included;
 * - numbers compare by value with a small tolerance, so `3` equals `3.0` and `0.1 + 0.2` equals
 *   `0.3`; text compares exactly, case included; NULL equals NULL.
 *
 * When they differ, the result says how, so the level can give a hint instead of a bare "wrong".
 */

export interface CompareOptions {
    /** Row order is part of the answer (the task says "sorted by …"). */
    ordered: boolean;
    /** Column names must match too (the task says "call the column …"). Case-insensitive. */
    columnNames?: boolean;
    /** Relative tolerance for numbers. Default 1e-9. */
    tolerance?: number;
}

export type Mismatch =
    | { kind: "noResult" }
    | { kind: "columnCount"; expected: number; actual: number }
    | { kind: "columnNames"; expected: string[]; actual: string[] }
    | { kind: "rowCount"; expected: number; actual: number }
    /** Same values, but the columns are in a different order (`SELECT price, name` for `name, price`). */
    | { kind: "columnOrder" }
    /** Same rows, different order, in a task where the order matters. */
    | { kind: "order" }
    /** Same number of rows, but some differ. Examples are the first row missing and the first extra. */
    | { kind: "rows"; missing?: SqlValue[]; extra?: SqlValue[] };

export type Comparison = { equal: true } | { equal: false; mismatch: Mismatch };

const DEFAULT_TOLERANCE = 1e-9;

const isNumeric = (value: SqlValue): value is number | bigint => typeof value === "number" || typeof value === "bigint";

/** Whether two cells hold the same value under the rules above. */
export function sameValue(a: SqlValue, b: SqlValue, tolerance = DEFAULT_TOLERANCE): boolean {
    if (a === null || b === null) return a === b;
    if (isNumeric(a) && isNumeric(b)) {
        if (typeof a === "bigint" && typeof b === "bigint") return a === b;
        if (typeof a === "bigint" || typeof b === "bigint") {
            // One side is beyond 2^53 (or both are integers held differently): compare exactly when
            // the other is an integer, otherwise as doubles.
            const other = typeof a === "bigint" ? b : a;
            if (Number.isInteger(other)) return BigInt(a) === BigInt(b);
            return closeEnough(Number(a), Number(b), tolerance);
        }
        return closeEnough(a, b, tolerance);
    }
    if (typeof a === "string" && typeof b === "string") return a === b;
    if (a instanceof Uint8Array && b instanceof Uint8Array) {
        return a.length === b.length && a.every((byte, index) => byte === b[index]);
    }
    return false;
}

function closeEnough(a: number, b: number, tolerance: number): boolean {
    if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
    return Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
}

function sameRow(a: SqlValue[], b: SqlValue[], tolerance: number): boolean {
    return a.length === b.length && a.every((value, index) => sameValue(value, b[index]!, tolerance));
}

/**
 * Pairs every actual row with an equal expected row (each used once). Returns the rows left over on
 * each side; both empty means the two are the same multiset.
 */
function matchRows(actual: SqlValue[][], expected: SqlValue[][], tolerance: number) {
    const unmatchedExpected = [...expected];
    const extra: SqlValue[][] = [];
    for (const row of actual) {
        const index = unmatchedExpected.findIndex(candidate => sameRow(row, candidate, tolerance));
        if (index === -1) extra.push(row);
        else unmatchedExpected.splice(index, 1);
    }
    return { missing: unmatchedExpected, extra };
}

/** Beyond this many columns the permutations are not worth trying. */
const MAX_PERMUTED_COLUMNS = 6;

function* permutations(size: number): Generator<number[]> {
    const order = Array.from({ length: size }, (_, index) => index);
    function* place(from: number): Generator<number[]> {
        if (from === size) {
            yield [...order];
            return;
        }
        for (let index = from; index < size; index++) {
            [order[from], order[index]] = [order[index]!, order[from]!];
            yield* place(from + 1);
            [order[from], order[index]] = [order[index]!, order[from]!];
        }
    }
    yield* place(0);
}

/**
 * Whether the actual rows hold the expected values once their columns are rearranged, so the only
 * thing wrong is the column order. Row order is ignored here: the columns come first.
 */
function onlyColumnsSwapped(actual: SqlValue[][], expected: SqlValue[][], width: number, tolerance: number) {
    if (width < 2 || width > MAX_PERMUTED_COLUMNS || expected.length === 0) return false;
    for (const permutation of permutations(width)) {
        if (permutation.every((from, to) => from === to)) continue;
        const rearranged = actual.map(row => permutation.map(from => row[from]!));
        const { missing, extra } = matchRows(rearranged, expected, tolerance);
        if (missing.length === 0 && extra.length === 0) return true;
    }
    return false;
}

export function compareResultSets(
    actual: ResultSet | undefined,
    expected: ResultSet,
    options: CompareOptions,
): Comparison {
    const tolerance = options.tolerance ?? DEFAULT_TOLERANCE;
    if (!actual) return { equal: false, mismatch: { kind: "noResult" } };

    if (actual.columns.length !== expected.columns.length) {
        return {
            equal: false,
            mismatch: { kind: "columnCount", expected: expected.columns.length, actual: actual.columns.length },
        };
    }
    if (
        options.columnNames &&
        actual.columns.some((name, index) => name.toLowerCase() !== expected.columns[index]!.toLowerCase())
    ) {
        return {
            equal: false,
            mismatch: { kind: "columnNames", expected: expected.columns, actual: actual.columns },
        };
    }
    if (actual.rows.length !== expected.rows.length) {
        return {
            equal: false,
            mismatch: { kind: "rowCount", expected: expected.rows.length, actual: actual.rows.length },
        };
    }

    if (options.ordered) {
        const inOrder = actual.rows.every((row, index) => sameRow(row, expected.rows[index]!, tolerance));
        if (inOrder) return { equal: true };
    }

    const { missing, extra } = matchRows(actual.rows, expected.rows, tolerance);
    if (missing.length === 0 && extra.length === 0) {
        // Same multiset. Only reachable with `ordered` when the order was wrong.
        return options.ordered ? { equal: false, mismatch: { kind: "order" } } : { equal: true };
    }
    if (onlyColumnsSwapped(actual.rows, expected.rows, expected.columns.length, tolerance)) {
        return { equal: false, mismatch: { kind: "columnOrder" } };
    }
    return { equal: false, mismatch: { kind: "rows", missing: missing[0], extra: extra[0] } };
}
