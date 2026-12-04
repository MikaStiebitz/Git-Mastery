import { byteShopLedger } from "./byteShopLedger";
import type { Course } from "./types";

/**
 * The advanced course: counting and summing, grouping, joining tables, and the small tools
 * (CASE, COALESCE, string and date functions, subqueries, UNION) that turn raw rows into answers.
 *
 * It runs on the Byte Shop Ledger, which has orders with several items, reviews and staff. The same
 * rules as in the beginner course apply: one new idea per level, a lesson example on another table
 * or column than the task, and every solution checked against hidden data in src/test/content.test.ts.
 * Date levels rely on the engine's pinned clock (2026-03-02), so "today" never moves.
 */
export const advancedCourse: Course = {
    id: "sql-advanced",
    tier: "advanced",
    requires: "beginner",
    title: { en: "Advanced", de: "Fortgeschritten" },
    summary: {
        en: "Count, group and join: answer real questions about the shop's orders, customers and staff.",
        de: "Zählen, gruppieren, verknüpfen: Beantworte echte Fragen zu Bestellungen, Kunden und Personal des Ladens.",
    },
    dataset: byteShopLedger,
    stages: [
        {
            id: "aggregate",
            title: { en: "Counting and Summing", de: "Zählen und Summieren" },
            summary: {
                en: "Boil many rows down to one number: COUNT, SUM, AVG, MIN and MAX.",
                de: "Mach aus vielen Zeilen eine Zahl: COUNT, SUM, AVG, MIN und MAX.",
            },
            levels: [
                {
                    id: "count-rows",
                    title: { en: "Ready to Ship", de: "Sofort lieferbar" },
                    goal: {
                        en: "Count the products that are in stock (`stock` greater than 0). The answer is a single number.",
                        de: "Zähl die Produkte, die auf Lager sind (`stock` größer als 0). Die Antwort ist eine einzige Zahl.",
                    },
                    lesson: {
                        en: "`COUNT(*)` counts rows. With `WHERE`, it only counts the rows that pass the filter, and the result is one row with one number: `SELECT COUNT(*) FROM orders WHERE status = 'pending';`",
                        de: "`COUNT(*)` zählt Zeilen. Mit `WHERE` zählt es nur die Zeilen, die den Filter bestehen, und das Ergebnis ist eine Zeile mit einer Zahl: `SELECT COUNT(*) FROM orders WHERE status = 'pending';`",
                    },
                    story: {
                        en: "A wholesaler asks how many different products we can ship today. I don't need the list, just the number.",
                        de: "Ein Großhändler fragt, wie viele verschiedene Produkte wir heute verschicken können. Ich brauche keine Liste, nur die Zahl.",
                    },
                    objectives: [
                        { en: "Count with `COUNT(*)`", de: "Zähle mit `COUNT(*)`" },
                        {
                            en: "Count only products with `stock` above 0",
                            de: "Zähl nur Produkte mit `stock` über 0",
                        },
                    ],
                    hints: [
                        {
                            en: "Put `COUNT(*)` where the column list usually goes, and filter with `WHERE` as before.",
                            de: "Schreib `COUNT(*)` dorthin, wo sonst die Spalten stehen, und filtere wie gewohnt mit `WHERE`.",
                        },
                        {
                            en: "`SELECT COUNT(*) FROM products WHERE stock > 0;`",
                            de: "`SELECT COUNT(*) FROM products WHERE stock > 0;`",
                        },
                    ],
                    focusTable: "products",
                    starter: "SELECT COUNT(*) FROM products WHERE ...;",
                    task: {
                        kind: "query",
                        solution: "SELECT COUNT(*) FROM products WHERE stock > 0;",
                        requireKeywords: ["COUNT"],
                    },
                },
                {
                    id: "count-null",
                    title: { en: "Who Gets the Newsletter?", de: "Wer bekommt den Newsletter?" },
                    goal: {
                        en: "In one row, show how many customers there are and how many of them have an `email` address. Two columns: all customers first.",
                        de: "Zeig in einer Zeile, wie viele Kunden es gibt und wie viele davon eine `email`-Adresse haben. Zwei Spalten: zuerst alle Kunden.",
                    },
                    lesson: {
                        en: "`COUNT(*)` counts rows. `COUNT(column)` only counts the rows where that column is not NULL. So one query can give both numbers: `SELECT COUNT(*), COUNT(supplier_id) FROM products;`",
                        de: "`COUNT(*)` zählt Zeilen. `COUNT(spalte)` zählt nur die Zeilen, in denen diese Spalte nicht NULL ist. So liefert eine Abfrage beide Zahlen: `SELECT COUNT(*), COUNT(supplier_id) FROM products;`",
                    },
                    story: {
                        en: "I want to send out a newsletter. How many customers would get it, and out of how many?",
                        de: "Ich will einen Newsletter verschicken. Wie viele Kunden würden ihn bekommen, und von wie vielen?",
                    },
                    objectives: [
                        { en: "Count all customers with `COUNT(*)`", de: "Zähl alle Kunden mit `COUNT(*)`" },
                        {
                            en: "Count the e-mail addresses with `COUNT(email)`",
                            de: "Zähl die E-Mail-Adressen mit `COUNT(email)`",
                        },
                    ],
                    hints: [
                        {
                            en: "`COUNT(email)` skips NULL by itself, so you need no `WHERE`.",
                            de: "`COUNT(email)` überspringt NULL von selbst, du brauchst also kein `WHERE`.",
                        },
                        {
                            en: "`SELECT COUNT(*), COUNT(email) FROM customers;`",
                            de: "`SELECT COUNT(*), COUNT(email) FROM customers;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution: "SELECT COUNT(*), COUNT(email) FROM customers;",
                        requireKeywords: ["COUNT"],
                    },
                },
                {
                    id: "sum-avg",
                    title: { en: "Stocktaking", de: "Inventur" },
                    goal: {
                        en: "In one row, show the total number of units in stock (the sum of `stock`) and the average `price`, rounded to 2 decimal places.",
                        de: "Zeig in einer Zeile die Gesamtzahl der Stück auf Lager (die Summe von `stock`) und den durchschnittlichen `price`, gerundet auf 2 Nachkommastellen.",
                    },
                    lesson: {
                        en: "`SUM(column)` adds a column up, `AVG(column)` gives its average. `ROUND(value, 2)` rounds to two decimal places: `SELECT SUM(quantity), ROUND(AVG(unit_price), 2) FROM order_items;`",
                        de: "`SUM(spalte)` addiert eine Spalte, `AVG(spalte)` liefert ihren Durchschnitt. `ROUND(wert, 2)` rundet auf zwei Nachkommastellen: `SELECT SUM(quantity), ROUND(AVG(unit_price), 2) FROM order_items;`",
                    },
                    story: {
                        en: "The accountant needs two numbers for the stocktaking: how many items sit on our shelves, and what a product costs on average.",
                        de: "Die Buchhaltung braucht zwei Zahlen für die Inventur: wie viele Stück in unseren Regalen liegen und was ein Produkt im Schnitt kostet.",
                    },
                    objectives: [
                        { en: "Add up `stock` with `SUM`", de: "Addiere `stock` mit `SUM`" },
                        {
                            en: "Average `price` with `AVG`, rounded to 2 places",
                            de: "Bilde mit `AVG` den Schnitt von `price`, auf 2 Stellen gerundet",
                        },
                    ],
                    hints: [
                        {
                            en: "Both calculations go into the same `SELECT`, separated by a comma. `ROUND` wraps around `AVG(price)`.",
                            de: "Beide Rechnungen stehen im selben `SELECT`, getrennt durch ein Komma. `ROUND` kommt um `AVG(price)` herum.",
                        },
                        {
                            en: "`SELECT SUM(stock), ROUND(AVG(price), 2) FROM products;`",
                            de: "`SELECT SUM(stock), ROUND(AVG(price), 2) FROM products;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT SUM(stock), ROUND(AVG(price), 2) FROM products;",
                        requireKeywords: ["SUM", "AVG"],
                    },
                },
                {
                    id: "min-max",
                    title: { en: "Price Range", de: "Preisspanne" },
                    goal: {
                        en: "Show the lowest and the highest `price` of the products in the category `Game`, in one row, lowest first.",
                        de: "Zeig den niedrigsten und den höchsten `price` der Produkte in der Kategorie `Game`, in einer Zeile, den niedrigsten zuerst.",
                    },
                    lesson: {
                        en: "`MIN(column)` and `MAX(column)` find the smallest and the largest value. `WHERE` decides which rows they look at: `SELECT MIN(joined), MAX(joined) FROM customers WHERE city = 'Berlin';`",
                        de: "`MIN(spalte)` und `MAX(spalte)` finden den kleinsten und den größten Wert. `WHERE` legt fest, welche Zeilen sie ansehen: `SELECT MIN(joined), MAX(joined) FROM customers WHERE city = 'Berlin';`",
                    },
                    story: {
                        en: 'Our new flyer says "Games from ... to ... euros". Fill in the gaps for me.',
                        de: 'Auf unserem neuen Flyer steht "Spiele von ... bis ... Euro". Füll mir die Lücken aus.',
                    },
                    objectives: [
                        { en: "Use `MIN` and `MAX`", de: "Benutze `MIN` und `MAX`" },
                        { en: "Only look at games", de: "Schau nur auf Spiele" },
                    ],
                    hints: [
                        {
                            en: "Filter with `WHERE category = 'Game'` and put both functions into the `SELECT`.",
                            de: "Filtere mit `WHERE category = 'Game'` und schreib beide Funktionen ins `SELECT`.",
                        },
                        {
                            en: "`SELECT MIN(price), MAX(price) FROM products WHERE category = 'Game';`",
                            de: "`SELECT MIN(price), MAX(price) FROM products WHERE category = 'Game';`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT MIN(price), MAX(price) FROM products WHERE category = 'Game';",
                        requireKeywords: ["MIN", "MAX"],
                    },
                },
            ],
        },
        {
            id: "group",
            title: { en: "Grouping", de: "Gruppieren" },
            summary: {
                en: "One number per category, per customer or per month: GROUP BY, HAVING and dates.",
                de: "Eine Zahl pro Kategorie, pro Kunde oder pro Monat: GROUP BY, HAVING und Datumswerte.",
            },
            levels: [
                {
                    id: "group-by",
                    title: { en: "Count per Department", de: "Zählen pro Abteilung" },
                    goal: {
                        en: "For each `category`, show the category and how many products it has.",
                        de: "Zeig für jede Kategorie (`category`) die Kategorie und wie viele Produkte sie hat.",
                    },
                    lesson: {
                        en: "`GROUP BY column` puts rows with the same value into one group, and `COUNT(*)` then counts each group on its own: `SELECT status, COUNT(*) FROM orders GROUP BY status;`",
                        de: "`GROUP BY spalte` fasst Zeilen mit demselben Wert zu einer Gruppe zusammen, und `COUNT(*)` zählt dann jede Gruppe für sich: `SELECT status, COUNT(*) FROM orders GROUP BY status;`",
                    },
                    story: {
                        en: "I'm planning the shelves for the new shop floor. How many products does each department need room for?",
                        de: "Ich plane die Regale für die neue Verkaufsfläche. Für wie viele Produkte braucht jede Abteilung Platz?",
                    },
                    objectives: [
                        { en: "Group with `GROUP BY category`", de: "Gruppiere mit `GROUP BY category`" },
                        {
                            en: "Show each category with its number of products",
                            de: "Zeig jede Kategorie mit ihrer Anzahl an Produkten",
                        },
                    ],
                    hints: [
                        {
                            en: "Every column in the `SELECT` is either in the `GROUP BY` or inside a function such as `COUNT`.",
                            de: "Jede Spalte im `SELECT` steht entweder im `GROUP BY` oder in einer Funktion wie `COUNT`.",
                        },
                        {
                            en: "`SELECT category, COUNT(*) FROM products GROUP BY category;`",
                            de: "`SELECT category, COUNT(*) FROM products GROUP BY category;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT category, COUNT(*) FROM products GROUP BY category;",
                        requireKeywords: ["GROUP BY"],
                    },
                },
                {
                    id: "group-sum",
                    title: { en: "Bestsellers", de: "Bestseller" },
                    goal: {
                        en: "For each product in `order_items`, show its `product_id` and the number of units sold (the sum of `quantity`).",
                        de: "Zeig für jedes Produkt in `order_items` die `product_id` und die Zahl der verkauften Stück (die Summe von `quantity`).",
                    },
                    lesson: {
                        en: "Every aggregate works per group. `SUM` adds up within each group: `SELECT category, SUM(stock) FROM products GROUP BY category;`",
                        de: "Jede Aggregatfunktion arbeitet pro Gruppe. `SUM` addiert innerhalb jeder Gruppe: `SELECT category, SUM(stock) FROM products GROUP BY category;`",
                    },
                    story: {
                        en: "Which products sell best? Count the units, not the orders: someone who buys three Memory Cards bought three.",
                        de: "Was verkauft sich am besten? Zähl die Stück, nicht die Bestellungen: Wer drei Memory Cards kauft, hat drei gekauft.",
                    },
                    objectives: [
                        {
                            en: "Group `order_items` by `product_id`",
                            de: "Gruppiere `order_items` nach `product_id`",
                        },
                        { en: "Add up `quantity` per product", de: "Addiere `quantity` pro Produkt" },
                    ],
                    hints: [
                        {
                            en: "`COUNT(*)` would count order lines. You want `SUM(quantity)`.",
                            de: "`COUNT(*)` würde Bestellzeilen zählen. Du willst `SUM(quantity)`.",
                        },
                        {
                            en: "`SELECT product_id, SUM(quantity) FROM order_items GROUP BY product_id;`",
                            de: "`SELECT product_id, SUM(quantity) FROM order_items GROUP BY product_id;`",
                        },
                    ],
                    focusTable: "order_items",
                    task: {
                        kind: "query",
                        solution: "SELECT product_id, SUM(quantity) FROM order_items GROUP BY product_id;",
                        requireKeywords: ["GROUP BY"],
                    },
                },
                {
                    id: "having",
                    title: { en: "Regulars", de: "Stammkunden" },
                    goal: {
                        en: "Find the regulars: show the `customer_id` and the number of orders of every customer with at least 3 orders.",
                        de: "Finde die Stammkunden: Zeig die `customer_id` und die Zahl der Bestellungen aller Kunden mit mindestens 3 Bestellungen.",
                    },
                    lesson: {
                        en: "`WHERE` filters rows before they are grouped. `HAVING` filters the groups afterwards, so it can use `COUNT` and friends: `SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 4;`",
                        de: "`WHERE` filtert Zeilen, bevor sie gruppiert werden. `HAVING` filtert danach die Gruppen und kann deshalb `COUNT` und Co. benutzen: `SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 4;`",
                    },
                    story: {
                        en: "Regulars get a loyalty card. Anyone with three orders or more counts as a regular.",
                        de: "Stammkunden bekommen eine Treuekarte. Wer drei oder mehr Bestellungen hat, zählt als Stammkunde.",
                    },
                    objectives: [
                        {
                            en: "Group the orders by `customer_id`",
                            de: "Gruppiere die Bestellungen nach `customer_id`",
                        },
                        {
                            en: "Keep the groups with at least 3 orders using `HAVING`",
                            de: "Behalte mit `HAVING` die Gruppen mit mindestens 3 Bestellungen",
                        },
                    ],
                    hints: [
                        {
                            en: '"At least 3" is `>= 3`. The condition comes after `GROUP BY`.',
                            de: '"Mindestens 3" ist `>= 3`. Die Bedingung steht nach `GROUP BY`.',
                        },
                        {
                            en: "`SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 3;`",
                            de: "`SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 3;`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "query",
                        solution: "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) >= 3;",
                        requireKeywords: ["HAVING"],
                    },
                },
                {
                    id: "group-month",
                    title: { en: "Month by Month", de: "Monat für Monat" },
                    goal: {
                        en: "Show the number of orders per month: the month as `YYYY-MM` (like `2026-01`) and the count, oldest month first.",
                        de: "Zeig die Zahl der Bestellungen pro Monat: den Monat als `YYYY-MM` (wie `2026-01`) und die Anzahl, den ältesten Monat zuerst.",
                    },
                    lesson: {
                        en: "`strftime(format, date)` reshapes a date: `%Y` is the year, `%m` the month, `%d` the day. You can group by such a value: `SELECT strftime('%Y', joined) AS year, COUNT(*) FROM customers GROUP BY year;`",
                        de: "`strftime(format, datum)` formt ein Datum um: `%Y` ist das Jahr, `%m` der Monat, `%d` der Tag. Nach so einem Wert kannst du gruppieren: `SELECT strftime('%Y', joined) AS year, COUNT(*) FROM customers GROUP BY year;`",
                    },
                    story: {
                        en: "The bank wants to see how business is going. The number of orders per month is enough for them.",
                        de: "Die Bank will sehen, wie das Geschäft läuft. Die Zahl der Bestellungen pro Monat reicht ihr.",
                    },
                    objectives: [
                        { en: "Turn `ordered_at` into `YYYY-MM`", de: "Mach aus `ordered_at` ein `YYYY-MM`" },
                        {
                            en: "Count per month, oldest month first",
                            de: "Zähl pro Monat, den ältesten Monat zuerst",
                        },
                    ],
                    hints: [
                        {
                            en: "`strftime('%Y-%m', ordered_at)` gives the month. Name it with `AS`, then group and sort by that name.",
                            de: "`strftime('%Y-%m', ordered_at)` liefert den Monat. Gib ihm mit `AS` einen Namen, dann gruppiere und sortiere danach.",
                        },
                        {
                            en: "`SELECT strftime('%Y-%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month;`",
                            de: "`SELECT strftime('%Y-%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month;`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT strftime('%Y-%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month;",
                        ordered: true,
                        requireKeywords: ["GROUP BY"],
                    },
                },
            ],
        },
        {
            id: "join",
            title: { en: "Joining Tables", de: "Tabellen verknüpfen" },
            summary: {
                en: "Bring orders, customers, products and staff together with JOIN, LEFT JOIN and self joins.",
                de: "Bring Bestellungen, Kunden, Produkte und Personal zusammen: mit JOIN, LEFT JOIN und Self Joins.",
            },
            levels: [
                {
                    id: "inner-join",
                    title: { en: "Who Ordered?", de: "Wer hat bestellt?" },
                    goal: {
                        en: "For every order, show its `id` and the `name` of the customer who placed it.",
                        de: "Zeig für jede Bestellung ihre `id` und den `name` des Kunden, der sie aufgegeben hat.",
                    },
                    lesson: {
                        en: "`JOIN` puts two tables side by side. `ON` says which rows belong together, usually an id and the column that points to it. Short aliases save typing: `SELECT r.rating, p.name FROM reviews r JOIN products p ON p.id = r.product_id;`",
                        de: "`JOIN` stellt zwei Tabellen nebeneinander. `ON` sagt, welche Zeilen zusammengehören, meist eine id und die Spalte, die auf sie zeigt. Kurze Aliase sparen Tipparbeit: `SELECT r.rating, p.name FROM reviews r JOIN products p ON p.id = r.product_id;`",
                    },
                    story: {
                        en: "The order list only says customer 11, customer 3, and so on. I don't know everyone by number. Put the names next to the orders.",
                        de: "In der Bestellliste steht nur Kunde 11, Kunde 3 und so weiter. Ich kenne nicht alle an ihrer Nummer. Schreib die Namen neben die Bestellungen.",
                    },
                    objectives: [
                        { en: "Join `orders` with `customers`", de: "Verknüpfe `orders` mit `customers`" },
                        {
                            en: "Show the order `id` and the customer's `name`",
                            de: "Zeig die `id` der Bestellung und den `name` des Kunden",
                        },
                    ],
                    hints: [
                        {
                            en: "`orders.customer_id` points to `customers.id`. That is your `ON` condition.",
                            de: "`orders.customer_id` zeigt auf `customers.id`. Das ist deine `ON`-Bedingung.",
                        },
                        {
                            en: "`SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;`",
                            de: "`SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "query",
                        solution: "SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;",
                        requireKeywords: ["JOIN"],
                    },
                },
                {
                    id: "join-three",
                    title: { en: "The Packing List", de: "Die Packliste" },
                    goal: {
                        en: "Make the packing list for the `pending` orders: the order `id`, the product `name` and the `quantity` of each item.",
                        de: "Erstell die Packliste für die Bestellungen mit Status `pending`: die `id` der Bestellung, den `name` des Produkts und die `quantity` jeder Position.",
                    },
                    lesson: {
                        en: "A query can join more than two tables: each `JOIN` adds one, with its own `ON`. `SELECT c.name, r.rating, p.name FROM reviews r JOIN customers c ON c.id = r.customer_id JOIN products p ON p.id = r.product_id;`",
                        de: "Eine Abfrage kann mehr als zwei Tabellen verknüpfen: Jedes `JOIN` fügt eine hinzu, mit eigenem `ON`. `SELECT c.name, r.rating, p.name FROM reviews r JOIN customers c ON c.id = r.customer_id JOIN products p ON p.id = r.product_id;`",
                    },
                    story: {
                        en: "Three orders are waiting to be packed. I need to know which boxes go into which parcel.",
                        de: "Drei Bestellungen warten aufs Packen. Ich muss wissen, welche Kartons in welches Paket kommen.",
                    },
                    objectives: [
                        {
                            en: "Join `orders`, `order_items` and `products`",
                            de: "Verknüpfe `orders`, `order_items` und `products`",
                        },
                        { en: "Only items of `pending` orders", de: "Nur Positionen von `pending`-Bestellungen" },
                    ],
                    hints: [
                        {
                            en: "Go from `orders` to `order_items` through `order_id`, and from there to `products` through `product_id`. Filter with `WHERE o.status = 'pending'`.",
                            de: "Geh von `orders` über `order_id` zu `order_items` und von dort über `product_id` zu `products`. Filtere mit `WHERE o.status = 'pending'`.",
                        },
                        {
                            en: "`SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'pending';`",
                            de: "`SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'pending';`",
                        },
                    ],
                    focusTable: "order_items",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'pending';",
                        requireKeywords: ["JOIN"],
                    },
                },
                {
                    id: "left-join",
                    title: { en: "Never Ordered", de: "Noch nie bestellt" },
                    goal: {
                        en: "Find the customers who have never placed an order. Show their `name`.",
                        de: "Finde die Kunden, die noch nie bestellt haben. Zeig ihren `name`.",
                    },
                    lesson: {
                        en: "`JOIN` drops rows without a partner. `LEFT JOIN` keeps every row of the left table and fills the right side with NULL where nothing matches. So `WHERE right.id IS NULL` finds the rows without a partner: `SELECT p.name FROM products p LEFT JOIN suppliers s ON s.id = p.supplier_id WHERE s.id IS NULL;`",
                        de: "`JOIN` lässt Zeilen ohne Partner weg. `LEFT JOIN` behält jede Zeile der linken Tabelle und füllt die rechte Seite mit NULL, wo nichts passt. Deshalb findet `WHERE rechts.id IS NULL` die Zeilen ohne Partner: `SELECT p.name FROM products p LEFT JOIN suppliers s ON s.id = p.supplier_id WHERE s.id IS NULL;`",
                    },
                    story: {
                        en: "Some people signed up and never bought anything. I'd like to send them a welcome voucher.",
                        de: "Manche haben sich angemeldet und nie etwas gekauft. Denen möchte ich einen Willkommensgutschein schicken.",
                    },
                    objectives: [
                        {
                            en: "`LEFT JOIN` from `customers` to `orders`",
                            de: "`LEFT JOIN` von `customers` zu `orders`",
                        },
                        {
                            en: "Keep only the customers without an order",
                            de: "Behalte nur die Kunden ohne Bestellung",
                        },
                    ],
                    hints: [
                        {
                            en: "After a `LEFT JOIN`, a customer without orders has NULL in every column of `orders`.",
                            de: "Nach einem `LEFT JOIN` hat ein Kunde ohne Bestellungen in jeder Spalte von `orders` NULL.",
                        },
                        {
                            en: "`SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;`",
                            de: "`SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
                        // Two words, so LEFT OUTER JOIN counts too.
                        requireKeywords: ["LEFT", "JOIN"],
                    },
                },
                {
                    id: "left-join-count",
                    title: { en: "Orders per Customer", de: "Bestellungen pro Kunde" },
                    goal: {
                        en: "Show every customer's `name` with their number of orders. Customers without orders appear with 0.",
                        de: "Zeig den `name` jedes Kunden mit seiner Zahl an Bestellungen. Kunden ohne Bestellung stehen mit 0 da.",
                    },
                    lesson: {
                        en: "`COUNT(column)` skips NULL. After a `LEFT JOIN`, a row without a partner has NULL on the right side, so `COUNT(right.id)` gives 0 where `COUNT(*)` would give 1. Group by the id, not the name, since two people can share a name: `SELECT p.name, COUNT(r.id) FROM products p LEFT JOIN reviews r ON r.product_id = p.id GROUP BY p.id;`",
                        de: "`COUNT(spalte)` überspringt NULL. Nach einem `LEFT JOIN` hat eine Zeile ohne Partner rechts NULL, also liefert `COUNT(rechts.id)` dort 0, wo `COUNT(*)` 1 liefern würde. Gruppiere nach der id, nicht nach dem Namen, denn zwei Menschen können gleich heißen: `SELECT p.name, COUNT(r.id) FROM products p LEFT JOIN reviews r ON r.product_id = p.id GROUP BY p.id;`",
                    },
                    story: {
                        en: "For the yearly report I want everyone on the list, including the people who haven't bought anything yet.",
                        de: "Für den Jahresbericht will ich alle auf der Liste haben, auch die, die noch nichts gekauft haben.",
                    },
                    objectives: [
                        {
                            en: "`LEFT JOIN` customers with their orders and group per customer",
                            de: "Verknüpfe Kunden per `LEFT JOIN` mit ihren Bestellungen und gruppiere pro Kunde",
                        },
                        { en: "Customers without orders show 0", de: "Kunden ohne Bestellung zeigen 0" },
                    ],
                    hints: [
                        {
                            en: "Count `o.id`, not `*`, and group by `c.id`.",
                            de: "Zähl `o.id`, nicht `*`, und gruppiere nach `c.id`.",
                        },
                        {
                            en: "`SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id;`",
                            de: "`SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id;",
                        // The level is about counting after a LEFT JOIN, as its first objective says.
                        requireKeywords: ["LEFT", "JOIN", "GROUP BY"],
                    },
                },
                {
                    id: "join-revenue",
                    title: { en: "Revenue per Department", de: "Umsatz pro Abteilung" },
                    goal: {
                        en: "Show the revenue of each product `category`: the sum of `quantity * unit_price` over the items of all `shipped` orders. Use `unit_price`, the price an item really sold for, not today's `price`.",
                        de: "Zeig den Umsatz jeder Produktkategorie (`category`): die Summe von `quantity * unit_price` über die Positionen aller Bestellungen mit Status `shipped`. Nimm `unit_price`, den Preis, zu dem verkauft wurde, nicht den heutigen `price`.",
                    },
                    lesson: {
                        en: "Joins, `WHERE` and `GROUP BY` work together: first the tables are joined, then `WHERE` filters the rows, then the rest is grouped. You can sum a calculation too: `SELECT o.status, SUM(oi.quantity) FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.status;`",
                        de: "Joins, `WHERE` und `GROUP BY` arbeiten zusammen: Erst werden die Tabellen verknüpft, dann filtert `WHERE` die Zeilen, dann wird der Rest gruppiert. Du kannst auch eine Rechnung summieren: `SELECT o.status, SUM(oi.quantity) FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.status;`",
                    },
                    story: {
                        en: "My tax adviser wants the revenue per department. Only money that really came in: shipped orders, at the price the customer paid.",
                        de: "Mein Steuerberater will den Umsatz pro Abteilung. Nur Geld, das wirklich reinkam: verschickte Bestellungen, zu dem Preis, den der Kunde bezahlt hat.",
                    },
                    objectives: [
                        {
                            en: "Join `order_items`, `orders` and `products`",
                            de: "Verknüpfe `order_items`, `orders` und `products`",
                        },
                        {
                            en: "Sum `quantity * unit_price` per category, shipped orders only",
                            de: "Summiere `quantity * unit_price` pro Kategorie, nur verschickte Bestellungen",
                        },
                    ],
                    hints: [
                        {
                            en: "`category` is in `products`, `status` in `orders`, `quantity` and `unit_price` in `order_items`. Join all three.",
                            de: "`category` steht in `products`, `status` in `orders`, `quantity` und `unit_price` in `order_items`. Verknüpfe alle drei.",
                        },
                        {
                            en: "`SELECT p.category, SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category;`",
                            de: "`SELECT p.category, SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category;`",
                        },
                    ],
                    focusTable: "order_items",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT p.category, SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category;",
                        requireKeywords: ["JOIN", "GROUP BY"],
                    },
                },
                {
                    id: "self-join",
                    title: { en: "Who's the Boss?", de: "Wer ist der Chef?" },
                    goal: {
                        en: "For every staff member who has a manager, show their name as `employee` and their manager's name as `manager`.",
                        de: "Zeig für alle im Team, die eine Führungskraft haben, ihren Namen als `employee` und den Namen der Führungskraft als `manager`.",
                    },
                    lesson: {
                        en: "A table can be joined with itself. Give it two aliases and treat them like two tables. This lists pairs of customers from the same city: `SELECT a.name, b.name FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id;`",
                        de: "Eine Tabelle lässt sich mit sich selbst verknüpfen. Gib ihr zwei Aliase und behandle sie wie zwei Tabellen. Das hier listet Paare von Kunden aus derselben Stadt: `SELECT a.name, b.name FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id;`",
                    },
                    story: {
                        en: "Our new trainee keeps asking who reports to whom. Make a list I can pin to the wall.",
                        de: "Unsere neue Auszubildende fragt ständig, wer wem berichtet. Mach mir eine Liste, die ich an die Wand hängen kann.",
                    },
                    objectives: [
                        { en: "Join `staff` with itself", de: "Verknüpfe `staff` mit sich selbst" },
                        {
                            en: "Name the columns `employee` and `manager`",
                            de: "Nenne die Spalten `employee` und `manager`",
                        },
                    ],
                    hints: [
                        {
                            en: "Use `staff e` for the employee and `staff m` for the manager. The employee's `manager_id` is the manager's `id`.",
                            de: "Nimm `staff e` für die Angestellten und `staff m` für die Führungskraft. Die `manager_id` von `e` ist die `id` von `m`.",
                        },
                        {
                            en: "`SELECT e.name AS employee, m.name AS manager FROM staff e JOIN staff m ON m.id = e.manager_id;`",
                            de: "`SELECT e.name AS employee, m.name AS manager FROM staff e JOIN staff m ON m.id = e.manager_id;`",
                        },
                    ],
                    focusTable: "staff",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT e.name AS employee, m.name AS manager FROM staff e JOIN staff m ON m.id = e.manager_id;",
                        columnNames: true,
                        requireKeywords: ["JOIN"],
                    },
                },
            ],
        },
        {
            id: "logic",
            title: { en: "Logic and Functions", de: "Logik und Funktionen" },
            summary: {
                en: "CASE, COALESCE, text and date functions, subqueries and UNION.",
                de: "CASE, COALESCE, Text- und Datumsfunktionen, Unterabfragen und UNION.",
            },
            levels: [
                {
                    id: "case",
                    title: { en: "Price Bands", de: "Preisklassen" },
                    goal: {
                        en: "Show each product's `name` and its price band as `band`: `budget` under 20, `standard` from 20 to under 50, `premium` from 50 up.",
                        de: "Zeig von jedem Produkt den `name` und seine Preisklasse als `band`: `budget` unter 20, `standard` von 20 bis unter 50, `premium` ab 50.",
                    },
                    lesson: {
                        en: "`CASE` picks a value by condition. The first `WHEN` that is true wins, `ELSE` covers the rest, and `END` closes it: `SELECT name, CASE WHEN stock = 0 THEN 'sold out' ELSE 'available' END AS state FROM products;`",
                        de: "`CASE` wählt einen Wert nach Bedingung. Das erste `WHEN`, das zutrifft, gewinnt, `ELSE` deckt den Rest ab, und `END` schließt ab: `SELECT name, CASE WHEN stock = 0 THEN 'sold out' ELSE 'available' END AS state FROM products;`",
                    },
                    story: {
                        en: "The website gets three filters: budget, standard and premium. Sort every product into one of them.",
                        de: "Die Website bekommt drei Filter: budget, standard und premium. Ordne jedes Produkt einem davon zu.",
                    },
                    objectives: [
                        { en: "Use `CASE WHEN ... THEN ... END`", de: "Benutze `CASE WHEN ... THEN ... END`" },
                        {
                            en: "A price of exactly 20 is `standard`, exactly 50 is `premium`",
                            de: "Genau 20 ist `standard`, genau 50 ist `premium`",
                        },
                    ],
                    hints: [
                        {
                            en: "Go from the bottom up: `WHEN price < 20 THEN 'budget'`, then `WHEN price < 50 THEN 'standard'`, and everything else is `premium`.",
                            de: "Arbeite dich von unten nach oben: `WHEN price < 20 THEN 'budget'`, dann `WHEN price < 50 THEN 'standard'`, und alles andere ist `premium`.",
                        },
                        {
                            en: "`SELECT name, CASE WHEN price < 20 THEN 'budget' WHEN price < 50 THEN 'standard' ELSE 'premium' END AS band FROM products;`",
                            de: "`SELECT name, CASE WHEN price < 20 THEN 'budget' WHEN price < 50 THEN 'standard' ELSE 'premium' END AS band FROM products;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT name, CASE WHEN price < 20 THEN 'budget' WHEN price < 50 THEN 'standard' ELSE 'premium' END AS band FROM products;",
                        columnNames: true,
                        requireKeywords: ["CASE"],
                    },
                },
                {
                    id: "coalesce",
                    title: { en: "Missing Cities", de: "Fehlende Städte" },
                    goal: {
                        en: "Show every customer's `name` and `city`. Where the city is missing, show `unknown` instead.",
                        de: "Zeig von jedem Kunden `name` und `city`. Wo die Stadt fehlt, zeig stattdessen `unknown`.",
                    },
                    lesson: {
                        en: "`COALESCE(a, b, ...)` returns the first value that is not NULL, which makes it a fallback: `SELECT name, COALESCE(supplier_id, 'none') FROM products;`",
                        de: "`COALESCE(a, b, ...)` liefert den ersten Wert, der nicht NULL ist, und taugt so als Ersatzwert: `SELECT name, COALESCE(supplier_id, 'none') FROM products;`",
                    },
                    story: {
                        en: "I'm printing labels for the parcel service. An empty city looks like a mistake, so write unknown there.",
                        de: "Ich drucke Etiketten für den Paketdienst. Eine leere Stadt sieht nach einem Fehler aus, also schreib dort unknown hin.",
                    },
                    objectives: [
                        { en: "Use `COALESCE`", de: "Benutze `COALESCE`" },
                        {
                            en: "Every customer appears, missing cities read `unknown`",
                            de: "Jeder Kunde erscheint, fehlende Städte lauten `unknown`",
                        },
                    ],
                    hints: [
                        {
                            en: "`COALESCE(city, 'unknown')` gives the city, or `unknown` where it is NULL.",
                            de: "`COALESCE(city, 'unknown')` liefert die Stadt, oder `unknown`, wo sie NULL ist.",
                        },
                        {
                            en: "`SELECT name, COALESCE(city, 'unknown') FROM customers;`",
                            de: "`SELECT name, COALESCE(city, 'unknown') FROM customers;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution: "SELECT name, COALESCE(city, 'unknown') FROM customers;",
                        requireKeywords: ["COALESCE"],
                    },
                },
                {
                    id: "string-functions",
                    title: { en: "E-mail Domains", de: "E-Mail-Domains" },
                    goal: {
                        en: "For every customer with an `email`, show their `name` and the domain of the address: the part after the `@`.",
                        de: "Zeig für jeden Kunden mit `email` den `name` und die Domain der Adresse: den Teil nach dem `@`.",
                    },
                    lesson: {
                        en: "`INSTR(text, part)` finds where `part` starts in `text`, counting from 1. `SUBSTR(text, start)` returns the text from position `start` on. Together they cut text apart: `SELECT name, SUBSTR(name, INSTR(name, ' ') + 1) AS surname FROM customers;`",
                        de: "`INSTR(text, teil)` findet, wo `teil` in `text` beginnt, gezählt ab 1. `SUBSTR(text, start)` liefert den Text ab Position `start`. Zusammen zerlegen sie Text: `SELECT name, SUBSTR(name, INSTR(name, ' ') + 1) AS surname FROM customers;`",
                    },
                    story: {
                        en: "Lots of our mails bounce lately. I want to see which mail providers our customers use.",
                        de: "In letzter Zeit kommen viele unserer Mails zurück. Ich will sehen, welche Mail-Anbieter unsere Kunden nutzen.",
                    },
                    objectives: [
                        { en: "Find the `@` with `INSTR`", de: "Finde das `@` mit `INSTR`" },
                        {
                            en: "Return the part after it with `SUBSTR`",
                            de: "Gib mit `SUBSTR` den Teil danach zurück",
                        },
                    ],
                    hints: [
                        {
                            en: "The domain starts one character after the `@`, at `INSTR(email, '@') + 1`. Leave out customers whose `email` is NULL.",
                            de: "Die Domain beginnt ein Zeichen nach dem `@`, bei `INSTR(email, '@') + 1`. Lass Kunden weg, deren `email` NULL ist.",
                        },
                        {
                            en: "`SELECT name, SUBSTR(email, INSTR(email, '@') + 1) FROM customers WHERE email IS NOT NULL;`",
                            de: "`SELECT name, SUBSTR(email, INSTR(email, '@') + 1) FROM customers WHERE email IS NOT NULL;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT name, SUBSTR(email, INSTR(email, '@') + 1) FROM customers WHERE email IS NOT NULL;",
                    },
                },
                {
                    id: "date-functions",
                    title: { en: "The Last 30 Days", de: "Die letzten 30 Tage" },
                    goal: {
                        en: "Show the `id` and `ordered_at` of every order from the last 30 days. The day 30 days ago counts. Let the database work out that date: in the shop's database, today is 2 March 2026.",
                        de: "Zeig `id` und `ordered_at` aller Bestellungen der letzten 30 Tage. Der Tag vor genau 30 Tagen zählt mit. Lass die Datenbank das Datum ausrechnen: In der Datenbank des Ladens ist heute der 2. März 2026.",
                    },
                    lesson: {
                        en: "`date('now')` is today's date as `YYYY-MM-DD`. Modifiers shift it: `date('now', '-7 days')` is a week ago. Dates in this form sort like text, so `>=` compares them correctly: `SELECT name, joined FROM customers WHERE joined >= date('now', '-1 year');`",
                        de: "`date('now')` ist das heutige Datum als `YYYY-MM-DD`. Modifikatoren verschieben es: `date('now', '-7 days')` ist vor einer Woche. Datumswerte in dieser Form sortieren wie Text, also vergleicht `>=` sie richtig: `SELECT name, joined FROM customers WHERE joined >= date('now', '-1 year');`",
                    },
                    story: {
                        en: "Before the monthly report I check the orders of the last 30 days. Today counts, and so does the day 30 days ago.",
                        de: "Vor dem Monatsbericht prüfe ich die Bestellungen der letzten 30 Tage. Heute zählt mit, und der Tag vor 30 Tagen auch.",
                    },
                    objectives: [
                        {
                            en: "Work out the date 30 days ago with `date('now', ...)`",
                            de: "Rechne mit `date('now', ...)` das Datum vor 30 Tagen aus",
                        },
                        { en: "Show the orders from that day on", de: "Zeig die Bestellungen ab diesem Tag" },
                    ],
                    hints: [
                        {
                            en: "`date('now', '-30 days')` is the first day that counts. Use `>=`, so that day is included.",
                            de: "`date('now', '-30 days')` ist der erste Tag, der zählt. Nimm `>=`, damit dieser Tag dabei ist.",
                        },
                        {
                            en: "`SELECT id, ordered_at FROM orders WHERE ordered_at >= date('now', '-30 days');`",
                            de: "`SELECT id, ordered_at FROM orders WHERE ordered_at >= date('now', '-30 days');`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "query",
                        solution: "SELECT id, ordered_at FROM orders WHERE ordered_at >= date('now', '-30 days');",
                        requireKeywords: ["DATE"],
                    },
                },
                {
                    id: "subquery-scalar",
                    title: { en: "Above Average", de: "Über dem Durchschnitt" },
                    goal: {
                        en: "Show the `name` and `price` of every product that costs more than the average price of all products.",
                        de: "Zeig `name` und `price` aller Produkte, die mehr kosten als der Durchschnittspreis aller Produkte.",
                    },
                    lesson: {
                        en: "A query in brackets can stand where a value goes. It runs first, and its result is used like a number: `SELECT order_id, quantity FROM order_items WHERE quantity > (SELECT AVG(quantity) FROM order_items);`",
                        de: "Eine Abfrage in Klammern kann dort stehen, wo ein Wert hingehört. Sie läuft zuerst, und ihr Ergebnis wird wie eine Zahl benutzt: `SELECT order_id, quantity FROM order_items WHERE quantity > (SELECT AVG(quantity) FROM order_items);`",
                    },
                    story: {
                        en: "I want to keep the pricier products behind the counter. Let's say everything above the average price.",
                        de: "Die teureren Produkte sollen hinter die Theke. Sagen wir: alles über dem Durchschnittspreis.",
                    },
                    objectives: [
                        {
                            en: "Work out the average in a subquery",
                            de: "Rechne den Durchschnitt in einer Unterabfrage aus",
                        },
                        { en: "Compare each `price` with it", de: "Vergleiche jeden `price` damit" },
                    ],
                    hints: [
                        {
                            en: "Write `(SELECT AVG(price) FROM products)` on the right of the `>`. A typed number would only fit today's prices.",
                            de: "Schreib `(SELECT AVG(price) FROM products)` rechts neben das `>`. Eine getippte Zahl passt nur zu den heutigen Preisen.",
                        },
                        {
                            en: "`SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);`",
                            de: "`SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);",
                        requireKeywords: ["AVG"],
                    },
                },
                {
                    id: "subquery-in",
                    title: { en: "Console Owners", de: "Konsolenbesitzer" },
                    goal: {
                        en: "Show the `name` of every customer who has ever ordered a product of the category `Console`. Each customer appears once.",
                        de: "Zeig den `name` aller Kunden, die jemals ein Produkt der Kategorie `Console` bestellt haben. Jeder Kunde erscheint einmal.",
                    },
                    lesson: {
                        en: "`IN (SELECT ...)` checks whether a value is in the list a subquery returns. Each row of the outer query appears at most once, however often it matches: `SELECT name FROM products WHERE id IN (SELECT product_id FROM reviews WHERE rating = 5);`",
                        de: "`IN (SELECT ...)` prüft, ob ein Wert in der Liste steht, die eine Unterabfrage liefert. Jede Zeile der äußeren Abfrage erscheint höchstens einmal, egal wie oft sie passt: `SELECT name FROM products WHERE id IN (SELECT product_id FROM reviews WHERE rating = 5);`",
                    },
                    story: {
                        en: "A console cleaning kit is coming in. I'd like to tell everyone who bought a console from us, but nobody twice.",
                        de: "Bald kommt ein Reinigungsset für Konsolen. Ich will allen Bescheid sagen, die bei uns eine Konsole gekauft haben, aber niemandem doppelt.",
                    },
                    objectives: [
                        {
                            en: "Find the ids of the console buyers in a subquery",
                            de: "Finde die ids der Konsolenkäufer in einer Unterabfrage",
                        },
                        {
                            en: "Pick their names with `IN`, each customer once",
                            de: "Hol ihre Namen mit `IN`, jeden Kunden einmal",
                        },
                    ],
                    hints: [
                        {
                            en: "The subquery joins `orders`, `order_items` and `products` and returns `o.customer_id` where `p.category = 'Console'`.",
                            de: "Die Unterabfrage verknüpft `orders`, `order_items` und `products` und liefert `o.customer_id`, wo `p.category = 'Console'` ist.",
                        },
                        {
                            en: "`SELECT name FROM customers WHERE id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE p.category = 'Console');`",
                            de: "`SELECT name FROM customers WHERE id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE p.category = 'Console');`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution:
                            "SELECT name FROM customers WHERE id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE p.category = 'Console');",
                        requireKeywords: ["IN"],
                    },
                },
                {
                    id: "union",
                    title: { en: "Everyone on One List", de: "Alle auf einer Liste" },
                    goal: {
                        en: "Make one list of names: all customers and all staff. Every name appears only once, also when it is on both lists.",
                        de: "Mach eine Liste mit Namen: alle Kunden und das ganze Personal. Jeder Name erscheint nur einmal, auch wenn er auf beiden Listen steht.",
                    },
                    lesson: {
                        en: "`UNION` stacks the results of two queries with the same number of columns and removes duplicate rows. `UNION ALL` keeps them: `SELECT city FROM customers UNION SELECT country FROM suppliers;`",
                        de: "`UNION` stapelt die Ergebnisse zweier Abfragen mit gleich vielen Spalten und entfernt doppelte Zeilen. `UNION ALL` behält sie: `SELECT city FROM customers UNION SELECT country FROM suppliers;`",
                    },
                    story: {
                        en: "Customers and staff are invited to the summer party. One guest list, please, and nobody on it twice.",
                        de: "Kunden und Personal sind zum Sommerfest eingeladen. Bitte eine Gästeliste, und niemand steht doppelt drauf.",
                    },
                    objectives: [
                        { en: "Combine two queries with `UNION`", de: "Verbinde zwei Abfragen mit `UNION`" },
                        { en: "Every name only once", de: "Jeder Name nur einmal" },
                    ],
                    hints: [
                        {
                            en: "Write `SELECT name FROM customers`, then `UNION`, then the same for `staff`.",
                            de: "Schreib `SELECT name FROM customers`, dann `UNION`, dann dasselbe für `staff`.",
                        },
                        {
                            en: "`SELECT name FROM customers UNION SELECT name FROM staff;`",
                            de: "`SELECT name FROM customers UNION SELECT name FROM staff;`",
                        },
                    ],
                    focusTable: "staff",
                    task: {
                        kind: "query",
                        solution: "SELECT name FROM customers UNION SELECT name FROM staff;",
                        requireKeywords: ["UNION"],
                    },
                },
            ],
        },
        {
            id: "bulk-modify",
            title: { en: "Changing Data with Queries", de: "Daten mit Abfragen ändern" },
            summary: {
                en: "Let a query decide which rows to copy or change: INSERT ... SELECT and UPDATE with a subquery.",
                de: "Lass eine Abfrage entscheiden, welche Zeilen kopiert oder geändert werden: INSERT ... SELECT und UPDATE mit Unterabfrage.",
            },
            levels: [
                {
                    id: "insert-select",
                    title: { en: "Into the Archive", de: "Ab ins Archiv" },
                    goal: {
                        en: "Copy every `cancelled` order into the table `archived_orders`, which has the same columns as `orders`. Leave `orders` as it is.",
                        de: "Kopier alle Bestellungen mit Status `cancelled` in die Tabelle `archived_orders`, die dieselben Spalten wie `orders` hat. Lass `orders`, wie es ist.",
                    },
                    lesson: {
                        en: "`INSERT INTO table SELECT ...` inserts whatever a query returns, as many rows as it finds. The columns must match in number and order: `INSERT INTO archived_orders (id, customer_id, ordered_at, status) SELECT id, customer_id, ordered_at, 'old' FROM orders WHERE ordered_at < '2025-12-01';`",
                        de: "`INSERT INTO tabelle SELECT ...` fügt ein, was eine Abfrage liefert, so viele Zeilen, wie sie findet. Die Spalten müssen in Anzahl und Reihenfolge passen: `INSERT INTO archived_orders (id, customer_id, ordered_at, status) SELECT id, customer_id, ordered_at, 'old' FROM orders WHERE ordered_at < '2025-12-01';`",
                    },
                    story: {
                        en: "Cancelled orders clutter the books. Copy them into the archive first; I'll decide later whether to delete them.",
                        de: "Stornierte Bestellungen bringen die Bücher durcheinander. Kopier sie erst mal ins Archiv; ob sie gelöscht werden, entscheide ich später.",
                    },
                    objectives: [
                        {
                            en: "Insert with `INSERT INTO ... SELECT`",
                            de: "Füge mit `INSERT INTO ... SELECT` ein",
                        },
                        {
                            en: "Copy exactly the cancelled orders, and keep `orders` unchanged",
                            de: "Kopier genau die stornierten Bestellungen und lass `orders` unverändert",
                        },
                    ],
                    hints: [
                        {
                            en: "Write the `SELECT` that finds the cancelled orders first, then put `INSERT INTO archived_orders` in front of it.",
                            de: "Schreib zuerst das `SELECT`, das die stornierten Bestellungen findet, und setz dann `INSERT INTO archived_orders` davor.",
                        },
                        {
                            en: "`INSERT INTO archived_orders SELECT * FROM orders WHERE status = 'cancelled';`",
                            de: "`INSERT INTO archived_orders SELECT * FROM orders WHERE status = 'cancelled';`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "state",
                        solution: "INSERT INTO archived_orders SELECT * FROM orders WHERE status = 'cancelled';",
                        // Both tables: the copy must be complete and the originals must stay.
                        checkQuery:
                            "SELECT 'archived_orders', id, customer_id, ordered_at, status FROM archived_orders UNION ALL SELECT 'orders', id, customer_id, ordered_at, status FROM orders ORDER BY 1, 2;",
                        ordered: true,
                    },
                },
                {
                    id: "update-subquery",
                    title: { en: "Popular Means Pricier", de: "Beliebt heißt teurer" },
                    goal: {
                        en: "Raise the `price` by 10 percent (`price * 1.1`) for every product whose average review `rating` is 4.5 or higher. All other prices stay.",
                        de: "Erhöh den `price` um 10 Prozent (`price * 1.1`) bei jedem Produkt, dessen durchschnittliche Bewertung (`rating`) bei 4.5 oder höher liegt. Alle anderen Preise bleiben.",
                    },
                    lesson: {
                        en: "A subquery works in `UPDATE` and `DELETE` too. `WHERE id IN (SELECT ...)` changes exactly the rows the subquery picks: `UPDATE products SET stock = stock + 10 WHERE id IN (SELECT product_id FROM order_items GROUP BY product_id HAVING SUM(quantity) >= 4);`",
                        de: "Eine Unterabfrage funktioniert auch in `UPDATE` und `DELETE`. `WHERE id IN (SELECT ...)` ändert genau die Zeilen, die die Unterabfrage auswählt: `UPDATE products SET stock = stock + 10 WHERE id IN (SELECT product_id FROM order_items GROUP BY product_id HAVING SUM(quantity) >= 4);`",
                    },
                    story: {
                        en: "Our best-rated products sell out the fastest. Time to charge a little more for them.",
                        de: "Unsere bestbewerteten Produkte sind am schnellsten ausverkauft. Zeit, ein bisschen mehr dafür zu verlangen.",
                    },
                    objectives: [
                        {
                            en: "Find the products with an average rating of at least 4.5 in a subquery",
                            de: "Finde in einer Unterabfrage die Produkte mit einer Durchschnittsbewertung von mindestens 4.5",
                        },
                        {
                            en: "Raise only their prices by 10 percent",
                            de: "Erhöh nur deren Preise um 10 Prozent",
                        },
                    ],
                    hints: [
                        {
                            en: "The subquery groups `reviews` by `product_id` and keeps the groups with `HAVING AVG(rating) >= 4.5`.",
                            de: "Die Unterabfrage gruppiert `reviews` nach `product_id` und behält die Gruppen mit `HAVING AVG(rating) >= 4.5`.",
                        },
                        {
                            en: "`UPDATE products SET price = price * 1.1 WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= 4.5);`",
                            de: "`UPDATE products SET price = price * 1.1 WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= 4.5);`",
                        },
                    ],
                    focusTable: "reviews",
                    task: {
                        kind: "state",
                        solution:
                            "UPDATE products SET price = price * 1.1 WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= 4.5);",
                        // Rounded, so `ROUND(price * 1.1, 2)` and `price * 110 / 100` count as well.
                        checkQuery: "SELECT id, ROUND(price, 2) FROM products ORDER BY id;",
                        ordered: true,
                    },
                },
            ],
        },
    ],
};
