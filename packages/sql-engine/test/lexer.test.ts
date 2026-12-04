import { describe, expect, it } from "vitest";

import { isCompleteStatement, lex, splitStatements, statementKind, usesKeyword, wordsOf } from "../src/lexer";

describe("lex", () => {
    it("keeps strings, quoted identifiers and comments apart from keywords", () => {
        const kinds = lex(`SELECT 'JOIN me', "order", [group], \`x\` -- WHERE\n/* GROUP BY */ FROM t`)
            .tokens.filter(token => token.kind !== "space")
            .map(token => token.kind);
        expect(kinds).toEqual([
            "word",
            "string",
            "punct",
            "quotedIdentifier",
            "punct",
            "quotedIdentifier",
            "punct",
            "quotedIdentifier",
            "comment",
            "comment",
            "word",
            "word",
        ]);
    });

    it("reads doubled quotes inside a string as part of it", () => {
        const strings = lex(`SELECT 'it''s', "a""b"`).tokens.filter(token => token.kind !== "space");
        expect(strings[1]!.text).toBe(`'it''s'`);
        expect(strings[3]!.text).toBe(`"a""b"`);
    });

    it("reads numbers, hex numbers, exponents and blobs", () => {
        const tokens = lex("1 2.5 .5 1e3 0x1F x'0aff'").tokens.filter(token => token.kind !== "space");
        expect(tokens.map(token => [token.kind, token.text])).toEqual([
            ["number", "1"],
            ["number", "2.5"],
            ["number", ".5"],
            ["number", "1e3"],
            ["number", "0x1F"],
            ["blob", "x'0aff'"],
        ]);
    });

    it("keeps two-character operators together", () => {
        const punct = lex("a <> b || c <= d >= e != f").tokens.filter(token => token.kind === "punct");
        expect(punct.map(token => token.text)).toEqual(["<>", "||", "<=", ">=", "!="]);
    });

    it("reports input that ends inside a string or comment", () => {
        expect(lex("SELECT 'open").unterminated).toBe(true);
        expect(lex("SELECT 1 /* open").unterminated).toBe(true);
        expect(lex('SELECT "open').unterminated).toBe(true);
        expect(lex("SELECT 1 -- a line comment never needs closing").unterminated).toBe(false);
    });
});

describe("splitStatements", () => {
    it("splits on semicolons outside strings and comments", () => {
        expect(splitStatements("SELECT 1; SELECT ';' ; -- a; b\nSELECT 2;")).toEqual([
            "SELECT 1",
            "SELECT ';'",
            "-- a; b\nSELECT 2",
        ]);
    });

    it("keeps a trigger body in one statement", () => {
        const script = `CREATE TRIGGER t AFTER INSERT ON a BEGIN UPDATE b SET n = n + 1; INSERT INTO c VALUES (CASE WHEN 1 THEN 2 END); END; SELECT 1;`;
        expect(splitStatements(script)).toHaveLength(2);
        expect(splitStatements(script)[1]).toBe("SELECT 1");
    });

    it("keeps a last statement without a semicolon and drops empty ones", () => {
        expect(splitStatements(";; SELECT 1;  ; SELECT 2")).toEqual(["SELECT 1", "SELECT 2"]);
        expect(splitStatements("  -- only a comment\n")).toEqual([]);
    });
});

describe("isCompleteStatement", () => {
    it("is complete only after a closing semicolon", () => {
        expect(isCompleteStatement("SELECT * FROM t;")).toBe(true);
        expect(isCompleteStatement("SELECT * FROM t;  -- done")).toBe(true);
        expect(isCompleteStatement("SELECT * FROM t")).toBe(false);
        expect(isCompleteStatement("SELECT ';")).toBe(false);
        expect(isCompleteStatement("SELECT 1 /* ; */")).toBe(false);
        expect(isCompleteStatement(";")).toBe(false);
        expect(isCompleteStatement("")).toBe(false);
    });

    it("waits for the END of a trigger body", () => {
        expect(isCompleteStatement("CREATE TRIGGER t AFTER INSERT ON a BEGIN DELETE FROM b;")).toBe(false);
        expect(isCompleteStatement("CREATE TRIGGER t AFTER INSERT ON a BEGIN DELETE FROM b; END;")).toBe(true);
    });
});

describe("statementKind", () => {
    it.each([
        ["SELECT 1", "query"],
        ["  with x as (select 1) select * from x", "query"],
        ["WITH r AS (SELECT 'a' AS n) INSERT INTO t (name) SELECT n FROM r", "insert"],
        ["with recursive c(x) as (select 1 union all select x + 1 from c where x < 3) select x from c", "query"],
        ["WITH a(v) AS (SELECT 1), b AS MATERIALIZED (SELECT (2)) UPDATE t SET v = (SELECT v FROM a)", "update"],
        ["WITH gone AS (SELECT id FROM t) DELETE FROM t WHERE id IN gone", "delete"],
        ["WITH x AS (SELECT 1) REPLACE INTO t SELECT * FROM x", "insert"],
        ["-- comment\nINSERT INTO t VALUES (1)", "insert"],
        ["update t set a = 1", "update"],
        ["DELETE FROM t", "delete"],
        ["CREATE TABLE t (a)", "ddl"],
        ["drop table t", "ddl"],
        ["BEGIN", "transaction"],
        ["PRAGMA table_info(t)", "pragma"],
        ["ATTACH 'x' AS y", "other"],
    ])("%s is a %s", (sql, kind) => {
        expect(statementKind(sql)).toBe(kind);
    });
});

describe("usesKeyword", () => {
    it("matches keyword phrases as consecutive words", () => {
        const sql = "SELECT name FROM kunden k JOIN bestellungen b ON b.kunde_id = k.id ORDER BY name";
        expect(usesKeyword(sql, "JOIN")).toBe(true);
        expect(usesKeyword(sql, "order by")).toBe(true);
        expect(usesKeyword(sql, "GROUP BY")).toBe(false);
    });

    it("ignores keywords inside strings, comments and identifiers", () => {
        expect(usesKeyword("SELECT 'JOIN' FROM t -- JOIN", "JOIN")).toBe(false);
        expect(usesKeyword("SELECT order_date FROM t", "ORDER")).toBe(false);
        expect(usesKeyword(`SELECT "join" FROM t`, "JOIN")).toBe(false);
    });

    it("lists the words in upper case", () => {
        expect(wordsOf("select a from t where b = 'x'")).toEqual(["SELECT", "A", "FROM", "T", "WHERE", "B"]);
    });
});
