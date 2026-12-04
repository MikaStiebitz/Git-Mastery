import { describe, expect, it } from "vitest";

import {
    applyPick,
    buildSegments,
    buildSql,
    countSql,
    emptyModel,
    modelProblems,
    newCondition,
    parseToModel,
    suggestionSql,
    switchKind,
    withOperator,
    type BuilderModel,
    type SchemaTable,
    type SelectModel,
} from "~/lib/queryBuilder";
import { isNumericType, sqlLiteral, sqlName } from "~/lib/sqlText";

const SCHEMA: SchemaTable[] = [
    {
        name: "products",
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "name", type: "TEXT" },
            { name: "category", type: "TEXT" },
            { name: "price", type: "REAL" },
            { name: "stock", type: "INTEGER" },
        ],
    },
    {
        name: "customers",
        columns: [
            { name: "id", type: "INTEGER" },
            { name: "city", type: "TEXT" },
        ],
    },
];

const select = (patch: Partial<SelectModel>): SelectModel => ({
    ...(emptyModel("select", "products") as SelectModel),
    ...patch,
});

describe("sqlText", () => {
    it("quotes a name only when it has to", () => {
        expect(sqlName("price")).toBe("price");
        expect(sqlName("order")).toBe('"order"');
        expect(sqlName("unit price")).toBe('"unit price"');
        expect(sqlName('say "hi"')).toBe('"say ""hi"""');
        expect(sqlName("2nd")).toBe('"2nd"');
    });

    it("writes numbers bare and text in single quotes, by the column's type", () => {
        expect(sqlLiteral("20", "REAL")).toBe("20");
        expect(sqlLiteral("-4.5", "INTEGER")).toBe("-4.5");
        expect(sqlLiteral("2019", "TEXT")).toBe("'2019'");
        expect(sqlLiteral("Console", "TEXT")).toBe("'Console'");
        expect(sqlLiteral("Mo's", undefined)).toBe("'Mo''s'");
        expect(sqlLiteral("12", undefined)).toBe("12");
        expect(sqlLiteral("0x10", "INTEGER")).toBe("'0x10'");
    });

    it("reads a decimal comma in a number column as the decimal point", () => {
        // The decimal keypad of a phone set to German only has a comma.
        expect(sqlLiteral("24,99", "REAL")).toBe("24.99");
        expect(sqlLiteral(" -1,5 ", "NUMERIC")).toBe("-1.5");
        // Text stays text, and `1,000` could as well be a thousand.
        expect(sqlLiteral("24,99", "TEXT")).toBe("'24,99'");
        expect(sqlLiteral("24,99", undefined)).toBe("'24,99'");
        expect(sqlLiteral("1,000", "INTEGER")).toBe("'1,000'");
    });

    it("reads numeric affinity like SQLite", () => {
        expect(isNumericType("INTEGER")).toBe(true);
        expect(isNumericType("DECIMAL(10,2)")).toBe(true);
        expect(isNumericType("VARCHAR(20)")).toBe(false);
        expect(isNumericType(undefined)).toBe(false);
    });
});

describe("buildSql", () => {
    it("builds a SELECT with every clause", () => {
        const model = select({
            distinct: true,
            columns: ["name", "price"],
            where: [
                { join: "AND", column: "category", op: "=", values: ["Console"] },
                { join: "OR", column: "price", op: "<", values: ["20"] },
            ],
            orderBy: [
                { column: "category", direction: "ASC" },
                { column: "price", direction: "DESC" },
            ],
            limit: "3",
            offset: "1",
        });
        expect(buildSql(model, SCHEMA)).toBe(
            "SELECT DISTINCT name, price FROM products WHERE category = 'Console' OR price < 20 ORDER BY category ASC, price DESC LIMIT 3 OFFSET 1;",
        );
    });

    it("writes * for no columns, and every kind of condition", () => {
        const model = select({
            where: [
                { join: "AND", column: "category", op: "IN", values: ["Game", "Console"] },
                { join: "AND", column: "name", op: "LIKE", values: ["5%"] },
                { join: "AND", column: "stock", op: "IS NOT NULL", values: [] },
                { join: "AND", column: "stock", op: "<>", values: ["0"] },
            ],
        });
        expect(buildSql(model, SCHEMA)).toBe(
            "SELECT * FROM products WHERE category IN ('Game', 'Console') AND name LIKE '5%' AND stock IS NOT NULL AND stock <> 0;",
        );
    });

    it("quotes names and values that need it", () => {
        const model: BuilderModel = {
            kind: "select",
            table: "order items",
            distinct: false,
            columns: ["select"],
            where: [{ join: "AND", column: "note", op: "=", values: ["it's"] }],
            orderBy: [],
            limit: "",
            offset: "",
        };
        expect(buildSql(model)).toBe(`SELECT "select" FROM "order items" WHERE note = 'it''s';`);
    });

    it("builds INSERT, UPDATE and DELETE", () => {
        expect(
            buildSql(
                {
                    kind: "insert",
                    table: "products",
                    values: [
                        { column: "name", value: "Pixel Racer" },
                        { column: "price", value: "24.99" },
                    ],
                },
                SCHEMA,
            ),
        ).toBe("INSERT INTO products (name, price) VALUES ('Pixel Racer', 24.99);");
        expect(
            buildSql(
                {
                    kind: "update",
                    table: "products",
                    set: [{ column: "stock", value: "5" }],
                    where: [{ join: "AND", column: "stock", op: "=", values: ["0"] }],
                },
                SCHEMA,
            ),
        ).toBe("UPDATE products SET stock = 5 WHERE stock = 0;");
        expect(buildSql({ kind: "delete", table: "products", where: [] }, SCHEMA)).toBe("DELETE FROM products;");
    });

    it("marks empty slots as holes", () => {
        const segments = buildSegments({ ...emptyModel("select"), where: [newCondition()] } as BuilderModel);
        expect(segments.filter(segment => segment.kind === "hole").map(segment => segment.hole)).toEqual([
            "table",
            "column",
            "value",
        ]);
        expect(buildSql(select({ offset: "5" }))).toBe("SELECT * FROM products LIMIT ? OFFSET 5;");
    });

    it("counts the rows an UPDATE or DELETE would hit, and suggests values", () => {
        expect(
            countSql(
                {
                    kind: "delete",
                    table: "products",
                    where: [{ join: "AND", column: "stock", op: "=", values: ["0"] }],
                },
                SCHEMA,
            ),
        ).toBe("SELECT count(*) FROM products WHERE stock = 0;");
        expect(suggestionSql("products", "category")).toBe(
            "SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category LIMIT 8;",
        );
    });
});

describe("modelProblems", () => {
    it("names what keeps a statement from running", () => {
        expect(modelProblems(emptyModel("select"))).toEqual(["table"]);
        expect(modelProblems(select({}))).toEqual([]);
        expect(modelProblems(select({ where: [newCondition("price")] }))).toEqual(["condition"]);
        expect(modelProblems(select({ where: [withOperator(newCondition("price"), "IS NULL")] }))).toEqual([]);
        expect(modelProblems(select({ limit: "two", offset: "1.5" }))).toEqual(["limit", "offset"]);
        expect(modelProblems(select({ offset: "5" }))).toEqual(["offsetNeedsLimit"]);
        expect(modelProblems(select({ orderBy: [{ column: "", direction: "ASC" }] }))).toEqual(["order"]);
        expect(modelProblems(emptyModel("insert", "products"))).toEqual(["values"]);
        expect(modelProblems(emptyModel("update", "products"))).toEqual(["set"]);
        expect(modelProblems(emptyModel("delete", "products"))).toEqual([]);
    });
});

describe("parseToModel", () => {
    const roundTrips = [
        "SELECT * FROM products;",
        "SELECT name, price FROM products;",
        "SELECT DISTINCT category FROM products;",
        "SELECT name FROM products WHERE category = 'Console';",
        "SELECT name FROM customers WHERE city IN ('Berlin', 'Hamburg') AND email IS NULL;",
        "SELECT name FROM products WHERE name LIKE 'Super%' OR price >= -5.5;",
        "SELECT name, category, price FROM products ORDER BY category ASC, price DESC;",
        "SELECT name FROM customers ORDER BY name ASC LIMIT 5 OFFSET 5;",
        "INSERT INTO products (name, price) VALUES ('Pixel Racer', 24.99);",
        "UPDATE products SET stock = 5, price = 1 WHERE stock = 0;",
        "DELETE FROM orders WHERE status = 'cancelled';",
        "SELECT \"select\" FROM \"order items\" WHERE note <> 'it''s';",
    ];

    it("reads what buildSql writes back into the same model", () => {
        for (const sql of roundTrips) {
            const model = parseToModel(sql);
            expect(model, sql).toBeDefined();
            expect(buildSql(model!), sql).toBe(sql);
            expect(parseToModel(buildSql(model!)), sql).toEqual(model);
        }
    });

    it("ignores case and spacing, and reads != and == as <> and =", () => {
        expect(buildSql(parseToModel("select   name\nfrom products where price != 3 and stock == 0")!)).toBe(
            "SELECT name FROM products WHERE price <> 3 AND stock = 0;",
        );
        expect(buildSql(parseToModel("SELECT name FROM products ORDER BY price")!)).toBe(
            "SELECT name FROM products ORDER BY price ASC;",
        );
        expect(parseToModel("SELECT [name], `price` FROM products")).toMatchObject({ columns: ["name", "price"] });
    });

    it("gives up on anything the builder cannot show", () => {
        for (const sql of [
            "",
            "SELECT 1;",
            "SELECT name, price * stock AS stock_value FROM products;",
            "SELECT count(*) FROM products;",
            "SELECT * FROM products WHERE (price < 5 OR price > 50);",
            "SELECT * FROM products JOIN orders ON orders.product_id = products.id;",
            "SELECT category FROM products GROUP BY category;",
            "SELECT * FROM products; SELECT * FROM orders;",
            "SELECT * FROM products WHERE price < 0x10;",
            "SELECT * FROM products WHERE name = 'open",
            "SELECT * FROM products LIMIT 2, 3;",
            "INSERT INTO products (name, price) VALUES ('a');",
            "INSERT INTO products VALUES (1, 'a');",
            "CREATE TABLE reviews (rating INTEGER);",
            "UPDATE products SET stock = stock + 1;",
        ]) {
            expect(parseToModel(sql), sql).toBeUndefined();
        }
    });
});

describe("editing the model", () => {
    it("keeps the table and the WHERE when the statement changes kind", () => {
        const where = [{ join: "AND" as const, column: "stock", op: "=" as const, values: ["0"] }];
        const asDelete = switchKind(select({ columns: ["name"], where }), "delete");
        expect(asDelete).toEqual({ kind: "delete", table: "products", where });
        expect(switchKind(asDelete, "insert")).toEqual({ kind: "insert", table: "products", values: [] });
    });

    it("gives an operator as many value slots as it takes", () => {
        const condition = { ...newCondition("city"), values: ["Berlin"] };
        expect(withOperator(condition, "IN").values).toEqual(["Berlin"]);
        expect(withOperator(condition, "IS NULL").values).toEqual([]);
        expect(withOperator({ ...condition, op: "IN", values: ["a", "b"] }, "=").values).toEqual(["a"]);
    });

    it("fills a slot from a click in the table view", () => {
        const model = select({ columns: ["name"], where: [newCondition()] });
        expect(applyPick(model, { kind: "addColumn" }, { table: "products", column: "price" })).toMatchObject({
            columns: ["name", "price"],
        });
        expect(applyPick(model, { kind: "where", index: 0 }, { table: "products", column: "stock" })).toMatchObject({
            where: [{ column: "stock" }],
        });
        expect(applyPick(model, { kind: "order", index: 0 }, { table: "products", column: "price" })).toMatchObject({
            orderBy: [{ column: "price", direction: "ASC" }],
        });
        // Another table starts the statement over on that table.
        expect(applyPick(model, { kind: "addColumn" }, { table: "customers", column: "city" })).toMatchObject({
            table: "customers",
            columns: ["city"],
            where: [],
        });
        expect(applyPick(model, { kind: "table" }, { table: "customers" })).toMatchObject({ table: "customers" });
        const update = emptyModel("update", "products");
        expect(applyPick(update, { kind: "set", index: 0 }, { table: "products", column: "stock" })).toMatchObject({
            set: [{ column: "stock", value: "" }],
        });
    });
});
