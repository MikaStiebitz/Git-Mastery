import { describe, expect, it } from "vitest";

import { compareResultSets, sameValue } from "../src/compare";
import type { ResultSet, SqlValue } from "../src/types";

const set = (columns: string[], rows: SqlValue[][]): ResultSet => ({
    columns,
    rows,
    types: rows.map(row => row.map(() => "text" as const)),
    display: rows.map(row => row.map(String)),
    truncated: false,
});

describe("sameValue", () => {
    it("treats integers and reals with the same value as equal", () => {
        expect(sameValue(3, 3.0)).toBe(true);
        expect(sameValue(0.1 + 0.2, 0.3)).toBe(true);
        expect(sameValue(1, 1.0001)).toBe(false);
    });

    it("compares big integers exactly", () => {
        expect(sameValue(9223372036854775807n, 9223372036854775807n)).toBe(true);
        expect(sameValue(9223372036854775807n, 9223372036854775806n)).toBe(false);
        expect(sameValue(9007199254740993n, 9007199254740992)).toBe(false);
        expect(sameValue(5n, 5)).toBe(true);
    });

    it("keeps text case-sensitive and separate from numbers", () => {
        expect(sameValue("Anna", "anna")).toBe(false);
        expect(sameValue("3", 3)).toBe(false);
    });

    it("treats NULL as equal only to NULL", () => {
        expect(sameValue(null, null)).toBe(true);
        expect(sameValue(null, 0)).toBe(false);
        expect(sameValue("", null)).toBe(false);
    });

    it("compares blobs byte by byte", () => {
        expect(sameValue(new Uint8Array([1, 2]), new Uint8Array([1, 2]))).toBe(true);
        expect(sameValue(new Uint8Array([1, 2]), new Uint8Array([1, 3]))).toBe(false);
    });

    it("handles infinities", () => {
        expect(sameValue(Infinity, Infinity)).toBe(true);
        expect(sameValue(Infinity, -Infinity)).toBe(false);
    });
});

describe("compareResultSets", () => {
    const expected = set(
        ["name", "stadt"],
        [
            ["Anna", "Berlin"],
            ["Ben", "Hamburg"],
            ["Anna", "Berlin"],
        ],
    );

    it("accepts the same rows in any order when order does not matter, duplicates included", () => {
        const actual = set(
            ["n", "s"],
            [
                ["Ben", "Hamburg"],
                ["Anna", "Berlin"],
                ["Anna", "Berlin"],
            ],
        );
        expect(compareResultSets(actual, expected, { ordered: false })).toEqual({ equal: true });
    });

    it("rejects a lost duplicate", () => {
        const actual = set(
            ["n", "s"],
            [
                ["Ben", "Hamburg"],
                ["Anna", "Berlin"],
                ["Ben", "Hamburg"],
            ],
        );
        expect(compareResultSets(actual, expected, { ordered: false })).toEqual({
            equal: false,
            mismatch: { kind: "rows", missing: ["Anna", "Berlin"], extra: ["Ben", "Hamburg"] },
        });
    });

    it("reports a wrong order only when order matters", () => {
        const actual = set(
            ["name", "stadt"],
            [
                ["Anna", "Berlin"],
                ["Anna", "Berlin"],
                ["Ben", "Hamburg"],
            ],
        );
        expect(compareResultSets(actual, expected, { ordered: true })).toEqual({
            equal: false,
            mismatch: { kind: "order" },
        });
        expect(compareResultSets(expected, expected, { ordered: true })).toEqual({ equal: true });
    });

    it("explains column and row count mismatches first", () => {
        expect(compareResultSets(set(["name"], [["Anna"], ["Ben"], ["Anna"]]), expected, { ordered: false })).toEqual({
            equal: false,
            mismatch: { kind: "columnCount", expected: 2, actual: 1 },
        });
        expect(compareResultSets(set(["a", "b"], [["Anna", "Berlin"]]), expected, { ordered: false })).toEqual({
            equal: false,
            mismatch: { kind: "rowCount", expected: 3, actual: 1 },
        });
    });

    it("checks column names only when asked, case-insensitively", () => {
        const renamed = set(["Name", "ort"], expected.rows);
        expect(compareResultSets(renamed, expected, { ordered: false })).toEqual({ equal: true });
        expect(compareResultSets(renamed, expected, { ordered: false, columnNames: true })).toEqual({
            equal: false,
            mismatch: { kind: "columnNames", expected: ["name", "stadt"], actual: ["Name", "ort"] },
        });
        expect(
            compareResultSets(set(["NAME", "STADT"], expected.rows), expected, { ordered: false, columnNames: true }),
        ).toEqual({ equal: true });
    });

    it("says when only the column order is wrong", () => {
        const swapped = set(
            ["stadt", "name"],
            [
                ["Hamburg", "Ben"],
                ["Berlin", "Anna"],
                ["Berlin", "Anna"],
            ],
        );
        for (const ordered of [false, true]) {
            expect(compareResultSets(swapped, expected, { ordered })).toEqual({
                equal: false,
                mismatch: { kind: "columnOrder" },
            });
        }
        // Swapping the columns would not fix these rows, so they are just wrong.
        const wrong = set(
            ["stadt", "name"],
            [
                ["Hamburg", "Ben"],
                ["Berlin", "Anna"],
                ["Köln", "Anna"],
            ],
        );
        expect(compareResultSets(wrong, expected, { ordered: false })).toMatchObject({
            equal: false,
            mismatch: { kind: "rows" },
        });
    });

    it("reports a missing result", () => {
        expect(compareResultSets(undefined, expected, { ordered: false })).toEqual({
            equal: false,
            mismatch: { kind: "noResult" },
        });
    });

    it("compares numbers with tolerance inside rows", () => {
        const a = set(["avg"], [[2.0000000000001]]);
        const b = set(["avg"], [[2]]);
        expect(compareResultSets(a, b, { ordered: true })).toEqual({ equal: true });
    });
});
