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
    "INNER",
    "ON",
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
