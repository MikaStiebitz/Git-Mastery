import { byteShop } from "./byteShop";
import type { Course } from "./types";

/**
 * The beginner course: reading one table, filtering, sorting, then changing data.
 *
 * Every level is graded by its result (src/test/content.test.ts runs every solution against both
 * datasets). Text is written for someone who has never typed SQL: one new idea per level, shown in
 * the lesson with a tiny example on a different table or column than the task, so the example is a
 * pattern to adapt and not the answer to copy.
 */
export const beginnerCourse: Course = {
    id: "beginner",
    tier: "beginner",
    title: { en: "Beginner", de: "Einsteiger" },
    summary: {
        en: "Your first queries: read a table, filter and sort rows, then change data and build a table.",
        de: "Deine ersten Abfragen: Tabellen lesen, Zeilen filtern und sortieren, dann Daten ändern und eine Tabelle bauen.",
    },
    dataset: byteShop,
    stages: [
        {
            id: "select",
            title: { en: "First Queries", de: "Erste Abfragen" },
            summary: {
                en: "Ask the database for data: whole tables, single columns, calculated values.",
                de: "Frag die Datenbank nach Daten: ganze Tabellen, einzelne Spalten, berechnete Werte.",
            },
            levels: [
                {
                    id: "select-all",
                    title: { en: "Look at the Shelf", de: "Ein Blick ins Regal" },
                    goal: {
                        en: "Show every row and every column of the `products` table.",
                        de: "Zeig alle Zeilen und alle Spalten der Tabelle `products`.",
                    },
                    lesson: {
                        en: "`SELECT` asks for data, `FROM` names the table. The star `*` means every column. A statement ends with a semicolon: `SELECT * FROM orders;`",
                        de: "`SELECT` fragt nach Daten, `FROM` nennt die Tabelle. Der Stern `*` steht für alle Spalten. Eine Anweisung endet mit einem Semikolon: `SELECT * FROM orders;`",
                    },
                    story: {
                        en: "Welcome to Byte Shop! Before you help customers, get to know what we sell.",
                        de: "Willkommen bei Byte Shop! Bevor du Kunden berätst, lern erst mal unser Sortiment kennen.",
                    },
                    objectives: [
                        {
                            en: "Query the `products` table",
                            de: "Frag die Tabelle `products` ab",
                        },
                        { en: "Return all of its rows and columns", de: "Gib alle Zeilen und Spalten zurück" },
                    ],
                    hints: [
                        {
                            en: "The pattern is `SELECT * FROM table_name;`",
                            de: "Das Muster ist `SELECT * FROM tabellenname;`",
                        },
                        {
                            en: "Type `SELECT * FROM products;` and press Run query (or Ctrl/⌘+Enter).",
                            de: "Tippe `SELECT * FROM products;` und drück „Abfrage ausführen“ (oder Strg/⌘+Enter).",
                        },
                    ],
                    focusTable: "products",
                    starter: "SELECT * FROM products;",
                    task: { kind: "query", solution: "SELECT * FROM products;" },
                },
                {
                    id: "pick-columns",
                    title: { en: "Just the Price Tags", de: "Nur die Preisschilder" },
                    goal: {
                        en: "List every product's `name` and `price`, in that order.",
                        de: "Liste von jedem Produkt `name` und `price` auf, in dieser Reihenfolge.",
                    },
                    lesson: {
                        en: "Instead of `*`, name the columns you want, separated by commas. They come back in the order you list them: `SELECT city, name FROM customers;`",
                        de: "Statt `*` nennst du die Spalten, die du willst, getrennt durch Kommas. Sie kommen in der Reihenfolge zurück, in der du sie aufzählst: `SELECT city, name FROM customers;`",
                    },
                    story: {
                        en: "I need new price tags printed. Only name and price, please, the printer is tiny.",
                        de: "Ich brauche neue Preisschilder. Bitte nur Name und Preis, der Drucker ist winzig.",
                    },
                    objectives: [
                        { en: "Select only `name` and `price`", de: "Wähle nur `name` und `price` aus" },
                        { en: "Include every product", de: "Nimm jedes Produkt mit" },
                    ],
                    hints: [
                        {
                            en: "List the two columns after `SELECT`, separated by a comma.",
                            de: "Zähl die beiden Spalten nach `SELECT` auf, getrennt durch ein Komma.",
                        },
                        {
                            en: "`SELECT name, price FROM products;`",
                            de: "`SELECT name, price FROM products;`",
                        },
                    ],
                    focusTable: "products",
                    starter: "SELECT name, ... FROM products;",
                    task: { kind: "query", solution: "SELECT name, price FROM products;" },
                },
                {
                    id: "calculate",
                    title: { en: "What's on the Shelf Worth?", de: "Was ist das Regal wert?" },
                    goal: {
                        en: "For every product, show its `name` and the value of its stock (`price` times `stock`) in a column called `stock_value`.",
                        de: "Zeig für jedes Produkt den `name` und den Wert des Lagerbestands (`price` mal `stock`) in einer Spalte namens `stock_value`.",
                    },
                    lesson: {
                        en: "A column can be a calculation: `+ - * /` work like on a calculator. `AS` gives the result a name: `SELECT quantity * 2 AS doubled FROM orders;`",
                        de: "Eine Spalte kann eine Rechnung sein: `+ - * /` funktionieren wie auf dem Taschenrechner. `AS` gibt dem Ergebnis einen Namen: `SELECT quantity * 2 AS doubled FROM orders;`",
                    },
                    story: {
                        en: "The insurance wants to know how much stock we keep. Per product, please.",
                        de: "Die Versicherung will wissen, wie viel Ware wir lagern. Bitte pro Produkt.",
                    },
                    objectives: [
                        {
                            en: "Calculate `price * stock` for each product",
                            de: "Berechne `price * stock` für jedes Produkt",
                        },
                        { en: "Name the column `stock_value`", de: "Nenne die Spalte `stock_value`" },
                    ],
                    hints: [
                        {
                            en: "The second column is not a column of the table but the expression `price * stock`.",
                            de: "Die zweite Spalte ist keine Spalte der Tabelle, sondern der Ausdruck `price * stock`.",
                        },
                        {
                            en: "`SELECT name, price * stock AS stock_value FROM products;`",
                            de: "`SELECT name, price * stock AS stock_value FROM products;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price * stock AS stock_value FROM products;",
                        columnNames: true,
                    },
                },
                {
                    id: "distinct",
                    title: { en: "Which Departments?", de: "Welche Abteilungen?" },
                    goal: {
                        en: "List each product `category` exactly once.",
                        de: "Liste jede Produktkategorie (`category`) genau einmal auf.",
                    },
                    lesson: {
                        en: "`SELECT DISTINCT` drops duplicate rows from the result: `SELECT DISTINCT city FROM customers;` shows every city once, however many customers live there.",
                        de: "`SELECT DISTINCT` entfernt doppelte Zeilen aus dem Ergebnis: `SELECT DISTINCT city FROM customers;` zeigt jede Stadt einmal, egal wie viele Kunden dort wohnen.",
                    },
                    story: {
                        en: "We want signs for each department in the shop. Which signs do we need?",
                        de: "Wir wollen für jede Abteilung im Laden ein Schild. Welche Schilder brauchen wir?",
                    },
                    objectives: [
                        { en: "Use `DISTINCT`", de: "Benutze `DISTINCT`" },
                        { en: "Return every category once", de: "Gib jede Kategorie einmal zurück" },
                    ],
                    hints: [
                        {
                            en: "`DISTINCT` goes right after `SELECT`.",
                            de: "`DISTINCT` steht direkt nach `SELECT`.",
                        },
                        {
                            en: "`SELECT DISTINCT category FROM products;`",
                            de: "`SELECT DISTINCT category FROM products;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT DISTINCT category FROM products;",
                        requireKeywords: ["DISTINCT"],
                    },
                },
            ],
        },
        {
            id: "filter",
            title: { en: "Filtering", de: "Filtern" },
            summary: {
                en: "Keep only the rows you need with WHERE: comparisons, AND and OR, lists, patterns and missing values.",
                de: "Behalte mit WHERE nur die Zeilen, die du brauchst: Vergleiche, AND und OR, Listen, Muster und fehlende Werte.",
            },
            levels: [
                {
                    id: "where",
                    title: { en: "Console Corner", de: "Die Konsolen-Ecke" },
                    goal: {
                        en: "Show the `name` and `price` of every product in the category `Console`.",
                        de: "Zeig `name` und `price` aller Produkte der Kategorie `Console`.",
                    },
                    lesson: {
                        en: "`WHERE` keeps only the rows for which a condition is true. Text goes in single quotes and is case-sensitive: `SELECT * FROM orders WHERE status = 'pending';`",
                        de: "`WHERE` behält nur die Zeilen, für die eine Bedingung wahr ist. Text steht in einfachen Anführungszeichen, Groß- und Kleinschreibung zählt: `SELECT * FROM orders WHERE status = 'pending';`",
                    },
                    story: {
                        en: "A customer asks what consoles we have. Just consoles, not the whole catalogue.",
                        de: "Ein Kunde fragt, welche Konsolen wir haben. Nur Konsolen, nicht den ganzen Katalog.",
                    },
                    objectives: [
                        { en: "Filter with `WHERE`", de: "Filtere mit `WHERE`" },
                        { en: "Show `name` and `price` of the consoles", de: "Zeig `name` und `price` der Konsolen" },
                    ],
                    hints: [
                        {
                            en: "The condition is `category = 'Console'`. Mind the quotes and the capital C.",
                            de: "Die Bedingung ist `category = 'Console'`. Denk an die Anführungszeichen und das große C.",
                        },
                        {
                            en: "`SELECT name, price FROM products WHERE category = 'Console';`",
                            de: "`SELECT name, price FROM products WHERE category = 'Console';`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products WHERE category = 'Console';",
                        requireKeywords: ["WHERE"],
                    },
                },
                {
                    id: "compare",
                    title: { en: "Pocket Money", de: "Taschengeld" },
                    goal: {
                        en: "Show the `name` and `price` of every product that costs less than 20.",
                        de: "Zeig `name` und `price` aller Produkte, die weniger als 20 kosten.",
                    },
                    lesson: {
                        en: "Numbers compare with `<`, `>`, `<=`, `>=`, `=` and `<>` (not equal). Numbers need no quotes: `SELECT * FROM orders WHERE quantity > 1;`",
                        de: "Zahlen vergleichst du mit `<`, `>`, `<=`, `>=`, `=` und `<>` (ungleich). Zahlen brauchen keine Anführungszeichen: `SELECT * FROM orders WHERE quantity > 1;`",
                    },
                    story: {
                        en: "A kid with a 20 note wants to know what they can afford. Under 20, not 20 itself.",
                        de: "Ein Kind mit einem Zwanziger will wissen, was es sich leisten kann. Unter 20, nicht genau 20.",
                    },
                    objectives: [
                        { en: "Compare `price` with 20", de: "Vergleiche `price` mit 20" },
                        {
                            en: "Show `name` and `price` of the cheaper products",
                            de: "Zeig `name` und `price` der günstigeren Produkte",
                        },
                    ],
                    hints: [
                        {
                            en: '"Less than" is `<`.',
                            de: '"Weniger als" ist `<`.',
                        },
                        {
                            en: "`SELECT name, price FROM products WHERE price < 20;`",
                            de: "`SELECT name, price FROM products WHERE price < 20;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products WHERE price < 20;",
                        requireKeywords: ["WHERE"],
                    },
                },
                {
                    id: "and-or",
                    title: { en: "Cheap Games Only", de: "Nur günstige Spiele" },
                    goal: {
                        en: "Show the `name` and `price` of every product in the category `Game` that costs less than 30.",
                        de: "Zeig `name` und `price` aller Produkte der Kategorie `Game`, die weniger als 30 kosten.",
                    },
                    lesson: {
                        en: "`AND` needs both conditions to be true, `OR` just one of them: `SELECT * FROM orders WHERE status = 'shipped' AND quantity > 1;`",
                        de: "Bei `AND` müssen beide Bedingungen wahr sein, bei `OR` reicht eine: `SELECT * FROM orders WHERE status = 'shipped' AND quantity > 1;`",
                    },
                    story: {
                        en: "For the bargain bin we need games under 30. Consoles and accessories stay on the shelf.",
                        de: "Für die Grabbelkiste brauchen wir Spiele unter 30. Konsolen und Zubehör bleiben im Regal.",
                    },
                    objectives: [
                        { en: "Combine two conditions with `AND`", de: "Verbinde zwei Bedingungen mit `AND`" },
                        {
                            en: "Show `name` and `price` of the cheap games",
                            de: "Zeig `name` und `price` der günstigen Spiele",
                        },
                    ],
                    hints: [
                        {
                            en: "One condition checks the category, the other the price.",
                            de: "Eine Bedingung prüft die Kategorie, die andere den Preis.",
                        },
                        {
                            en: "`SELECT name, price FROM products WHERE category = 'Game' AND price < 30;`",
                            de: "`SELECT name, price FROM products WHERE category = 'Game' AND price < 30;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products WHERE category = 'Game' AND price < 30;",
                        requireKeywords: ["AND"],
                    },
                },
                {
                    id: "in",
                    title: { en: "The Delivery Route", de: "Die Lieferroute" },
                    goal: {
                        en: "Show the `name` and `city` of every customer who lives in Berlin, Hamburg or Munich.",
                        de: "Zeig `name` und `city` aller Kunden, die in Berlin, Hamburg oder München wohnen (in der Tabelle steht `Munich`).",
                    },
                    lesson: {
                        en: "`IN` checks a value against a list, which is shorter than many `OR`s: `SELECT * FROM orders WHERE status IN ('pending', 'cancelled');`",
                        de: "`IN` prüft einen Wert gegen eine Liste, kürzer als viele `OR`: `SELECT * FROM orders WHERE status IN ('pending', 'cancelled');`",
                    },
                    story: {
                        en: "Our courier drives to Berlin, Hamburg and Munich this week. Who's on the route?",
                        de: "Unser Kurier fährt diese Woche nach Berlin, Hamburg und München. Wer liegt auf der Route?",
                    },
                    objectives: [
                        {
                            en: "Use `IN` with a list of three cities",
                            de: "Benutze `IN` mit einer Liste aus drei Städten",
                        },
                        { en: "Show `name` and `city` of those customers", de: "Zeig `name` und `city` dieser Kunden" },
                    ],
                    hints: [
                        {
                            en: "Write the city names exactly as they appear in the `city` column, in single quotes.",
                            de: "Die Städte sind auf Englisch gespeichert: `'Munich'`, nicht `'München'`.",
                        },
                        {
                            en: "`SELECT name, city FROM customers WHERE city IN ('Berlin', 'Hamburg', 'Munich');`",
                            de: "`SELECT name, city FROM customers WHERE city IN ('Berlin', 'Hamburg', 'Munich');`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution: "SELECT name, city FROM customers WHERE city IN ('Berlin', 'Hamburg', 'Munich');",
                        requireKeywords: ["IN"],
                    },
                },
                {
                    id: "like",
                    title: { en: "Super Series", de: "Die Super-Reihe" },
                    goal: {
                        en: "Show the `name` of every product whose name starts with `Super`.",
                        de: "Zeig den `name` aller Produkte, deren Name mit `Super` beginnt.",
                    },
                    lesson: {
                        en: "`LIKE` compares with a pattern: `%` stands for any text, even none. Unlike `=`, `LIKE` in SQLite ignores upper and lower case. `name LIKE '%a'` means \"ends with a\": `SELECT * FROM customers WHERE email LIKE '%@example.com';`",
                        de: "`LIKE` vergleicht mit einem Muster: `%` steht für beliebigen Text, auch für gar keinen. Anders als `=` achtet `LIKE` in SQLite nicht auf Groß- und Kleinschreibung. `name LIKE '%a'` heißt \"endet auf a\": `SELECT * FROM customers WHERE email LIKE '%@example.com';`",
                    },
                    story: {
                        en: 'A collector wants everything from the "Super" series. Find all of it.',
                        de: 'Ein Sammler will alles aus der "Super"-Reihe. Finde alles davon.',
                    },
                    objectives: [
                        { en: "Match names with `LIKE`", de: "Finde die Namen mit `LIKE`" },
                        {
                            en: 'Show the `name` of every "Super" product',
                            de: 'Zeig den `name` jedes "Super"-Produkts',
                        },
                    ],
                    hints: [
                        {
                            en: "\"Starts with Super\" is the pattern `'Super%'`.",
                            de: "\"Beginnt mit Super\" ist das Muster `'Super%'`.",
                        },
                        {
                            en: "`SELECT name FROM products WHERE name LIKE 'Super%';`",
                            de: "`SELECT name FROM products WHERE name LIKE 'Super%';`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name FROM products WHERE name LIKE 'Super%';",
                        requireKeywords: ["LIKE"],
                    },
                },
                {
                    id: "null",
                    title: { en: "No E-Mail, No Newsletter", de: "Ohne Mail kein Newsletter" },
                    goal: {
                        en: "Show the `name` of every customer who has no e-mail address (`email` is NULL).",
                        de: "Zeig den `name` aller Kunden, die keine E-Mail-Adresse haben (`email` ist NULL).",
                    },
                    lesson: {
                        en: 'NULL means "no value". It is not equal to anything, not even to NULL, so `= NULL` never matches. Ask with `IS NULL` or `IS NOT NULL`: `SELECT * FROM products WHERE released IS NULL;`',
                        de: 'NULL heißt "kein Wert". NULL ist mit nichts gleich, nicht einmal mit NULL, darum trifft `= NULL` nie zu. Frag mit `IS NULL` oder `IS NOT NULL`: `SELECT * FROM products WHERE released IS NULL;`',
                    },
                    story: {
                        en: "The newsletter goes out today, but we have no e-mail address for some customers. Who do we have to call instead?",
                        de: "Heute geht der Newsletter raus, aber von einigen Kunden haben wir keine E-Mail-Adresse. Wen müssen wir stattdessen anrufen?",
                    },
                    objectives: [
                        { en: "Check for missing values with `IS NULL`", de: "Prüfe mit `IS NULL` auf fehlende Werte" },
                        { en: "Show the `name` of those customers", de: "Zeig den `name` dieser Kunden" },
                    ],
                    hints: [
                        {
                            en: "Try `WHERE email = NULL` once and see what happens. Then use `IS NULL`.",
                            de: "Probier einmal `WHERE email = NULL` und schau, was passiert. Dann nimm `IS NULL`.",
                        },
                        {
                            en: "`SELECT name FROM customers WHERE email IS NULL;`",
                            de: "`SELECT name FROM customers WHERE email IS NULL;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution: "SELECT name FROM customers WHERE email IS NULL;",
                        requireKeywords: ["IS NULL"],
                    },
                },
            ],
        },
        {
            id: "sort",
            title: { en: "Sorting and Limiting", de: "Sortieren und Begrenzen" },
            summary: {
                en: "Put rows in order with ORDER BY and keep just the first few with LIMIT.",
                de: "Bring Zeilen mit ORDER BY in Reihenfolge und behalte mit LIMIT nur die ersten paar.",
            },
            levels: [
                {
                    id: "order-by",
                    title: { en: "Cheapest First", de: "Das Günstigste zuerst" },
                    goal: {
                        en: "Show the `name` and `price` of every product, sorted from the cheapest to the most expensive.",
                        de: "Zeig `name` und `price` aller Produkte, sortiert vom günstigsten zum teuersten.",
                    },
                    lesson: {
                        en: "Without `ORDER BY`, rows come back in no guaranteed order. `ORDER BY column` sorts ascending, smallest first: `SELECT * FROM customers ORDER BY joined;`",
                        de: "Ohne `ORDER BY` kommen Zeilen in keiner festen Reihenfolge zurück. `ORDER BY spalte` sortiert aufsteigend, das Kleinste zuerst: `SELECT * FROM customers ORDER BY joined;`",
                    },
                    story: {
                        en: "The price list on the door should start with the cheapest items.",
                        de: "Die Preisliste an der Tür soll mit den günstigsten Sachen anfangen.",
                    },
                    objectives: [
                        { en: "Sort with `ORDER BY`", de: "Sortiere mit `ORDER BY`" },
                        { en: "Cheapest product first", de: "Günstigstes Produkt zuerst" },
                    ],
                    hints: [
                        {
                            en: "`ORDER BY` comes at the end of the statement, after `FROM` (and after `WHERE`, if there is one).",
                            de: "`ORDER BY` steht am Ende der Anweisung, nach `FROM` (und nach `WHERE`, falls es eins gibt).",
                        },
                        {
                            en: "`SELECT name, price FROM products ORDER BY price;`",
                            de: "`SELECT name, price FROM products ORDER BY price;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products ORDER BY price;",
                        ordered: true,
                        requireKeywords: ["ORDER BY"],
                    },
                },
                {
                    id: "multi-sort",
                    title: { en: "Tidy Shelves", de: "Ordentliche Regale" },
                    goal: {
                        en: "Show `name`, `category` and `price` of every product, sorted by `category` (A to Z), and within each category by `price` from most to least expensive.",
                        de: "Zeig `name`, `category` und `price` aller Produkte, sortiert nach `category` (A bis Z) und innerhalb jeder Kategorie nach `price` vom teuersten zum günstigsten.",
                    },
                    lesson: {
                        en: "`DESC` sorts descending, biggest first. Several sort columns are separated by commas; the second only decides between rows that tie on the first: `SELECT * FROM customers ORDER BY city, joined DESC;`",
                        de: "`DESC` sortiert absteigend, das Größte zuerst. Mehrere Sortierspalten trennst du mit Kommas; die zweite entscheidet nur, wenn die erste gleich ist: `SELECT * FROM customers ORDER BY city, joined DESC;`",
                    },
                    story: {
                        en: "Shelves go by department, and the priciest item of each sits at eye level.",
                        de: "Die Regale gehen nach Abteilung, und das teuerste Stück jeder Abteilung liegt auf Augenhöhe.",
                    },
                    objectives: [
                        { en: "Sort by two columns", de: "Sortiere nach zwei Spalten" },
                        {
                            en: "Price descending within each category",
                            de: "Preis absteigend innerhalb jeder Kategorie",
                        },
                    ],
                    hints: [
                        {
                            en: "`DESC` applies only to the column right before it.",
                            de: "`DESC` gilt nur für die Spalte direkt davor.",
                        },
                        {
                            en: "`SELECT name, category, price FROM products ORDER BY category, price DESC;`",
                            de: "`SELECT name, category, price FROM products ORDER BY category, price DESC;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, category, price FROM products ORDER BY category, price DESC;",
                        ordered: true,
                        requireKeywords: ["ORDER BY", "DESC"],
                    },
                },
                {
                    id: "limit",
                    title: { en: "The Shop Window", de: "Das Schaufenster" },
                    goal: {
                        en: "Show the `name` and `price` of the three most expensive products, most expensive first.",
                        de: "Zeig `name` und `price` der drei teuersten Produkte, das teuerste zuerst.",
                    },
                    lesson: {
                        en: '`LIMIT n` keeps only the first n rows. It comes last, after `ORDER BY`, so you decide first what "first" means: `SELECT * FROM customers ORDER BY joined LIMIT 2;`',
                        de: '`LIMIT n` behält nur die ersten n Zeilen. Es steht ganz am Ende, nach `ORDER BY`, damit du vorher festlegst, was "die ersten" sind: `SELECT * FROM customers ORDER BY joined LIMIT 2;`',
                    },
                    story: {
                        en: "The shop window has room for three items. Show off the most expensive ones.",
                        de: "Ins Schaufenster passen drei Sachen. Zeig die teuersten.",
                    },
                    objectives: [
                        { en: "Sort by price, most expensive first", de: "Sortiere nach Preis, das teuerste zuerst" },
                        { en: "Keep three rows with `LIMIT`", de: "Behalte mit `LIMIT` drei Zeilen" },
                    ],
                    hints: [
                        {
                            en: "Sort descending first, then cut the list.",
                            de: "Erst absteigend sortieren, dann die Liste abschneiden.",
                        },
                        {
                            en: "`SELECT name, price FROM products ORDER BY price DESC LIMIT 3;`",
                            de: "`SELECT name, price FROM products ORDER BY price DESC LIMIT 3;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "query",
                        solution: "SELECT name, price FROM products ORDER BY price DESC LIMIT 3;",
                        ordered: true,
                        requireKeywords: ["ORDER BY", "LIMIT"],
                    },
                },
                {
                    id: "offset",
                    title: { en: "Page Two", de: "Seite zwei" },
                    goal: {
                        en: "The customer list shows 5 names per page, sorted by `name` from A to Z. Show the `name`s on page 2.",
                        de: "Die Kundenliste zeigt 5 Namen pro Seite, sortiert nach `name` von A bis Z. Zeig die `name`s auf Seite 2.",
                    },
                    lesson: {
                        en: "`OFFSET n` skips the first n rows, which is how pages work: page 3 with 10 per page is `LIMIT 10 OFFSET 20`.",
                        de: "`OFFSET n` überspringt die ersten n Zeilen, so funktionieren Seiten: Seite 3 mit 10 pro Seite ist `LIMIT 10 OFFSET 20`.",
                    },
                    story: {
                        en: "The new customer app shows five names per page. Page two looks broken, can you check what belongs there?",
                        de: "Die neue Kunden-App zeigt fünf Namen pro Seite. Seite zwei sieht kaputt aus, kannst du prüfen, was dorthin gehört?",
                    },
                    objectives: [
                        { en: "Sort customers by `name`", de: "Sortiere die Kunden nach `name`" },
                        {
                            en: "Skip page 1 and show the 5 names of page 2",
                            de: "Überspring Seite 1 und zeig die 5 Namen von Seite 2",
                        },
                    ],
                    hints: [
                        {
                            en: "Page 2 starts after the first 5 rows.",
                            de: "Seite 2 beginnt nach den ersten 5 Zeilen.",
                        },
                        {
                            en: "`SELECT name FROM customers ORDER BY name LIMIT 5 OFFSET 5;`",
                            de: "`SELECT name FROM customers ORDER BY name LIMIT 5 OFFSET 5;`",
                        },
                    ],
                    focusTable: "customers",
                    task: {
                        kind: "query",
                        solution: "SELECT name FROM customers ORDER BY name LIMIT 5 OFFSET 5;",
                        ordered: true,
                        requireKeywords: ["ORDER BY", "LIMIT"],
                    },
                },
            ],
        },
        {
            id: "modify",
            title: { en: "Changing Data", de: "Daten ändern" },
            summary: {
                en: "Add, change and remove rows, then build a table of your own.",
                de: "Füge Zeilen hinzu, ändere und lösche sie, und bau dann eine eigene Tabelle.",
            },
            levels: [
                {
                    id: "insert",
                    title: { en: "New Arrival", de: "Neu eingetroffen" },
                    goal: {
                        en: "Add the product `Pixel Racer` to `products`: category `Game`, price `24.99`, stock `10`, released `2026`.",
                        de: "Füge das Produkt `Pixel Racer` zu `products` hinzu: Kategorie `Game`, Preis `24.99`, Bestand `10`, erschienen `2026`.",
                    },
                    lesson: {
                        en: "`INSERT INTO table (columns) VALUES (values);` adds a row. Leave out `id`: SQLite numbers new rows by itself. Example: `INSERT INTO customers (name, city, joined) VALUES ('Mo', 'Bonn', '2026-03-02');`",
                        de: "`INSERT INTO tabelle (spalten) VALUES (werte);` fügt eine Zeile hinzu. Lass `id` weg: SQLite nummeriert neue Zeilen selbst. Beispiel: `INSERT INTO customers (name, city, joined) VALUES ('Mo', 'Bonn', '2026-03-02');`",
                    },
                    story: {
                        en: "A box of Pixel Racer just arrived. Put it into the system so we can sell it.",
                        de: "Gerade ist ein Karton Pixel Racer angekommen. Trag ihn ins System ein, damit wir ihn verkaufen können.",
                    },
                    objectives: [
                        { en: "Insert one row into `products`", de: "Füge eine Zeile in `products` ein" },
                        { en: "Use exactly the given values", de: "Nimm genau die angegebenen Werte" },
                    ],
                    hints: [
                        {
                            en: "List the five columns `name, category, price, stock, released`, then the five values in the same order.",
                            de: "Zähl die fünf Spalten `name, category, price, stock, released` auf, dann die fünf Werte in derselben Reihenfolge.",
                        },
                        {
                            en: "`INSERT INTO products (name, category, price, stock, released) VALUES ('Pixel Racer', 'Game', 24.99, 10, 2026);`",
                            de: "`INSERT INTO products (name, category, price, stock, released) VALUES ('Pixel Racer', 'Game', 24.99, 10, 2026);`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "state",
                        solution:
                            "INSERT INTO products (name, category, price, stock, released) VALUES ('Pixel Racer', 'Game', 24.99, 10, 2026);",
                        checkQuery: "SELECT name, category, price, stock, released FROM products ORDER BY name, price;",
                        ordered: true,
                    },
                },
                {
                    id: "update",
                    title: { en: "Restock Day", de: "Nachschub" },
                    goal: {
                        en: "Every product that is sold out (`stock` is 0) gets 5 new units. Set their `stock` to 5 and leave all other products alone.",
                        de: "Jedes ausverkaufte Produkt (`stock` ist 0) bekommt 5 neue Stück. Setz deren `stock` auf 5 und lass alle anderen Produkte, wie sie sind.",
                    },
                    lesson: {
                        en: "`UPDATE table SET column = value WHERE condition;` changes existing rows. Without `WHERE` it changes every row, so always think about the `WHERE` first: `UPDATE orders SET status = 'shipped' WHERE status = 'pending';`",
                        de: "`UPDATE tabelle SET spalte = wert WHERE bedingung;` ändert vorhandene Zeilen. Ohne `WHERE` ändert es jede Zeile, also überleg dir immer zuerst das `WHERE`: `UPDATE orders SET status = 'shipped' WHERE status = 'pending';`",
                    },
                    story: {
                        en: "The supplier sent five of everything we ran out of. Update the stock.",
                        de: "Der Lieferant hat von allem, was ausverkauft war, fünf Stück geschickt. Aktualisier den Bestand.",
                    },
                    objectives: [
                        { en: "Change rows with `UPDATE`", de: "Ändere Zeilen mit `UPDATE`" },
                        {
                            en: "Only sold-out products get stock 5",
                            de: "Nur ausverkaufte Produkte bekommen Bestand 5",
                        },
                    ],
                    hints: [
                        {
                            en: "Look for the sold-out products with a `SELECT` first, then turn it into an `UPDATE` with the same `WHERE`.",
                            de: "Such die ausverkauften Produkte erst mit einem `SELECT`, dann mach daraus ein `UPDATE` mit demselben `WHERE`.",
                        },
                        {
                            en: "`UPDATE products SET stock = 5 WHERE stock = 0;`",
                            de: "`UPDATE products SET stock = 5 WHERE stock = 0;`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "state",
                        solution: "UPDATE products SET stock = 5 WHERE stock = 0;",
                        checkQuery: "SELECT id, name, stock FROM products ORDER BY id;",
                        ordered: true,
                    },
                },
                {
                    id: "delete",
                    title: { en: "Clean Up", de: "Aufräumen" },
                    goal: {
                        en: "Delete every order whose `status` is `cancelled`. All other orders stay.",
                        de: "Lösche alle Bestellungen mit dem `status` `cancelled`. Alle anderen Bestellungen bleiben.",
                    },
                    lesson: {
                        en: "`DELETE FROM table WHERE condition;` removes rows. Like `UPDATE`, without `WHERE` it hits every row. Check with a `SELECT` using the same `WHERE` first: `DELETE FROM customers WHERE city = 'Bonn';`",
                        de: "`DELETE FROM tabelle WHERE bedingung;` entfernt Zeilen. Wie bei `UPDATE` trifft es ohne `WHERE` jede Zeile. Prüf vorher mit einem `SELECT` mit demselben `WHERE`: `DELETE FROM customers WHERE city = 'Bonn';`",
                    },
                    story: {
                        en: "The order list is cluttered with cancelled orders. Get rid of them.",
                        de: "Die Bestellliste ist voller stornierter Bestellungen. Weg damit.",
                    },
                    objectives: [
                        { en: "Remove rows with `DELETE`", de: "Entferne Zeilen mit `DELETE`" },
                        { en: "Only cancelled orders disappear", de: "Nur stornierte Bestellungen verschwinden" },
                    ],
                    hints: [
                        {
                            en: "`SELECT * FROM orders WHERE status = 'cancelled';` shows exactly what will be deleted.",
                            de: "`SELECT * FROM orders WHERE status = 'cancelled';` zeigt genau, was gelöscht wird.",
                        },
                        {
                            en: "`DELETE FROM orders WHERE status = 'cancelled';`",
                            de: "`DELETE FROM orders WHERE status = 'cancelled';`",
                        },
                    ],
                    focusTable: "orders",
                    task: {
                        kind: "state",
                        solution: "DELETE FROM orders WHERE status = 'cancelled';",
                        checkQuery: "SELECT id, status FROM orders ORDER BY id;",
                        ordered: true,
                    },
                },
                {
                    id: "create-table",
                    title: { en: "Customer Reviews", de: "Kundenbewertungen" },
                    goal: {
                        en: "Create a table `reviews` with the columns `product_id`, `rating` and `comment`. Then add two reviews: product 4 with rating 5 and the comment `Great fun!`, and product 1 with rating 4 and the comment `A classic.`",
                        de: "Leg eine Tabelle `reviews` mit den Spalten `product_id`, `rating` und `comment` an. Füge dann zwei Bewertungen ein: Produkt 4 mit Bewertung 5 und dem Kommentar `Great fun!`, und Produkt 1 mit Bewertung 4 und dem Kommentar `A classic.`",
                    },
                    lesson: {
                        en: "`CREATE TABLE name (column TYPE, ...);` makes a new table. Common types are `INTEGER`, `REAL` and `TEXT`. One `INSERT` can add several rows: `VALUES (...), (...);`",
                        de: "`CREATE TABLE name (spalte TYP, ...);` legt eine neue Tabelle an. Übliche Typen sind `INTEGER`, `REAL` und `TEXT`. Ein `INSERT` kann mehrere Zeilen einfügen: `VALUES (...), (...);`",
                    },
                    story: {
                        en: "Customers keep telling us what they think. Let's finally write it down.",
                        de: "Kunden sagen uns ständig, was sie denken. Schreiben wir es endlich auf.",
                    },
                    objectives: [
                        { en: "Create the table `reviews`", de: "Leg die Tabelle `reviews` an" },
                        { en: "Insert both reviews", de: "Füge beide Bewertungen ein" },
                    ],
                    hints: [
                        {
                            en: "Two statements: first `CREATE TABLE reviews (product_id INTEGER, rating INTEGER, comment TEXT);`, then the `INSERT`.",
                            de: "Zwei Anweisungen: erst `CREATE TABLE reviews (product_id INTEGER, rating INTEGER, comment TEXT);`, dann das `INSERT`.",
                        },
                        {
                            en: "`INSERT INTO reviews (product_id, rating, comment) VALUES (4, 5, 'Great fun!'), (1, 4, 'A classic.');`",
                            de: "`INSERT INTO reviews (product_id, rating, comment) VALUES (4, 5, 'Great fun!'), (1, 4, 'A classic.');`",
                        },
                    ],
                    focusTable: "products",
                    task: {
                        kind: "state",
                        solution:
                            "CREATE TABLE reviews (product_id INTEGER, rating INTEGER, comment TEXT); INSERT INTO reviews (product_id, rating, comment) VALUES (4, 5, 'Great fun!'), (1, 4, 'A classic.');",
                        checkQuery:
                            "SELECT product_id, rating, comment FROM reviews ORDER BY product_id, rating, comment;",
                        ordered: true,
                    },
                },
            ],
        },
    ],
};
