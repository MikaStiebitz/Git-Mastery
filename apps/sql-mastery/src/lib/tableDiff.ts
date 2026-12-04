import type { ResultSet } from "@mastery/sql-engine";

/**
 * What changed in one table since the level started, row by row.
 *
 * Both sides are read with `SELECT rowid AS __rowid, *`, so a row keeps its identity while its
 * values change. A row whose rowid only exists now was added; one whose rowid is gone was deleted
 * and is still shown, struck through, where it used to be, because seeing what a DELETE removed is
 * the point. Cells are compared by column name on SQLite's own rendering, so `3` and `3.0` differ
 * just as they do on screen.
 */

export const ROWID_COLUMN = "__rowid";

export type RowState = "same" | "added" | "changed" | "removed";

export interface DiffRow {
    key: string;
    state: RowState;
    /** Display text per column of `columns`. */
    cells: string[];
    /** For changed rows: which columns differ. */
    changedColumns: ReadonlySet<number>;
    /**
     * For changed rows: what each column held when the level started, to show "old → new". A column
     * that did not exist then (ALTER TABLE … ADD COLUMN) has no old value: undefined, not "".
     */
    before?: (string | undefined)[];
}

export interface TableDiff {
    columns: string[];
    rows: DiffRow[];
    counts: Record<Exclude<RowState, "same">, number>;
}

function split(set: ResultSet) {
    const rowidIndex = set.columns.indexOf(ROWID_COLUMN);
    const columns = set.columns.filter((_, index) => index !== rowidIndex);
    const rows = set.display.map((cells, index) => ({
        rowid: rowidIndex === -1 ? `#${index}` : cells[rowidIndex]!,
        values: new Map(set.columns.map((name, column) => [name, cells[column]!] as const)),
    }));
    return { columns, rows };
}

/**
 * `before` is the table as the level started (undefined for a table the learner created), `after`
 * how it is now. The result's columns are the current ones.
 */
export function diffTable(before: ResultSet | undefined, after: ResultSet): TableDiff {
    const now = split(after);
    const then = before ? split(before) : { columns: [], rows: [] };
    const thenById = new Map(then.rows.map(row => [row.rowid, row]));
    const nowIds = new Set(now.rows.map(row => row.rowid));
    const counts = { added: 0, changed: 0, removed: 0 };

    const current: (DiffRow & { order: number })[] = now.rows.map(row => {
        const cells = now.columns.map(column => row.values.get(column) ?? "");
        const old = thenById.get(row.rowid);
        if (!old) {
            if (before) counts.added++;
            return {
                key: row.rowid,
                state: before ? "added" : "same",
                cells,
                changedColumns: new Set(),
                order: Number(row.rowid),
            };
        }
        const changedColumns = new Set(
            now.columns.flatMap((column, index) => (old.values.get(column) !== row.values.get(column) ? [index] : [])),
        );
        if (changedColumns.size) counts.changed++;
        return {
            key: row.rowid,
            state: changedColumns.size ? "changed" : "same",
            cells,
            changedColumns,
            ...(changedColumns.size ? { before: now.columns.map(column => old.values.get(column)) } : {}),
            order: Number(row.rowid),
        };
    });

    const removed = then.rows
        .filter(row => !nowIds.has(row.rowid))
        .map(row => {
            counts.removed++;
            return {
                key: `removed-${row.rowid}`,
                state: "removed" as const,
                cells: now.columns.map(column => row.values.get(column) ?? ""),
                changedColumns: new Set<number>(),
                order: Number(row.rowid),
            };
        });

    // Deleted rows go back to where they were. Rows keep the order the query returned them in;
    // a deleted row is placed before the first current row with a larger rowid.
    const rows: DiffRow[] = [...current];
    for (const ghost of removed) {
        const at = current.findIndex(row => row.order > ghost.order);
        const position = at === -1 ? rows.length : rows.indexOf(current[at]!);
        rows.splice(position, 0, ghost);
    }

    return {
        columns: now.columns,
        rows: rows.map(({ key, state, cells, changedColumns, before }) => ({
            key,
            state,
            cells,
            changedColumns,
            ...(before ? { before } : {}),
        })),
        counts,
    };
}
