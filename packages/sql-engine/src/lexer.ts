/**
 * A small SQL lexer, enough to reason about what a learner typed without a full parser.
 *
 * It knows SQLite's quoting rules ('text', "identifier", `identifier`, [identifier]), both comment
 * styles and numbers, so a keyword inside a string (`WHERE note = 'JOIN me'`) is never mistaken for
 * the keyword itself. Everything that needs to look at SQL text (requirement checks, the console's
 * "is this statement finished?", statement kinds) goes through here.
 */

export type TokenKind = "word" | "quotedIdentifier" | "string" | "number" | "blob" | "punct" | "comment" | "space";

export interface Token {
    kind: TokenKind;
    /** The exact source text, quotes included. */
    text: string;
    /** For words: the text in upper case, for case-insensitive keyword checks. */
    upper: string;
    start: number;
    end: number;
}

export interface LexResult {
    tokens: Token[];
    /** The input ends inside a string, quoted identifier or block comment. */
    unterminated: boolean;
}

const isWordStart = (ch: string) => /[A-Za-z_\u0080-￿]/.test(ch);
const isWordPart = (ch: string) => /[A-Za-z0-9_$\u0080-￿]/.test(ch);
const isDigit = (ch: string) => ch >= "0" && ch <= "9";

export function lex(sql: string): LexResult {
    const tokens: Token[] = [];
    let unterminated = false;
    let i = 0;
    const push = (kind: TokenKind, start: number, end: number) => {
        const text = sql.slice(start, end);
        tokens.push({ kind, text, upper: kind === "word" ? text.toUpperCase() : text, start, end });
    };

    while (i < sql.length) {
        const ch = sql[i]!;
        const start = i;

        if (/\s/.test(ch)) {
            while (i < sql.length && /\s/.test(sql[i]!)) i++;
            push("space", start, i);
            continue;
        }
        if (ch === "-" && sql[i + 1] === "-") {
            while (i < sql.length && sql[i] !== "\n") i++;
            push("comment", start, i);
            continue;
        }
        if (ch === "/" && sql[i + 1] === "*") {
            const close = sql.indexOf("*/", i + 2);
            if (close === -1) {
                unterminated = true;
                i = sql.length;
            } else {
                i = close + 2;
            }
            push("comment", start, i);
            continue;
        }
        if ((ch === "x" || ch === "X") && sql[i + 1] === "'") {
            i = readQuoted(sql, i + 1, "'");
            if (i < 0) {
                unterminated = true;
                i = sql.length;
            }
            push("blob", start, i);
            continue;
        }
        if (ch === "'" || ch === '"' || ch === "`") {
            i = readQuoted(sql, i, ch);
            if (i < 0) {
                unterminated = true;
                i = sql.length;
            }
            push(ch === "'" ? "string" : "quotedIdentifier", start, i);
            continue;
        }
        if (ch === "[") {
            const close = sql.indexOf("]", i + 1);
            if (close === -1) {
                unterminated = true;
                i = sql.length;
            } else {
                i = close + 1;
            }
            push("quotedIdentifier", start, i);
            continue;
        }
        if (isDigit(ch) || (ch === "." && isDigit(sql[i + 1] ?? ""))) {
            i = readNumber(sql, i);
            push("number", start, i);
            continue;
        }
        if (isWordStart(ch)) {
            while (i < sql.length && isWordPart(sql[i]!)) i++;
            push("word", start, i);
            continue;
        }
        // Two-character operators first, so `<>` and `||` stay one token.
        const two = sql.slice(i, i + 2);
        if (["<>", "<=", ">=", "!=", "==", "||", "<<", ">>", "->"].includes(two)) {
            i += two === "->" && sql[i + 2] === ">" ? 3 : 2;
            push("punct", start, i);
            continue;
        }
        i++;
        push("punct", start, i);
    }

    return { tokens, unterminated };
}

/** Index just past the closing quote, honouring doubled quotes (`'it''s'`), or -1 if it never closes. */
function readQuoted(sql: string, openAt: number, quote: string): number {
    let i = openAt + 1;
    while (i < sql.length) {
        if (sql[i] === quote) {
            if (sql[i + 1] === quote) {
                i += 2;
                continue;
            }
            return i + 1;
        }
        i++;
    }
    return -1;
}

function readNumber(sql: string, from: number): number {
    let i = from;
    if (sql[i] === "0" && (sql[i + 1] === "x" || sql[i + 1] === "X")) {
        i += 2;
        while (i < sql.length && /[0-9a-fA-F]/.test(sql[i]!)) i++;
        return i;
    }
    while (i < sql.length && (isDigit(sql[i]!) || sql[i] === "_")) i++;
    if (sql[i] === ".") {
        i++;
        while (i < sql.length && (isDigit(sql[i]!) || sql[i] === "_")) i++;
    }
    if ((sql[i] === "e" || sql[i] === "E") && /[0-9+-]/.test(sql[i + 1] ?? "")) {
        i += 2;
        while (i < sql.length && isDigit(sql[i]!)) i++;
    }
    return i;
}

/** Tokens that carry meaning: no whitespace, no comments. */
export function significant(tokens: Token[]): Token[] {
    return tokens.filter(token => token.kind !== "space" && token.kind !== "comment");
}

/**
 * The semicolons that end a statement: not inside a string, an identifier or a comment (the lexer
 * already keeps those apart), and not inside a trigger body (`CREATE TRIGGER … BEGIN …; …; END;`),
 * where semicolons separate the body's own statements.
 */
function statementBoundaries(tokens: Token[]): Set<Token> {
    const boundaries = new Set<Token>();
    let depth = 0;
    let sawCreate = false;
    let inTriggerHeader = false;

    for (const token of tokens) {
        if (token.kind === "word") {
            if (token.upper === "CREATE") sawCreate = true;
            else if (sawCreate && token.upper === "TRIGGER") inTriggerHeader = true;

            if (inTriggerHeader && token.upper === "BEGIN") {
                depth++;
                inTriggerHeader = false;
            } else if (depth > 0 && token.upper === "CASE") {
                depth++;
            } else if (depth > 0 && token.upper === "END") {
                depth--;
            }
        } else if (token.kind === "punct" && token.text === ";" && depth === 0) {
            boundaries.add(token);
            sawCreate = false;
            inTriggerHeader = false;
        }
    }
    return boundaries;
}

/**
 * Splits a script into statements at the semicolons that end one. Empty statements are dropped,
 * and each statement keeps its own text, trimmed, without the trailing semicolon.
 */
export function splitStatements(sql: string): string[] {
    const { tokens } = lex(sql);
    const boundaries = statementBoundaries(tokens);
    const statements: string[] = [];
    let begin = 0;
    const take = (end: number) => {
        const text = sql.slice(begin, end);
        if (significant(lex(text).tokens).length > 0) statements.push(text.trim());
    };
    for (const token of tokens) {
        if (boundaries.has(token)) {
            take(token.start);
            begin = token.end;
        }
    }
    take(sql.length);
    return statements;
}

/**
 * Whether the console should run what was typed: nothing is left open and the last meaningful
 * token is a semicolon that ends a statement. This is the browser's `sqlite3_complete()`.
 */
export function isCompleteStatement(sql: string): boolean {
    const { tokens, unterminated } = lex(sql);
    if (unterminated) return false;
    const meaningful = significant(tokens);
    const last = meaningful[meaningful.length - 1];
    if (!last || last.text !== ";") return false;
    return statementBoundaries(tokens).has(last) && meaningful.some(token => token.text !== ";");
}

export type StatementKind = "query" | "insert" | "update" | "delete" | "ddl" | "transaction" | "pragma" | "other";

/**
 * The verb of a statement that starts with `WITH`: the first word after the closing parenthesis of
 * the last common table expression. `WITH r AS (SELECT 1) INSERT INTO t SELECT * FROM r` is an
 * INSERT; a CTE that cannot be read to its end counts as a query.
 */
function verbAfterWith(tokens: Token[]): string {
    let depth = 0;
    for (let index = 1; index < tokens.length; index++) {
        const token = tokens[index]!;
        if (token.kind !== "punct") continue;
        if (token.text === "(") depth++;
        else if (token.text === ")" && depth > 0) {
            depth--;
            const next = tokens[index + 1];
            // `name(a, b) AS (…)`: a column list is followed by AS, the CTE body by `,` or the verb.
            if (depth === 0 && next?.kind === "word" && next.upper !== "AS") return next.upper;
        }
    }
    return "SELECT";
}

/** What kind of statement this is, from its verb (a leading `WITH` is looked past). */
export function statementKind(statement: string): StatementKind {
    const tokens = significant(lex(statement).tokens);
    let first = tokens.find(token => token.kind === "word")?.upper;
    if (first === "WITH" && tokens[0]?.upper === "WITH") first = verbAfterWith(tokens);
    switch (first) {
        case "SELECT":
        case "WITH":
        case "VALUES":
        case "EXPLAIN":
            return "query";
        case "INSERT":
        case "REPLACE":
            return "insert";
        case "UPDATE":
            return "update";
        case "DELETE":
            return "delete";
        case "CREATE":
        case "DROP":
        case "ALTER":
            return "ddl";
        case "BEGIN":
        case "COMMIT":
        case "END":
        case "ROLLBACK":
        case "SAVEPOINT":
        case "RELEASE":
            return "transaction";
        case "PRAGMA":
            return "pragma";
        default:
            return "other";
    }
}

/** The upper-cased keywords and identifiers a statement uses, outside strings and comments. */
export function wordsOf(sql: string): string[] {
    return significant(lex(sql).tokens)
        .filter(token => token.kind === "word")
        .map(token => token.upper);
}

/**
 * Whether the SQL uses a keyword phrase such as `JOIN`, `GROUP BY` or `ORDER BY`. A phrase matches
 * consecutive words, so `ORDER BY` does not match `ORDER` in a column called `order_date`.
 */
export function usesKeyword(sql: string, phrase: string): boolean {
    const words = wordsOf(sql);
    const wanted = phrase.trim().toUpperCase().split(/\s+/);
    for (let i = 0; i + wanted.length <= words.length; i++) {
        if (wanted.every((word, offset) => words[i + offset] === word)) return true;
    }
    return false;
}
