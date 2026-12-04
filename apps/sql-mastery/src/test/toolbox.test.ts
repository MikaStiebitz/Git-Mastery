import { describe, expect, it } from "vitest";

import { ALL_LEVELS, findLevel } from "~/content";
import {
    expandTemplate,
    findTool,
    getToolbox,
    HOLE_NAMES,
    insertSnippet,
    keywordsIn,
    levelKeywords,
    toolStates,
    TOOL_CARDS,
    type ToolboxLevel,
} from "~/lib/toolbox";
import { de } from "~/translations/de";
import { en } from "~/translations/en";

const SCHEMA = [
    { name: "products", columns: ["id", "name", "category", "price", "stock", "released"].map(name => ({ name })) },
    { name: "customers", columns: ["id", "name", "city", "email", "joined"].map(name => ({ name })) },
    { name: "orders", columns: ["id", "customer_id", "status"].map(name => ({ name })) },
];

const toolboxOf = (id: string) => {
    const entry = findLevel(id)!;
    const earlier = ALL_LEVELS.filter(item => item.course === entry.course && item.number < entry.number).map(
        item => item.level,
    );
    return getToolbox(entry.level, earlier, SCHEMA);
};

const ids = (tools: { id: string }[]) => tools.map(tool => tool.id);

describe("keywordsIn", () => {
    it("finds phrases, operators and keywords in the order they appear, never inside strings", () => {
        expect(keywordsIn("SELECT name FROM customers WHERE email IS NOT NULL ORDER BY name DESC;")).toEqual([
            "SELECT",
            "FROM",
            "WHERE",
            "IS NOT NULL",
            "ORDER BY",
            "DESC",
        ]);
        expect(keywordsIn("select * from t where a != 1 and b <= 2 or c in (1)")).toEqual([
            "SELECT",
            "*",
            "FROM",
            "WHERE",
            "<>",
            "AND",
            "<=",
            "OR",
            "IN",
        ]);
        expect(keywordsIn("SELECT name FROM t WHERE note = 'ORDER BY LIMIT'")).toEqual([
            "SELECT",
            "FROM",
            "WHERE",
            "=",
        ]);
    });

    it("finds a keyword whatever its case or spacing", () => {
        expect(findTool("order   by")?.id).toBe("ORDER BY");
        expect(findTool("!=")?.id).toBe("<>");
        expect(findTool("is null")?.id).toBe("IS NULL");
        expect(findTool("nonsense")).toBeUndefined();
    });
});

describe("getToolbox", () => {
    it("gives a level the keywords of its solution, lesson and goal, in statement order", () => {
        const toolbox = toolboxOf("where");
        expect(ids(toolbox.level)).toEqual(["SELECT", "*", "FROM", "WHERE", "="]);
        expect(toolbox.level.find(tool => tool.id === "WHERE")?.required).toBe(true);
        expect(toolbox.level.find(tool => tool.id === "SELECT")?.required).toBe(false);
        // Known from earlier levels, without what this level has.
        expect(ids(toolbox.known)).toEqual(["DISTINCT", "AS"]);
    });

    it("lists the level's tables with all their columns, never the solution's values", () => {
        const toolbox = toolboxOf("where");
        expect(ids(toolbox.names)).toEqual(["products", "id", "name", "category", "price", "stock", "released"]);
        for (const { level } of ALL_LEVELS) {
            const box = getToolbox(level, [], SCHEMA);
            const strings = [...level.task.solution.matchAll(/'([^']*)'/g)].map(match => match[1]!);
            const everything = [...box.level, ...box.known, ...box.names].map(tool => tool.template);
            for (const value of strings) {
                for (const template of everything) expect(template, level.id).not.toContain(value);
            }
            const numbers = level.task.solution.match(/\b\d+(\.\d+)?\b/g) ?? [];
            for (const number of numbers) {
                for (const template of everything)
                    expect(template, level.id).not.toMatch(new RegExp(`\\b${number}\\b`));
            }
        }
    });

    it("puts the focus table first and adds the other tables the solution uses", () => {
        const level: ToolboxLevel = {
            task: { solution: "SELECT * FROM orders JOIN customers ON customers.id = orders.customer_id;" },
            goal: { en: "", de: "" },
            lesson: { en: "", de: "" },
            focusTable: "customers",
        };
        const names = getToolbox(level, [], SCHEMA).names.filter(tool => tool.kind === "table");
        expect(ids(names)).toEqual(["customers", "orders"]);
    });

    it("inserts a name that needs quotes with its quotes", () => {
        const level: ToolboxLevel = {
            task: { solution: 'SELECT "unit price" FROM "order";' },
            goal: { en: "", de: "" },
            lesson: { en: "", de: "" },
            focusTable: "order",
        };
        const schema = [{ name: "order", columns: [{ name: "unit price" }, { name: "id" }] }];
        expect(getToolbox(level, [], schema).names.map(tool => [tool.id, tool.template])).toEqual([
            ["order", '"order"'],
            ["unit price", '"unit price"'],
            ["id", "id"],
        ]);
    });

    it("uses a level's own list when it has one", () => {
        const level = { ...findLevel("where")!.level, toolbox: ["where", "and", "unknown"] };
        expect(levelKeywords(level)).toEqual(["WHERE", "AND"]);
    });

    it("has keywords for every level of the course", () => {
        for (const { level } of ALL_LEVELS) expect(levelKeywords(level).length, level.id).toBeGreaterThan(0);
    });
});

describe("toolStates", () => {
    it("marks what the latest script used and what to try next", () => {
        const toolbox = toolboxOf("order-by");
        const before = toolStates(toolbox, "");
        expect(before["ORDER BY"]).toBe("next");
        expect(before.SELECT).toBe("open");
        expect(toolStates(toolboxOf("pick-columns"), "").SELECT).toBe("next");

        const after = toolStates(toolbox, "SELECT name, price FROM products ORDER BY;", ["ORDER BY"]);
        expect(after.SELECT).toBe("used");
        expect(after.FROM).toBe("used");
        // The grader's word counts, even when the text seems to have it.
        expect(after["ORDER BY"]).toBe("next");
        expect(after["name:price"]).toBe("used");
        expect(after["name:stock"]).toBe("open");
    });

    it("moves on to the first unused keyword of the level when the grader misses nothing", () => {
        const toolbox = toolboxOf("multi-sort");
        const states = toolStates(toolbox, "SELECT name FROM products ORDER BY category;");
        expect(states["ORDER BY"]).toBe("used");
        expect(states.DESC).toBe("next");
    });
});

describe("templates", () => {
    it("fills holes with words and remembers where they are", () => {
        const snippet = expandTemplate("ORDER BY {column}", hole => (hole === "column" ? "spalte" : "?"));
        expect(snippet).toEqual({ text: "ORDER BY spalte", holes: [[9, 15]] });
        expect(expandTemplate("DESC", () => "x")).toEqual({ text: "DESC", holes: [] });
    });

    it("inserts at the caret with spaces where needed and selects the first hole", () => {
        const snippet = expandTemplate("WHERE {condition}", () => "condition");
        const text = "SELECT * FROM products;";
        const caret = text.indexOf(";");
        const result = insertSnippet(text, caret, caret, snippet);
        expect(result.text).toBe("SELECT * FROM products WHERE condition;");
        expect(result.text.slice(...result.selection)).toBe("condition");

        const replaced = insertSnippet(
            "SELECT x FROM t",
            7,
            8,
            expandTemplate("*", () => ""),
        );
        expect(replaced).toEqual({ text: "SELECT * FROM t", selection: [8, 8] });

        const empty = insertSnippet(
            "",
            0,
            0,
            expandTemplate("SELECT {columns} FROM {table};", hole => hole),
        );
        expect(empty.text).toBe("SELECT columns FROM table;");
        expect(empty.selection).toEqual([7, 14]);
    });

    it("explains every keyword and names every hole in every language", () => {
        for (const card of TOOL_CARDS) {
            const key = `toolbox.kw.${card.id}` as keyof typeof en;
            expect(en[key], card.id).toBeTruthy();
            expect(de[key], card.id).toBeTruthy();
            for (const hole of card.template.matchAll(/\{(\w+)\}/g)) {
                expect(HOLE_NAMES, card.id).toContain(hole[1]);
            }
        }
        for (const hole of HOLE_NAMES) {
            expect(en[`toolbox.hole.${hole}`]).toBeTruthy();
            expect(de[`toolbox.hole.${hole}`]).toBeTruthy();
        }
    });
});
