/**
 * Autocomplete for the SQL editor: SQL keywords and functions, the live database's tables and
 * their columns, and the dot commands of the sqlite3 shell.
 *
 * Pure text in, options out, so it can be tested without an editor; `components/console/codemirror.ts`
 * hands the options to CodeMirror. A keyword comes back in the case the learner started typing it in
 * (`se` → `select`, `SE` → `SELECT`); names come back as they are stored.
 */

import { lex, type Token } from "@mastery/sql-engine";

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
    // More of SQLite that the playground invites: schema changes, CTEs, window functions.
    "RECURSIVE",
    "IF",
    "UNIQUE",
    "DEFAULT",
    "CHECK",
    "REFERENCES",
    "FOREIGN",
    "AUTOINCREMENT",
    "ADD",
    "COLUMN",
    "RENAME",
    "TO",
    "INDEX",
    "VIEW",
    "GLOB",
    "ESCAPE",
    "COLLATE",
    "NOCASE",
    "RETURNING",
    "OVER",
    "PARTITION",
    "BEGIN",
    "COMMIT",
    "ROLLBACK",
    "TOTAL",
    "GROUP_CONCAT",
    "IIF",
    "PRINTF",
    "RANDOM",
    "TIME",
    "ROW_NUMBER",
    "RANK",
    "DENSE_RANK",
    "LAG",
    "LEAD",
] as const;

export const DOT_COMMANDS = [".tables", ".schema", ".help", ".clear"] as const;

/** The words in SQL_KEYWORDS that are functions: shown with their own icon, and offered after a value is expected. */
export const SQL_FUNCTIONS: ReadonlySet<string> = new Set([
    "COUNT",
    "SUM",
    "AVG",
    "MIN",
    "MAX",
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
    "TOTAL",
    "GROUP_CONCAT",
    "IIF",
    "PRINTF",
    "RANDOM",
    "TIME",
    "ROW_NUMBER",
    "RANK",
    "DENSE_RANK",
    "LAG",
    "LEAD",
]);

export interface SchemaTable {
    name: string;
    columns: readonly string[];
}

export type SqlOptionType = "keyword" | "function" | "table" | "column" | "command";

export interface SqlOption {
    label: string;
    type: SqlOptionType;
    /** Where a column comes from ("products"), shown next to it. */
    detail?: string;
}

export interface SqlCompletions {
    /** Where the word being completed starts; the chosen option replaces from here to the caret. */
    from: number;
    options: SqlOption[];
}

/** After these keywords a table name is what comes next. */
const TABLE_CONTEXT = new Set(["FROM", "JOIN", "INTO", "UPDATE", "TABLE", "EXISTS"]);

const isName = (token: Token | undefined) => token?.kind === "word" || token?.kind === "quotedIdentifier";
const unquote = (token: Token) => (token.kind === "quotedIdentifier" ? token.text.slice(1, -1) : token.text);

/**
 * Which table a qualifier (`p` in `p.price`) stands for: the table itself, or an alias given after
 * FROM or JOIN (`products p`, `products AS p`).
 */
function resolveQualifier(tokens: Token[], qualifier: string, tables: readonly SchemaTable[]): SchemaTable | undefined {
    const lower = qualifier.toLowerCase();
    const direct = tables.find(table => table.name.toLowerCase() === lower);
    if (direct) return direct;
    const words = tokens.filter(token => token.kind !== "space" && token.kind !== "comment");
    for (let index = 0; index < words.length; index++) {
        const word = words[index]!;
        if (word.upper !== "FROM" && word.upper !== "JOIN") continue;
        const tableToken = words[index + 1];
        if (!tableToken || !isName(tableToken)) continue;
        let aliasToken = words[index + 2];
        if (aliasToken?.upper === "AS") aliasToken = words[index + 3];
        if (aliasToken && isName(aliasToken) && unquote(aliasToken).toLowerCase() === lower) {
            const name = unquote(tableToken).toLowerCase();
            return tables.find(table => table.name.toLowerCase() === name);
        }
    }
    return undefined;
}

const startsWith = (label: string, word: string) => label.toLowerCase().startsWith(word.toLowerCase());

/**
 * What to offer for the word that ends at `pos` in `text`, or null when there is nothing to offer.
 *
 * Nothing is offered inside a string or a comment, right after AS (a new name), for an empty word
 * unless the learner asked (`explicit`, Ctrl+Space), or when the word already is a whole keyword or
 * name (`IN` is not `INSERT`): a list that is not needed is only in the way.
 */
export function sqlCompletions(
    text: string,
    pos: number,
    tables: readonly SchemaTable[],
    explicit = false,
): SqlCompletions | null {
    const before = text.slice(0, pos);

    // Dot commands: only when the whole script so far is one.
    const dot = /^\s*(\.[a-z]*)$/i.exec(before);
    if (dot) {
        const word = dot[1]!;
        const options = DOT_COMMANDS.filter(command => command.startsWith(word.toLowerCase()) && command !== word);
        return options.length
            ? { from: pos - word.length, options: options.map(label => ({ label, type: "command" })) }
            : null;
    }

    const { tokens, unterminated } = lex(before);
    let last = tokens[tokens.length - 1];
    // Inside a string, a comment or an unfinished quoted name, there is nothing to complete.
    if (unterminated || last?.kind === "string" || last?.kind === "comment" || last?.kind === "number") return null;

    const current = last?.kind === "word" && last.end === pos ? last : undefined;
    const word = current?.text ?? "";
    const from = pos - word.length;
    const previous = tokens.slice(0, current ? -1 : undefined).filter(token => token.kind !== "space");
    last = previous[previous.length - 1];

    // `table.` or `alias.`: only that table's columns.
    if (last?.kind === "punct" && last.text === ".") {
        const qualifier = previous[previous.length - 2];
        if (!qualifier || !isName(qualifier)) return null;
        // The alias may be given after the cursor (`SELECT p.| FROM products p`): look at the whole script.
        const table = resolveQualifier(lex(text).tokens, unquote(qualifier), tables);
        if (!table) return null;
        const options = table.columns
            .filter(column => startsWith(column, word))
            .map((column): SqlOption => ({ label: column, type: "column", detail: table.name }));
        if (
            !explicit &&
            (!options.length || options.some(option => option.label.toLowerCase() === word.toLowerCase()))
        ) {
            return null;
        }
        return options.length ? { from, options } : null;
    }

    if (!word && !explicit) return null;
    // After AS comes a new name the learner makes up: offering `name` for `n` would only get in the way.
    if (!explicit && last?.upper === "AS") return null;

    const lowerCase = word !== "" && word === word.toLowerCase();
    const keywordCase = (keyword: string) => (lowerCase ? keyword.toLowerCase() : keyword);
    const columnsBy = new Map<string, string[]>();
    for (const table of tables) {
        for (const column of table.columns) columnsBy.set(column, [...(columnsBy.get(column) ?? []), table.name]);
    }

    const tableOptions = tables
        .filter(table => startsWith(table.name, word))
        .map((table): SqlOption => ({ label: table.name, type: "table" }));
    const columnOptions = [...columnsBy]
        .filter(([column]) => startsWith(column, word))
        .map(([column, owners]): SqlOption => ({ label: column, type: "column", detail: owners.join(", ") }));
    const keywordOptions = SQL_KEYWORDS.filter(keyword => startsWith(keyword, word)).map(
        (keyword): SqlOption => ({
            label: keywordCase(keyword),
            type: SQL_FUNCTIONS.has(keyword) ? "function" : "keyword",
        }),
    );

    // A whole word needs no list.
    const all = [...tableOptions, ...columnOptions, ...keywordOptions];
    if (!explicit && all.some(option => option.label.toLowerCase() === word.toLowerCase())) return null;

    // The order says what fits here: a table after FROM, a keyword to start a statement, else names first.
    const statementStart = !last || (last.kind === "punct" && last.text === ";");
    const ordered = statementStart
        ? [...keywordOptions.filter(option => option.type === "keyword"), ...tableOptions, ...columnOptions]
        : last && TABLE_CONTEXT.has(last.upper)
          ? [...tableOptions, ...keywordOptions, ...columnOptions]
          : [...columnOptions, ...tableOptions, ...keywordOptions];
    const unique = ordered.filter(
        (option, index) => ordered.findIndex(other => other.label === option.label) === index,
    );
    return unique.length ? { from, options: unique } : null;
}
