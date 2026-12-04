/**
 * Writing SQL text from parts: names and values quoted the way a person would write them, so what
 * the builder shows reads like what the learner would type, and is still always correct.
 */

/** SQLite's keywords (sqlite.org/lang_keywords.html). A name that is one of them needs quotes. */
const SQLITE_KEYWORDS = new Set(
    `ABORT ACTION ADD AFTER ALL ALTER ALWAYS ANALYZE AND AS ASC ATTACH AUTOINCREMENT BEFORE BEGIN BETWEEN
    BY CASCADE CASE CAST CHECK COLLATE COLUMN COMMIT CONFLICT CONSTRAINT CREATE CROSS CURRENT CURRENT_DATE
    CURRENT_TIME CURRENT_TIMESTAMP DATABASE DEFAULT DEFERRABLE DEFERRED DELETE DESC DETACH DISTINCT DO DROP
    EACH ELSE END ESCAPE EXCEPT EXCLUDE EXCLUSIVE EXISTS EXPLAIN FAIL FILTER FIRST FOLLOWING FOR FOREIGN FROM
    FULL GENERATED GLOB GROUP GROUPS HAVING IF IGNORE IMMEDIATE IN INDEX INDEXED INITIALLY INNER INSERT
    INSTEAD INTERSECT INTO IS ISNULL JOIN KEY LAST LEFT LIKE LIMIT MATCH MATERIALIZED NATURAL NO NOT NOTHING
    NOTNULL NULL NULLS OF OFFSET ON OR ORDER OTHERS OUTER OVER PARTITION PLAN PRAGMA PRECEDING PRIMARY QUERY
    RAISE RANGE RECURSIVE REFERENCES REGEXP REINDEX RELEASE RENAME REPLACE RESTRICT RETURNING RIGHT ROLLBACK
    ROW ROWS SAVEPOINT SELECT SET TABLE TEMP TEMPORARY THEN TIES TO TRANSACTION TRIGGER UNBOUNDED UNION
    UNIQUE UPDATE USING VACUUM VALUES VIEW VIRTUAL WHEN WHERE WINDOW WITH WITHOUT`.split(/\s+/),
);

export const isSqlKeyword = (word: string) => SQLITE_KEYWORDS.has(word.toUpperCase());

/**
 * A table or column name as SQL: bare when it is a plain word that is not a keyword (`price`),
 * otherwise in double quotes with inner quotes doubled (`"order"`, `"unit price"`).
 */
export function sqlName(name: string): string {
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !isSqlKeyword(name)) return name;
    return `"${name.replaceAll('"', '""')}"`;
}

/** Text as an SQL string literal: single quotes, inner quotes doubled. */
export const sqlString = (text: string) => `'${text.replaceAll("'", "''")}'`;

const NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

export const looksNumeric = (text: string) => NUMBER.test(text.trim());

/**
 * Whether a column holds numbers, from its declared type, by SQLite's affinity rules: INTEGER and
 * REAL affinity, and NUMERIC or DECIMAL. Numbers sit on the right, as in the console's result grid.
 */
export function isNumericType(declared: string | undefined): boolean {
    const type = (declared ?? "").toUpperCase();
    if (type.includes("INT")) return true;
    if (/CHAR|CLOB|TEXT|BLOB/.test(type)) return false;
    return /REAL|FLOA|DOUB|NUM|DEC/.test(type);
}

/** Whether a declared type gives a column text affinity, so a number written there is stored as text. */
export const isTextType = (declared: string | undefined) => /CHAR|CLOB|TEXT/.test((declared ?? "").toUpperCase());

/**
 * A value as an SQL literal. A number stays bare unless the column holds text, where `'2019'` is
 * what the column stores; anything else is a string. `declared` is the column's declared type, when
 * known.
 */
export function sqlLiteral(value: string, declared?: string): string {
    if (looksNumeric(value) && !isTextType(declared)) return value.trim();
    // A decimal comma (`24,99`) in a number column: what a German keyboard, and the decimal keypad
    // of a phone set to German, writes. SQL only knows the dot, and the text '24,99' would never
    // equal or sort like the number. Three digits after the comma read as a thousands separator
    // (`1,000`) as easily, so those are left alone.
    const comma = /^\s*([+-]?\d+),(\d{1,2}|\d{4,})\s*$/.exec(value);
    if (comma && isNumericType(declared)) return `${comma[1]}.${comma[2]}`;
    return sqlString(value);
}
