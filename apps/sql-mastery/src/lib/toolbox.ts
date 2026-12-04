import { lex, significant, type SqlTask } from "@mastery/sql-engine";

import type { Localized } from "~/content/types";

import { sqlName } from "./sqlText";

/**
 * The toolbox ("Werkzeugkasten"): the SQL a level needs, as chips that write a template into the
 * console, plus what earlier levels taught. SQL Mastery's counterpart of Git Mastery's level hand
 * (lib/visualCards.ts in git-mastery).
 *
 * A level's chips come from its solution, its required keywords, the code in its goal and lesson,
 * and the tables it works on. Only keywords and names, never values: a value from the solution
 * (`'Console'`, `20`) would give the answer away.
 */

/** What a hole in a template stands for; the console shows it as a localized word. */
export type HoleName =
    | "columns"
    | "column"
    | "table"
    | "value"
    | "values"
    | "condition"
    | "count"
    | "pattern"
    | "name"
    | "type"
    | "low"
    | "high";

export const HOLE_NAMES: readonly HoleName[] = [
    "columns",
    "column",
    "table",
    "value",
    "values",
    "condition",
    "count",
    "pattern",
    "name",
    "type",
    "low",
    "high",
];

export interface ToolCard {
    /** The keyword phrase or operator, as it is written in SQL. */
    id: string;
    /** What a tap inserts. `{hole}` marks a part to fill in. */
    template: string;
}

/**
 * Every keyword the toolbox knows, in the order a statement uses them. Each id has an explanation
 * under `toolbox.kw.<id>` in the translations.
 */
export const TOOL_CARDS: readonly ToolCard[] = [
    { id: "SELECT", template: "SELECT {columns} FROM {table};" },
    { id: "*", template: "*" },
    { id: "DISTINCT", template: "DISTINCT" },
    { id: "AS", template: "AS {name}" },
    { id: "COUNT", template: "COUNT({column})" },
    { id: "SUM", template: "SUM({column})" },
    { id: "AVG", template: "AVG({column})" },
    { id: "MIN", template: "MIN({column})" },
    { id: "MAX", template: "MAX({column})" },
    { id: "FROM", template: "FROM {table}" },
    { id: "JOIN", template: "JOIN {table} ON {condition}" },
    { id: "LEFT JOIN", template: "LEFT JOIN {table} ON {condition}" },
    { id: "ON", template: "ON {condition}" },
    { id: "WHERE", template: "WHERE {condition}" },
    { id: "=", template: "= {value}" },
    { id: "<>", template: "<> {value}" },
    { id: "<", template: "< {value}" },
    { id: "<=", template: "<= {value}" },
    { id: ">", template: "> {value}" },
    { id: ">=", template: ">= {value}" },
    { id: "AND", template: "AND {condition}" },
    { id: "OR", template: "OR {condition}" },
    { id: "NOT", template: "NOT" },
    { id: "IN", template: "IN ({values})" },
    { id: "BETWEEN", template: "BETWEEN {low} AND {high}" },
    { id: "LIKE", template: "LIKE '{pattern}'" },
    { id: "IS NULL", template: "IS NULL" },
    { id: "IS NOT NULL", template: "IS NOT NULL" },
    { id: "GROUP BY", template: "GROUP BY {column}" },
    { id: "HAVING", template: "HAVING {condition}" },
    { id: "ORDER BY", template: "ORDER BY {column}" },
    { id: "ASC", template: "ASC" },
    { id: "DESC", template: "DESC" },
    { id: "LIMIT", template: "LIMIT {count}" },
    { id: "OFFSET", template: "OFFSET {count}" },
    { id: "INSERT INTO", template: "INSERT INTO {table} ({columns}) VALUES ({values});" },
    { id: "VALUES", template: "VALUES ({values})" },
    { id: "UPDATE", template: "UPDATE {table} SET {column} = {value} WHERE {condition};" },
    { id: "SET", template: "SET {column} = {value}" },
    { id: "DELETE FROM", template: "DELETE FROM {table} WHERE {condition};" },
    { id: "CREATE TABLE", template: "CREATE TABLE {name} ({column} {type});" },
    { id: "DROP TABLE", template: "DROP TABLE {table};" },
    { id: "INTEGER", template: "INTEGER" },
    { id: "REAL", template: "REAL" },
    { id: "TEXT", template: "TEXT" },
    { id: "PRIMARY KEY", template: "PRIMARY KEY" },
];

export type ToolId = (typeof TOOL_CARDS)[number]["id"];

const CARD_BY_ID = new Map(TOOL_CARDS.map(card => [card.id, card]));
const ORDER = new Map(TOOL_CARDS.map((card, index) => [card.id, index]));
/** Phrases of several words, longest first, so `IS NOT NULL` is one keyword and not `NOT`. */
const PHRASES = TOOL_CARDS.map(card => card.id.split(" "))
    .filter(words => words.length > 1)
    .sort((a, b) => b.length - a.length);
const OPERATOR_ALIASES: Record<string, string> = { "!=": "<>", "==": "=" };

const normalize = (phrase: string) => phrase.trim().toUpperCase().replace(/\s+/g, " ");

/** The card for a keyword, whatever its case or spacing (`order  by` finds ORDER BY). */
export function findTool(query: string): ToolCard | undefined {
    const wanted = normalize(query);
    return CARD_BY_ID.get(OPERATOR_ALIASES[wanted] ?? wanted);
}

/** The toolbox keywords a piece of SQL uses, in the order they first appear. Strings never count. */
export function keywordsIn(sql: string): string[] {
    const tokens = significant(lex(sql).tokens);
    const found: string[] = [];
    const add = (id: string) => {
        if (CARD_BY_ID.has(id) && !found.includes(id)) found.push(id);
    };
    for (let index = 0; index < tokens.length; index++) {
        const token = tokens[index]!;
        if (token.kind === "punct") {
            add(OPERATOR_ALIASES[token.text] ?? token.text);
            continue;
        }
        if (token.kind !== "word") continue;
        const phrase = PHRASES.find(words =>
            words.every((word, offset) => {
                const next = tokens[index + offset];
                return next?.kind === "word" && next.upper === word;
            }),
        );
        if (phrase) {
            add(phrase.join(" "));
            index += phrase.length - 1;
        } else {
            add(token.upper);
        }
    }
    return found;
}

/** The code in a text's `backticks`. */
export const codeIn = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map(match => match[1]!);

/** What the toolbox needs to know about a level. `toolbox` replaces the keywords it would find. */
export interface ToolboxLevel {
    task: Pick<SqlTask, "solution" | "requireKeywords">;
    goal: Localized;
    lesson: Localized;
    focusTable: string;
    toolbox?: readonly string[];
}

export interface ToolboxTable {
    name: string;
    columns: readonly { name: string }[];
}

export interface Tool {
    id: string;
    kind: "keyword" | "table" | "column";
    /** What a tap inserts; for names, the name itself. */
    template: string;
    /** A keyword the level checks for: the level is about it. */
    required: boolean;
    /** The level's answer uses it (as opposed to only its lesson's example). */
    inSolution: boolean;
}

export interface Toolbox {
    /** The keywords this level needs, in the order a statement uses them. */
    level: Tool[];
    /** Keywords from earlier levels of the course that this level does not need. */
    known: Tool[];
    /** The tables the level works on, and their columns. */
    names: Tool[];
}

/** The keyword ids of a level, without its earlier levels. */
export function levelKeywords(level: ToolboxLevel): string[] {
    if (level.toolbox) return level.toolbox.map(id => findTool(id)?.id).filter((id): id is string => Boolean(id));
    const required = (level.task.requireKeywords ?? []).map(id => findTool(id)?.id).filter(Boolean);
    const text = [
        level.task.solution,
        ...Object.values(level.goal).flatMap(codeIn),
        ...Object.values(level.lesson).flatMap(codeIn),
    ];
    const ids = new Set<string>([...(required as string[]), ...text.flatMap(keywordsIn)]);
    return [...ids].sort((a, b) => ORDER.get(a)! - ORDER.get(b)!);
}

const keywordTool = (id: string, required = false, inSolution = false): Tool => ({
    id,
    kind: "keyword",
    template: CARD_BY_ID.get(id)!.template,
    required,
    inSolution,
});

/**
 * A level's toolbox. `earlier` are the levels before it in its course; `schema` is the live
 * database's, so a table the learner creates shows up once it exists.
 */
export function getToolbox(
    level: ToolboxLevel,
    earlier: readonly ToolboxLevel[],
    schema: readonly ToolboxTable[],
): Toolbox {
    const required = new Set((level.task.requireKeywords ?? []).map(normalize));
    const inSolution = new Set(keywordsIn(level.task.solution));
    const own = levelKeywords(level);
    const known = new Set(earlier.flatMap(levelKeywords));
    for (const id of own) known.delete(id);

    // All columns of the tables the level works on, not just the ones the answer uses: a list of
    // exactly the right columns would be the answer.
    const words = new Set(significant(lex(level.task.solution).tokens).map(token => token.text.toLowerCase()));
    const tables = schema.filter(table => table.name === level.focusTable || words.has(table.name.toLowerCase()));
    tables.sort((a, b) => Number(b.name === level.focusTable) - Number(a.name === level.focusTable));
    const names: Tool[] = [];
    const seen = new Set<string>();
    for (const table of tables) {
        // A name that needs quotes (`"order"`, `"unit price"`) is inserted with them.
        names.push({
            id: table.name,
            kind: "table",
            template: sqlName(table.name),
            required: false,
            inSolution: false,
        });
        for (const column of table.columns) {
            if (seen.has(column.name)) continue;
            seen.add(column.name);
            names.push({
                id: column.name,
                kind: "column",
                template: sqlName(column.name),
                required: false,
                inSolution: false,
            });
        }
    }

    return {
        level: own.map(id => keywordTool(id, required.has(id), inSolution.has(id))),
        known: [...known].sort((a, b) => ORDER.get(a)! - ORDER.get(b)!).map(id => keywordTool(id)),
        names,
    };
}

export type ToolState = "used" | "next" | "open";

/**
 * Where each chip stands after the latest script: `used` when the script has it, `next` for the one
 * to reach for now, `open` for the rest. Next is the first keyword the grader missed, otherwise the
 * first unused one the level is about, otherwise the first unused one its answer needs. A keyword
 * that only the lesson's example shows is never next.
 */
export function toolStates(
    toolbox: Toolbox,
    lastScript: string,
    missingKeywords: readonly string[] = [],
): Record<string, ToolState> {
    const usedKeywords = new Set(keywordsIn(lastScript));
    const usedNames = new Set(
        significant(lex(lastScript).tokens)
            .filter(token => token.kind === "word" || token.kind === "quotedIdentifier")
            .map(token => (token.kind === "word" ? token.text : token.text.slice(1, -1)).toLowerCase()),
    );
    const states: Record<string, ToolState> = {};
    for (const tool of [...toolbox.level, ...toolbox.known]) {
        states[tool.id] = usedKeywords.has(tool.id) ? "used" : "open";
    }
    for (const tool of toolbox.names) {
        states[`name:${tool.id}`] = usedNames.has(tool.id.toLowerCase()) ? "used" : "open";
    }
    const missing = missingKeywords.map(phrase => findTool(phrase)?.id).find(id => id && id in states);
    const unused = toolbox.level.filter(tool => states[tool.id] !== "used");
    const next = missing ?? (unused.find(tool => tool.required) ?? unused.find(tool => tool.inSolution))?.id;
    if (next) states[next] = "next";
    return states;
}

/** The key a chip's state is stored under in `toolStates`. */
export const stateKey = (tool: Tool) => (tool.kind === "keyword" ? tool.id : `name:${tool.id}`);

export interface Snippet {
    text: string;
    /** Where each hole sits in `text`, as [start, end). */
    holes: [number, number][];
}

/** A template with its holes filled by their (localized) names. */
export function expandTemplate(template: string, label: (hole: HoleName) => string): Snippet {
    const holes: [number, number][] = [];
    let text = "";
    let last = 0;
    for (const match of template.matchAll(/\{(\w+)\}/g)) {
        text += template.slice(last, match.index);
        const word = label(match[1] as HoleName);
        holes.push([text.length, text.length + word.length]);
        text += word;
        last = match.index + match[0].length;
    }
    text += template.slice(last);
    return { text, holes };
}

/**
 * Puts a snippet in place of the selection [start, end) of `text`, with a space on either side
 * where it would otherwise run into a word. Returns the new text and what to select: the first
 * hole, or the end of the snippet when it has none.
 */
export function insertSnippet(
    text: string,
    start: number,
    end: number,
    snippet: Snippet,
): { text: string; selection: [number, number] } {
    const before = text.slice(0, start);
    const after = text.slice(end);
    const lead = before && !/[\s(]$/.test(before) ? " " : "";
    const trail = after && !/^[\s),;]/.test(after) ? " " : "";
    const offset = before.length + lead.length;
    const first = snippet.holes[0];
    const selection: [number, number] = first
        ? [offset + first[0], offset + first[1]]
        : [offset + snippet.text.length, offset + snippet.text.length];
    return { text: before + lead + snippet.text + trail + after, selection };
}
