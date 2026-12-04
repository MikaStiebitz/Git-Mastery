/**
 * Tab completion for the console: SQL keywords, the database's tables and their columns.
 *
 * Only the word right before the caret is completed. A keyword comes back in the case the learner
 * started typing it in (`sel` → `select`, `SEL` → `SELECT`); names come back as they are stored.
 */

export const SQL_KEYWORDS = [
    "SELECT",
    "DISTINCT",
    "FROM",
    "WHERE",
    "AND",
    "OR",
    "NOT",
    "IN",
    "BETWEEN",
    "LIKE",
    "IS",
    "NULL",
    "AS",
    "ORDER",
    "BY",
    "ASC",
    "DESC",
    "LIMIT",
    "OFFSET",
    "GROUP",
    "HAVING",
    "JOIN",
    "LEFT",
    "RIGHT",
    "FULL",
    "INNER",
    "OUTER",
    "CROSS",
    "ON",
    "USING",
    "UNION",
    "ALL",
    "EXCEPT",
    "INTERSECT",
    "EXISTS",
    "WITH",
    "CASE",
    "WHEN",
    "THEN",
    "ELSE",
    "END",
    "INSERT",
    "INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE",
    "CREATE",
    "TABLE",
    "DROP",
    "ALTER",
    "INTEGER",
    "REAL",
    "TEXT",
    "PRIMARY",
    "KEY",
    "COUNT",
    "SUM",
    "AVG",
    "MIN",
    "MAX",
    // Functions the advanced course teaches.
    "COALESCE",
    "IFNULL",
    "NULLIF",
    "CAST",
    "ROUND",
    "ABS",
    "LENGTH",
    "UPPER",
    "LOWER",
    "TRIM",
    "SUBSTR",
    "INSTR",
    "REPLACE",
    "DATE",
    "DATETIME",
    "STRFTIME",
    "JULIANDAY",
] as const;

export const DOT_COMMANDS = [".tables", ".schema", ".help", ".clear"] as const;

export interface CompletionContext {
    tables: readonly string[];
    columns: readonly string[];
}

export interface Completion {
    /** Where the word being completed starts in the text. */
    start: number;
    /** Every candidate, in display form. */
    candidates: string[];
    /** The text to put in place of the word: the single candidate, or the longest common prefix. */
    replacement: string;
}

const WORD_BEFORE_CARET = /[.A-Za-z_][A-Za-z0-9_]*$/;

function commonPrefix(words: string[]): string {
    if (words.length === 0) return "";
    let prefix = words[0]!;
    for (const word of words.slice(1)) {
        let length = 0;
        while (
            length < prefix.length &&
            length < word.length &&
            prefix[length]!.toLowerCase() === word[length]!.toLowerCase()
        ) {
            length++;
        }
        prefix = prefix.slice(0, length);
    }
    return prefix;
}

/** Completes the word before `caret` in `text`, or returns undefined when nothing fits. */
export function complete(text: string, caret: number, context: CompletionContext): Completion | undefined {
    const before = text.slice(0, caret);
    const match = WORD_BEFORE_CARET.exec(before);
    if (!match) return undefined;
    const word = match[0];
    const start = caret - word.length;

    // Dot commands only at the very start of the input.
    if (word.startsWith(".")) {
        if (before.trimStart() !== word) return undefined;
        const candidates = DOT_COMMANDS.filter(command => command.startsWith(word.toLowerCase()));
        return finish(word, start, [...candidates]);
    }

    const lower = word.toLowerCase();
    const names = [...new Set([...context.tables, ...context.columns])].filter(name =>
        name.toLowerCase().startsWith(lower),
    );
    const upper = word === word.toUpperCase();
    const keywords = SQL_KEYWORDS.filter(keyword => keyword.toLowerCase().startsWith(lower)).map(keyword =>
        upper ? keyword : keyword.toLowerCase(),
    );
    // Names first: they are what a learner is least likely to remember how to spell.
    const candidates = [...new Set([...names, ...keywords])].filter(candidate => candidate.toLowerCase() !== lower);
    return finish(word, start, candidates);
}

function finish(word: string, start: number, candidates: string[]): Completion | undefined {
    if (candidates.length === 0) return undefined;
    if (candidates.length === 1) return { start, candidates, replacement: candidates[0]! };
    const prefix = commonPrefix(candidates);
    // Keep what was typed when the candidates share nothing beyond it.
    const replacement = prefix.length > word.length ? candidates[0]!.slice(0, prefix.length) : word;
    return { start, candidates, replacement };
}

/** What a press of Tab should do in the console. */
export type TabAction =
    /** Put `text` in the input with the caret at `caret`, and show `completion` if there is a choice left. */
    | { kind: "insert"; text: string; caret: number; completion?: Completion }
    /** Nothing to insert: only show the candidates. */
    | { kind: "show"; completion: Completion }
    /** Leave Tab alone, so it moves focus on as usual. */
    | { kind: "pass" };

const sameCompletion = (a: Completion, b: Completion) =>
    a.start === b.start &&
    a.candidates.length === b.candidates.length &&
    a.candidates.every((candidate, index) => candidate === b.candidates[index]);

/**
 * Decides what Tab does. The first Tab on an ambiguous word shows the candidates; a further Tab that
 * would change nothing gives Tab back to the browser, so a keyboard user is never stuck in the input.
 */
export function tabComplete(text: string, caret: number, context: CompletionContext, shown?: Completion): TabAction {
    const found = complete(text, caret, context);
    if (!found) return { kind: "pass" };
    if (found.replacement === text.slice(found.start, caret)) {
        return shown && sameCompletion(shown, found) ? { kind: "pass" } : { kind: "show", completion: found };
    }
    return {
        kind: "insert",
        text: text.slice(0, found.start) + found.replacement + text.slice(caret),
        caret: found.start + found.replacement.length,
        completion: found.candidates.length > 1 ? found : undefined,
    };
}
