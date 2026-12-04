import { lex, significant, splitStatements, type Token } from "@mastery/sql-engine";

import { isSqlKeyword, looksNumeric, sqlLiteral, sqlName, sqlString } from "./sqlText";

/**
 * The query builder ("Baukasten"): a statement as a set of clauses with slots, instead of text.
 *
 * The model is what the builder's controls edit; `buildSql` turns it into SQL that the console then
 * runs like anything typed, and `parseToModel` reads simple SQL back into a model, so a statement
 * can move between the console and the builder. Only what the controls can show is understood:
 * everything else parses to `undefined`, and the console stays the place for it.
 */

/** A table as the builder needs it: names, and the declared types that decide how to quote values. */
export interface SchemaTable {
    name: string;
    columns: readonly { name: string; type: string; primaryKey?: boolean }[];
}

export const COMPARE_OPS = ["=", "<>", "<", "<=", ">", ">="] as const;
export const CONDITION_OPS = [...COMPARE_OPS, "IN", "LIKE", "IS NULL", "IS NOT NULL"] as const;
export type ConditionOp = (typeof CONDITION_OPS)[number];
export type Joiner = "AND" | "OR";
export type Direction = "ASC" | "DESC";

export interface Condition {
    /** How this condition joins the one before it; ignored on the first. */
    join: Joiner;
    column: string;
    op: ConditionOp;
    /** One value for a comparison or LIKE, a list for IN, none for IS (NOT) NULL. */
    values: string[];
}

export interface OrderTerm {
    column: string;
    direction: Direction;
}

export interface Assignment {
    column: string;
    value: string;
}

export interface SelectModel {
    kind: "select";
    table: string;
    distinct: boolean;
    /** Empty means every column (`*`). */
    columns: string[];
    where: Condition[];
    orderBy: OrderTerm[];
    /** As typed; empty means none. */
    limit: string;
    offset: string;
}

export interface InsertModel {
    kind: "insert";
    table: string;
    /** The columns that get a value, in the order they are written. */
    values: Assignment[];
}

export interface UpdateModel {
    kind: "update";
    table: string;
    set: Assignment[];
    where: Condition[];
}

export interface DeleteModel {
    kind: "delete";
    table: string;
    where: Condition[];
}

export type BuilderModel = SelectModel | InsertModel | UpdateModel | DeleteModel;
export type BuilderKind = BuilderModel["kind"];
export const BUILDER_KINDS: readonly BuilderKind[] = ["select", "insert", "update", "delete"];

/** How many values an operator takes. */
export function valueCount(op: ConditionOp): "none" | "one" | "list" {
    if (op === "IS NULL" || op === "IS NOT NULL") return "none";
    return op === "IN" ? "list" : "one";
}

export function emptyModel(kind: BuilderKind, table = ""): BuilderModel {
    switch (kind) {
        case "select":
            return { kind, table, distinct: false, columns: [], where: [], orderBy: [], limit: "", offset: "" };
        case "insert":
            return { kind, table, values: [] };
        case "update":
            return { kind, table, set: [], where: [] };
        case "delete":
            return { kind, table, where: [] };
    }
}

/**
 * The same statement as another kind: the table and the conditions carry over, so "look with a
 * SELECT first, then turn it into a DELETE with the same WHERE" is one click.
 */
export function switchKind(model: BuilderModel, kind: BuilderKind): BuilderModel {
    if (model.kind === kind) return model;
    const next = emptyModel(kind, model.table);
    if ("where" in model && "where" in next) next.where = model.where;
    return next;
}

/**
 * The statement on another table. What named the old table's columns cannot stay; DISTINCT, LIMIT
 * and OFFSET can.
 */
export function withTable(model: BuilderModel, table: string): BuilderModel {
    if (table === model.table) return model;
    const next = emptyModel(model.kind, table);
    if (model.kind === "select" && next.kind === "select") {
        return { ...next, distinct: model.distinct, limit: model.limit, offset: model.offset };
    }
    return next;
}

export const newCondition = (column = ""): Condition => ({ join: "AND", column, op: "=", values: [""] });

/** Changes a condition's operator and gives it as many value slots as the operator takes. */
export function withOperator(condition: Condition, op: ConditionOp): Condition {
    const count = valueCount(op);
    const first = condition.values[0] ?? "";
    const values =
        count === "none" ? [] : count === "one" ? [first] : condition.values.length > 0 ? condition.values : [first];
    return { ...condition, op, values };
}

/* ── From model to SQL ────────────────────────────────────────────────────── */

export type HoleKind = "table" | "column" | "value" | "number";

/** One piece of the statement, so a preview can colour keywords and outline what is missing. */
export interface Segment {
    kind: "keyword" | "name" | "value" | "punct" | "hole";
    text: string;
    /** For holes: what belongs there. */
    hole?: HoleKind;
}

const keyword = (text: string): Segment => ({ kind: "keyword", text });
const punct = (text: string): Segment => ({ kind: "punct", text });
const hole = (kind: HoleKind): Segment => ({ kind: "hole", text: "", hole: kind });
const name = (text: string): Segment => (text ? { kind: "name", text: sqlName(text) } : hole("column"));

function columnType(schema: readonly SchemaTable[] | undefined, table: string, column: string) {
    return schema?.find(entry => entry.name === table)?.columns.find(entry => entry.name === column)?.type;
}

function conditionSegments(
    conditions: readonly Condition[],
    table: string,
    schema: readonly SchemaTable[] | undefined,
): Segment[] {
    if (conditions.length === 0) return [];
    const out: Segment[] = [keyword("WHERE")];
    conditions.forEach((condition, index) => {
        if (index > 0) out.push(keyword(condition.join));
        out.push(name(condition.column));
        out.push(...condition.op.split(" ").map(keyword));
        const type = columnType(schema, table, condition.column);
        const literal = (value: string): Segment =>
            value === ""
                ? hole("value")
                : { kind: "value", text: condition.op === "LIKE" ? sqlString(value) : sqlLiteral(value, type) };
        const count = valueCount(condition.op);
        if (count === "one") out.push(literal(condition.values[0] ?? ""));
        if (count === "list") {
            out.push(punct("("));
            const values = condition.values.length > 0 ? condition.values : [""];
            values.forEach((value, at) => {
                if (at > 0) out.push(punct(","));
                out.push(literal(value));
            });
            out.push(punct(")"));
        }
    });
    return out;
}

function listOf<T>(items: readonly T[], render: (item: T) => Segment[]): Segment[] {
    return items.flatMap((item, index) => (index > 0 ? [punct(","), ...render(item)] : render(item)));
}

/** The statement as segments; a slot that is still empty comes out as a hole. */
export function buildSegments(model: BuilderModel, schema?: readonly SchemaTable[]): Segment[] {
    const table = model.table ? { kind: "name" as const, text: sqlName(model.table) } : hole("table");
    const typeOf = (column: string) => columnType(schema, model.table, column);
    const value = (assignment: Assignment): Segment =>
        assignment.value === ""
            ? hole("value")
            : { kind: "value", text: sqlLiteral(assignment.value, typeOf(assignment.column)) };
    const out: Segment[] = [];

    switch (model.kind) {
        case "select": {
            out.push(keyword("SELECT"));
            if (model.distinct) out.push(keyword("DISTINCT"));
            if (model.columns.length === 0) out.push(punct("*"));
            else out.push(...listOf(model.columns, column => [name(column)]));
            out.push(keyword("FROM"), table);
            out.push(...conditionSegments(model.where, model.table, schema));
            if (model.orderBy.length > 0) {
                out.push(keyword("ORDER"), keyword("BY"));
                out.push(...listOf(model.orderBy, term => [name(term.column), keyword(term.direction)]));
            }
            const limit = model.limit.trim();
            const offset = model.offset.trim();
            if (limit || offset) {
                out.push(keyword("LIMIT"), limit ? { kind: "value", text: limit } : hole("number"));
            }
            if (offset) out.push(keyword("OFFSET"), { kind: "value", text: offset });
            break;
        }
        case "insert": {
            out.push(keyword("INSERT"), keyword("INTO"), table, punct("("));
            if (model.values.length === 0) out.push(hole("column"));
            else out.push(...listOf(model.values, assignment => [name(assignment.column)]));
            out.push(punct(")"), keyword("VALUES"), punct("("));
            if (model.values.length === 0) out.push(hole("value"));
            else out.push(...listOf(model.values, assignment => [value(assignment)]));
            out.push(punct(")"));
            break;
        }
        case "update": {
            out.push(keyword("UPDATE"), table, keyword("SET"));
            if (model.set.length === 0) out.push(hole("column"), punct("="), hole("value"));
            else out.push(...listOf(model.set, assignment => [name(assignment.column), punct("="), value(assignment)]));
            out.push(...conditionSegments(model.where, model.table, schema));
            break;
        }
        case "delete": {
            out.push(keyword("DELETE"), keyword("FROM"), table);
            out.push(...conditionSegments(model.where, model.table, schema));
            break;
        }
    }
    out.push(punct(";"));
    return out;
}

/** Joins segments with single spaces, without one before `,` `)` `;` or after `(`. */
export function joinSegments(segments: readonly Segment[], holeText: (kind: HoleKind) => string = () => "?"): string {
    let sql = "";
    let previous: Segment | undefined;
    for (const segment of segments) {
        const text = segment.kind === "hole" ? holeText(segment.hole ?? "value") : segment.text;
        const tight = segment.kind === "punct" && [",", ")", ";"].includes(segment.text);
        if (sql && !tight && previous?.text !== "(") sql += " ";
        sql += text;
        previous = segment;
    }
    return sql;
}

/** The statement as SQL. Only meaningful once `modelProblems` finds nothing. */
export const buildSql = (model: BuilderModel, schema?: readonly SchemaTable[]) =>
    joinSegments(buildSegments(model, schema));

export type Problem = "table" | "condition" | "order" | "limit" | "offset" | "offsetNeedsLimit" | "set" | "values";

const WHOLE_NUMBER = /^\d+$/;

function conditionsComplete(conditions: readonly Condition[]) {
    return conditions.every(condition => {
        if (!condition.column) return false;
        const count = valueCount(condition.op);
        if (count === "none") return true;
        return condition.values.length > 0 && condition.values.every(value => value !== "");
    });
}

/** What still keeps the statement from running. Empty when it can run. */
export function modelProblems(model: BuilderModel): Problem[] {
    const problems: Problem[] = [];
    if (!model.table) problems.push("table");
    if ("where" in model && !conditionsComplete(model.where)) problems.push("condition");
    switch (model.kind) {
        case "select": {
            if (model.orderBy.some(term => !term.column)) problems.push("order");
            const limit = model.limit.trim();
            const offset = model.offset.trim();
            if (limit && !WHOLE_NUMBER.test(limit)) problems.push("limit");
            if (offset && !WHOLE_NUMBER.test(offset)) problems.push("offset");
            if (offset && !limit) problems.push("offsetNeedsLimit");
            break;
        }
        case "insert":
            if (model.values.length === 0 || model.values.some(entry => !entry.column || entry.value === "")) {
                problems.push("values");
            }
            break;
        case "update":
            if (model.set.length === 0 || model.set.some(entry => !entry.column || entry.value === "")) {
                problems.push("set");
            }
            break;
    }
    return problems;
}

/** Whether running the statement changes data, so the builder asks first. */
export const changesData = (model: BuilderModel) => model.kind !== "select";

/**
 * How many rows an UPDATE or DELETE would hit: the same table and WHERE, counted. Runs outside the
 * graded console, so asking costs nothing.
 */
export function countSql(model: UpdateModel | DeleteModel, schema?: readonly SchemaTable[]): string {
    const segments: Segment[] = [
        keyword("SELECT"),
        { kind: "name", text: "count(*)" },
        keyword("FROM"),
        { kind: "name", text: sqlName(model.table) },
        ...conditionSegments(model.where, model.table, schema),
        punct(";"),
    ];
    return joinSegments(segments);
}

/** Up to `limit` different values of a column, for the value slots' suggestions. */
export function suggestionSql(table: string, column: string, limit = 8): string {
    const col = sqlName(column);
    return `SELECT DISTINCT ${col} FROM ${sqlName(table)} WHERE ${col} IS NOT NULL ORDER BY ${col} LIMIT ${limit};`;
}

/* ── From SQL back to a model ─────────────────────────────────────────────── */

class Unsupported extends Error {}

function unquoteIdentifier(text: string): string {
    const open = text[0];
    if (open === "[") return text.slice(1, -1);
    return text.slice(1, -1).replaceAll(`${open}${open}`, open!);
}

class Reader {
    private at = 0;
    constructor(private readonly tokens: Token[]) {}

    done() {
        return this.at >= this.tokens.length;
    }

    private peek(offset = 0): Token | undefined {
        return this.tokens[this.at + offset];
    }

    isWord(word: string, offset = 0) {
        const token = this.peek(offset);
        return token?.kind === "word" && token.upper === word;
    }

    isPunct(text: string) {
        return this.peek()?.kind === "punct" && this.peek()?.text === text;
    }

    take(word: string): boolean {
        if (!this.isWord(word)) return false;
        this.at++;
        return true;
    }

    expect(word: string) {
        if (!this.take(word)) throw new Unsupported(word);
    }

    takePunct(text: string): boolean {
        if (!this.isPunct(text)) return false;
        this.at++;
        return true;
    }

    expectPunct(text: string) {
        if (!this.takePunct(text)) throw new Unsupported(text);
    }

    name(): string {
        const token = this.peek();
        if (token?.kind === "word" && !isSqlKeyword(token.text)) {
            this.at++;
            return token.text;
        }
        if (token?.kind === "quotedIdentifier") {
            this.at++;
            return unquoteIdentifier(token.text);
        }
        throw new Unsupported("name");
    }

    /** A string or a plain decimal number, with an optional sign. */
    value(): string {
        let sign = "";
        if (this.isPunct("-") || this.isPunct("+")) {
            sign = this.peek()!.text === "-" ? "-" : "";
            this.at++;
            if (this.peek()?.kind !== "number") throw new Unsupported("value");
        }
        const token = this.peek();
        if (token?.kind === "string") {
            this.at++;
            return token.text.slice(1, -1).replaceAll("''", "'");
        }
        if (token?.kind === "number" && looksNumeric(token.text)) {
            this.at++;
            return sign + token.text;
        }
        throw new Unsupported("value");
    }

    /** A plain whole number, for LIMIT and OFFSET. */
    count(): string {
        const token = this.peek();
        if (token?.kind !== "number" || !WHOLE_NUMBER.test(token.text)) throw new Unsupported("count");
        this.at++;
        return token.text;
    }

    operator(): ConditionOp {
        if (this.take("IS")) {
            const not = this.take("NOT");
            this.expect("NULL");
            return not ? "IS NOT NULL" : "IS NULL";
        }
        if (this.take("IN")) return "IN";
        if (this.take("LIKE")) return "LIKE";
        const token = this.peek();
        if (token?.kind !== "punct") throw new Unsupported("operator");
        const op = token.text === "==" ? "=" : token.text === "!=" ? "<>" : token.text;
        if (!(COMPARE_OPS as readonly string[]).includes(op)) throw new Unsupported("operator");
        this.at++;
        return op as ConditionOp;
    }

    condition(join: Joiner): Condition {
        const column = this.name();
        const op = this.operator();
        const count = valueCount(op);
        if (count === "none") return { join, column, op, values: [] };
        if (count === "one") {
            const value = this.value();
            // A LIKE pattern is text, whatever it looks like.
            return { join, column, op, values: [value] };
        }
        this.expectPunct("(");
        const values = [this.value()];
        while (this.takePunct(",")) values.push(this.value());
        this.expectPunct(")");
        return { join, column, op, values };
    }

    where(): Condition[] {
        if (!this.take("WHERE")) return [];
        const conditions = [this.condition("AND")];
        for (;;) {
            if (this.take("AND")) conditions.push(this.condition("AND"));
            else if (this.take("OR")) conditions.push(this.condition("OR"));
            else return conditions;
        }
    }

    select(): SelectModel {
        this.expect("SELECT");
        const distinct = this.take("DISTINCT");
        const columns: string[] = [];
        if (!this.takePunct("*")) {
            columns.push(this.name());
            while (this.takePunct(",")) columns.push(this.name());
        }
        this.expect("FROM");
        const table = this.name();
        const where = this.where();
        const orderBy: OrderTerm[] = [];
        if (this.take("ORDER")) {
            this.expect("BY");
            do {
                const column = this.name();
                let direction: Direction = "ASC";
                if (this.take("DESC")) direction = "DESC";
                else this.take("ASC");
                orderBy.push({ column, direction });
            } while (this.takePunct(","));
        }
        let limit = "";
        let offset = "";
        if (this.take("LIMIT")) {
            limit = this.count();
            if (this.take("OFFSET")) offset = this.count();
        }
        return { kind: "select", table, distinct, columns, where, orderBy, limit, offset };
    }

    insert(): InsertModel {
        this.expect("INSERT");
        this.expect("INTO");
        const table = this.name();
        this.expectPunct("(");
        const columns = [this.name()];
        while (this.takePunct(",")) columns.push(this.name());
        this.expectPunct(")");
        this.expect("VALUES");
        this.expectPunct("(");
        const values = [this.value()];
        while (this.takePunct(",")) values.push(this.value());
        this.expectPunct(")");
        if (values.length !== columns.length) throw new Unsupported("values");
        return { kind: "insert", table, values: columns.map((column, index) => ({ column, value: values[index]! })) };
    }

    update(): UpdateModel {
        this.expect("UPDATE");
        const table = this.name();
        this.expect("SET");
        const set: Assignment[] = [];
        do {
            const column = this.name();
            this.expectPunct("=");
            set.push({ column, value: this.value() });
        } while (this.takePunct(","));
        return { kind: "update", table, set, where: this.where() };
    }

    delete(): DeleteModel {
        this.expect("DELETE");
        this.expect("FROM");
        const table = this.name();
        return { kind: "delete", table, where: this.where() };
    }
}

/**
 * Reads one statement the builder can show back into a model, or returns undefined for anything it
 * cannot (several statements, expressions, joins, grouping, parentheses in a WHERE ...). Case and
 * spacing do not matter; `!=` reads as `<>` and `==` as `=`.
 */
export function parseToModel(sql: string): BuilderModel | undefined {
    const statements = splitStatements(sql);
    if (statements.length !== 1) return undefined;
    const { tokens, unterminated } = lex(statements[0]!);
    if (unterminated) return undefined;
    const reader = new Reader(significant(tokens));
    try {
        let model: BuilderModel;
        if (reader.isWord("SELECT")) model = reader.select();
        else if (reader.isWord("INSERT")) model = reader.insert();
        else if (reader.isWord("UPDATE")) model = reader.update();
        else if (reader.isWord("DELETE")) model = reader.delete();
        else return undefined;
        return reader.done() ? model : undefined;
    } catch (error) {
        if (error instanceof Unsupported) return undefined;
        throw error;
    }
}

/* ── Picking from the table view ──────────────────────────────────────────── */

/** A slot that waits for a click in the table view. */
export type PickSlot =
    | { kind: "table" }
    | { kind: "addColumn" }
    | { kind: "where"; index: number }
    | { kind: "order"; index: number }
    | { kind: "set"; index: number };

export interface Pick {
    table: string;
    column?: string;
}

/**
 * Fills a slot from a click on a table tab or a column header. A column from another table moves
 * the statement to that table first, and drops what only made sense for the old one.
 */
export function applyPick(model: BuilderModel, slot: PickSlot, pick: Pick): BuilderModel {
    const next = withTable(model, pick.table);
    const column = pick.column;
    if (!column || slot.kind === "table") return next;
    switch (slot.kind) {
        case "addColumn":
            if (next.kind === "select" && !next.columns.includes(column)) {
                return { ...next, columns: [...next.columns, column] };
            }
            if (next.kind === "insert" && !next.values.some(entry => entry.column === column)) {
                return { ...next, values: [...next.values, { column, value: "" }] };
            }
            return next;
        case "where":
            if (!("where" in next)) return next;
            return {
                ...next,
                where:
                    next.where.length > slot.index
                        ? next.where.map((condition, index) =>
                              index === slot.index ? { ...condition, column } : condition,
                          )
                        : [...next.where, newCondition(column)],
            } as BuilderModel;
        case "order":
            if (next.kind !== "select") return next;
            return {
                ...next,
                orderBy:
                    next.orderBy.length > slot.index
                        ? next.orderBy.map((term, index) => (index === slot.index ? { ...term, column } : term))
                        : [...next.orderBy, { column, direction: "ASC" }],
            };
        case "set":
            if (next.kind !== "update") return next;
            return {
                ...next,
                set:
                    next.set.length > slot.index
                        ? next.set.map((entry, index) => (index === slot.index ? { ...entry, column } : entry))
                        : [...next.set, { column, value: "" }],
            };
    }
}

/**
 * Where the builder starts on a level: the kind of statement the level is solved with, on the
 * level's table, and nothing else filled in. Undefined when the builder cannot write the solution
 * (a calculation, a new table): that level is for the console.
 */
export function startModel(level: { task: { solution: string }; focusTable: string }): BuilderModel | undefined {
    const kind = parseToModel(level.task.solution)?.kind;
    return kind ? emptyModel(kind, level.focusTable) : undefined;
}
