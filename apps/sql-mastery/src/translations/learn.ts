/**
 * UI strings and texts of the Basics area (/learn/), in every language. en.ts and de.ts spread
 * them in, so `TranslationKey` covers them like any other key. Text in `backticks` is shown as code.
 */

const en = {
    "learn.nav": "Basics",
    "learn.tab": "basics",
    "learn.index.title": "Databases from scratch",
    "learn.index.lede":
        "Before you write SQL: what a table is, how keys link tables, what 1:n means, how to read an ER diagram and what a join really does. Six short chapters, each with something to click and try.",
    "learn.index.optional": "Optional, no points. Ticks are saved on this device only.",
    "learn.index.start": "Start with chapter 1",
    "learn.index.continue": "Continue with chapter {number}",
    "learn.index.again": "Read again from the start",
    "learn.index.course": "Straight to the course",
    "learn.toc.label": "Chapters",
    "learn.toc.read": "{read} of {total} read",
    "learn.toc.number": "#",
    "learn.toc.chapter": "Chapter",
    "learn.toc.state": "Read",
    "learn.state.read": "read",
    "learn.state.unread": "not read yet",
    "learn.chapterOf": "Chapter {number} of {total}",
    "learn.pager.label": "Chapters",
    "learn.pager.previous": "Previous",
    "learn.pager.next": "Next",
    "learn.pager.all": "All chapters",
    "learn.pager.menu": "Chapter list",
    "learn.markRead": "Mark as read",
    "learn.isRead": "Read",
    "learn.markHint": "The tick is saved on this device only.",
    "learn.try": "Try it",
    "learn.running": "Starting SQLite …",
    "learn.failed": "SQLite could not start in this browser.",
    "learn.realOutput": "real SQLite output",
    "learn.rows": "{count} rows",
    "learn.row": "1 row",
    "learn.null": "NULL",
    "learn.error": "Error",
    "learn.ok": "Done",

    "learn.chapter.tables.title": "Tables, rows, columns",
    "learn.chapter.tables.summary": "What a database is, and how a table is built: rows, columns and data types.",
    "learn.chapter.keys.title": "Keys",
    "learn.chapter.keys.summary": "Primary keys tell rows apart, foreign keys point from one table to another.",
    "learn.chapter.relationships.title": "Relationships and cardinality",
    "learn.chapter.relationships.summary":
        "1:1, 1:n and n:m, optional or mandatory, and the crow's foot that draws it.",
    "learn.chapter.er-diagrams.title": "ER diagrams",
    "learn.chapter.er-diagrams.summary": "The whole Byte Shop in one picture: tables, keys and the lines between them.",
    "learn.chapter.joins.title": "Joins",
    "learn.chapter.joins.summary": "INNER, LEFT, RIGHT, FULL OUTER and CROSS JOIN, run live in SQLite.",
    "learn.chapter.next-steps.title": "And now: try it",
    "learn.chapter.next-steps.summary": "Where to practise what you just read.",

    // ── 1 Tables ──
    "learn.tables.lede":
        "A database keeps data in tables. Each table holds one kind of thing, a bit like one sheet of a spreadsheet, only stricter.",
    "learn.tables.db.title": "A database is a set of tables",
    "learn.tables.db.body":
        "The Byte Shop, the little game shop of the course, has a database with three tables: `products` for what is on the shelf, `customers` for the people who buy, and `orders` for who bought what.",
    "learn.tables.grid.title": "Rows and columns",
    "learn.tables.grid.body":
        "A row is one thing: one product, one customer, one order. A column is one property that every row has: a name, a price, a date.",
    "learn.tables.grid.try":
        "Move the pointer over the table, or click into it and use the arrow keys. The row and the column of the cell light up.",
    "learn.tables.switch": "Tables in byte-shop.db",
    "learn.tables.count": "3 tables",
    "learn.tables.columns": "{count} columns",
    "learn.tables.typesTab": "types",
    "learn.tables.thing.products": "product",
    "learn.tables.thing.customers": "customer",
    "learn.tables.thing.orders": "order",
    "learn.tables.caption": "{shown} of {total} rows",
    "learn.tables.readout.row": "Row",
    "learn.tables.readout.column": "Column",
    "learn.tables.readout.type": "Type",
    "learn.tables.readout.value": "Value",
    "learn.tables.readout.rowValue": "the {thing} with id {id}",
    "learn.tables.readout.columnValue": "{column}, in every row",
    "learn.tables.readout.idle": "Point at a cell to see what it is.",
    "learn.tables.readout.null": "NULL: no value here",
    "learn.tables.alt":
        "The first rows of the table {table}. Each row is one {thing}, each column one property, with its type under the name.",
    "learn.tables.types.title": "Data types",
    "learn.tables.types.body":
        "Every column says what kind of value it holds. SQLite knows only a few basic types; the Byte Shop uses three of them, plus NULL for a missing value.",
    "learn.tables.type.INTEGER": "Whole numbers: ids, stock, years.",
    "learn.tables.type.REAL": "Decimal numbers: prices.",
    "learn.tables.type.TEXT": "Text: names, cities, and dates like 2026-01-04.",
    "learn.tables.type.NULL":
        "No value at all. Not the number 0 and not empty text, but unknown or missing: Ben has no e-mail address on file.",
    "learn.tables.types.why":
        'Why it matters: a price is a number, so the database can sort and add prices correctly. Stored as text, "9.99" would come after "149.0".',

    // ── 2 Keys ──
    "learn.keys.lede":
        "How does the database know which row is which, and how does an order know who placed it? With keys.",
    "learn.keys.pk.title": "The primary key",
    "learn.keys.pk.body":
        "Every table should have a column that tells its rows apart: the primary key. In the Byte Shop it is always `id`. No two rows may share a value, and it is never empty.",
    "learn.keys.why.title": "Why a number and not the name?",
    "learn.keys.why.1": "Names repeat: there can be two Anna Beckers.",
    "learn.keys.why.2": "Names change: people marry, products get renamed.",
    "learn.keys.why.3": "Values go missing: Ben has no e-mail address, so the e-mail cannot be the key.",
    "learn.keys.why.4": "A short number is quick to compare and easy to store in other tables.",
    "learn.keys.experiment.title": "Try it in SQLite",
    "learn.keys.experiment.body":
        "Two inserts into the four customers below. They run in real SQLite, on a fresh copy every time.",
    "learn.keys.experiment.duplicate": "Add Chiara again with id 3",
    "learn.keys.experiment.automatic": "Add a second Anna without an id",
    "learn.keys.experiment.duplicateResult": "SQLite refuses: id 3 is taken. The primary key keeps every row unique.",
    "learn.keys.experiment.automaticResult":
        "SQLite gives the new row the highest id so far plus one: 5. Now there are two Anna Beckers, and the id still tells them apart.",
    "learn.keys.experiment.idle": "Pick one of the two inserts.",
    "learn.keys.fk.title": "The foreign key",
    "learn.keys.fk.body":
        "An order has to say who placed it. It does not copy the customer's name and city; it stores the customer's id in its column `customer_id`. A column that holds another table's primary key is a foreign key.",
    "learn.keys.fk.try": "Click an order. The line shows which customer its `customer_id` points at.",
    "learn.keys.fk.pick": "Order {order}",
    "learn.keys.fk.found": "Order {order} has customer_id {customer}, so it belongs to {name}.",
    "learn.keys.fk.missing":
        "Order {order} has customer_id {customer}, but customer {customer} is not in this small excerpt. Keep that in mind for the joins.",
    "learn.keys.fk.excerpt": "Excerpt: customers 1 to 4 and five orders from January",
    "learn.keys.fk.alt":
        "Orders on one side, customers on the other. Orders 1 and 7 point to Anna Becker, order 3 to Ben Okafor, order 2 to Chiara Rossi. Order 6 points to customer 9, who is not in the excerpt.",
    "learn.keys.fk.why":
        "Why not write the name into every order? Then a new address would have to be changed in many places, and sooner or later one copy is out of date. With a key, each fact lives in one place.",
    "learn.keys.fk.schema": "In the Byte Shop's schema the link is written down like this:",

    // ── 3 Relationships ──
    "learn.rel.lede":
        "Tables are linked, but how many rows belong to how many? That number is the cardinality, and it shapes how a database is built.",
    "learn.rel.kinds.title": "Three kinds",
    "learn.rel.kinds.label": "Cardinality",
    "learn.rel.kind.1:1": "one to one",
    "learn.rel.kind.1:n": "one to many",
    "learn.rel.kind.n:m": "many to many",
    "learn.rel.about.1:1":
        "Each customer has at most one customer card, and each card belongs to exactly one customer. The cards are made up for this example; the Byte Shop has none yet. 1:1 is rare: often the two tables could just as well be one.",
    "learn.rel.about.1:n":
        "One customer can have many orders, but each order belongs to exactly one customer. This is the most common kind. The foreign key always sits on the many side: `orders.customer_id`.",
    "learn.rel.about.n:m":
        "A customer buys many products, and a product is bought by many customers. A column holds only one value, so n:m needs a table in between: here `orders`, where each row links one customer to one product. Bigger shops split this into orders and order items.",
    "learn.rel.sentence.1:1": "A customer has no card or one card; each card belongs to exactly one customer.",
    "learn.rel.sentence.1:n": "A customer has no, one or many orders; each order belongs to exactly one customer.",
    "learn.rel.sentence.n:m":
        "A customer can buy many products, or none; a product can be bought by many customers, or by none. Each row of orders links exactly one customer to exactly one product.",
    "learn.rel.alt.1:1": "Anna Becker has card 1001, Chiara Rossi has card 1002, Ben Okafor has none.",
    "learn.rel.alt.1:n":
        "Anna Becker has orders 1 and 7, Ben Okafor has order 3, Chiara Rossi has order 2, Deniz Kaya has none.",
    "learn.rel.alt.n:m":
        "Anna Becker bought Dungeon Dash (order 1) and Pixel Puzzle (order 7). Chiara Rossi bought Retro Box (order 2) and Wireless Pad (order 14). Emil Novak bought a Wireless Pad too (order 5).",
    "learn.rel.model": "In the diagram",
    "learn.rel.data": "In the data",
    "learn.rel.table.cards": "cards",
    "learn.notation.label": "Notation",
    "learn.notation.crow": "Crow's foot",
    "learn.notation.short": "1 / n",
    "learn.rel.optional.title": "Optional or mandatory",
    "learn.rel.optional.body":
        "A relationship has a maximum (one or many) and a minimum (zero or one). Can a customer exist without orders? Yes, Deniz has none yet: the minimum is zero, orders are optional. Can an order exist without a customer? No, `customer_id` must be filled in: the minimum is one, the customer is mandatory.",
    "learn.rel.crow.title": "Crow's foot, piece by piece",
    "learn.rel.crow.body":
        "Crow's foot notation draws both halves at the end of the line. Right at the table sits the maximum: a bar for one, a fork (the crow's foot) for many. Further out sits the minimum: a bar for one, a circle for zero. Build an end yourself:",
    "learn.rel.builder.tab": "line-end",
    "learn.rel.builder.min": "At least",
    "learn.rel.builder.max": "At most",
    "learn.rel.builder.zero": "0, optional",
    "learn.rel.builder.oneMin": "1, mandatory",
    "learn.rel.builder.one": "one",
    "learn.rel.builder.many": "many",
    "learn.rel.builder.partMin": "minimum",
    "learn.rel.builder.partMax": "maximum",
    "learn.rel.builder.table": "table",
    "learn.rel.end.1-one": "exactly one",
    "learn.rel.end.0-one": "zero or one",
    "learn.rel.end.1-many": "one or many",
    "learn.rel.end.0-many": "zero, one or many",
    "learn.rel.example.1-one": "Each order has exactly one customer.",
    "learn.rel.example.0-one": "A customer has at most one card.",
    "learn.rel.example.1-many": "Made-up rule: only people who ordered count as customers.",
    "learn.rel.example.0-many": "A customer has any number of orders, also none.",
    "learn.rel.endsTable": "The four ends",
    "learn.rel.col.symbol": "Symbol",
    "learn.rel.col.range": "Min..max",
    "learn.rel.col.meaning": "Meaning",
    "learn.rel.col.example": "Example",
    "learn.rel.shortNote":
        "The short form 1 / n only says the maximum. It cannot show whether zero is allowed; for that you need the circle and the bar.",
    "learn.quiz.title": "Quick check",
    "learn.quiz.body": "Which cardinality fits each pair? You get an answer right away.",
    "learn.quiz.pair.customers-orders": "customers and orders",
    "learn.quiz.pair.customers-products": "customers and products",
    "learn.quiz.pair.customers-cards": "customers and customer cards",
    "learn.quiz.pair.products-orders": "products and orders",
    "learn.quiz.hint.customers-orders":
        "How many customers does one order have? And how many orders can one customer have?",
    "learn.quiz.hint.customers-products": "Can one product be bought by several customers?",
    "learn.quiz.hint.customers-cards": "Can one customer have two cards?",
    "learn.quiz.hint.products-orders": "Look at `orders.product_id`: how many products does one order hold?",
    "learn.quiz.why.customers-orders": "One customer, many orders; each order has exactly one customer.",
    "learn.quiz.why.customers-products": "Many on both sides, linked through the orders table.",
    "learn.quiz.why.customers-cards": "At most one card per customer, one owner per card.",
    "learn.quiz.why.products-orders": "A product is in many orders; each order holds exactly one product.",
    "learn.quiz.group": "Cardinality of {pair}",
    "learn.quiz.right": "Right.",
    "learn.quiz.wrong": "Not quite.",
    "learn.quiz.score": "{correct} of {total} right",
    "learn.quiz.done": "All four right. You can read relationships now.",
    "learn.quiz.reset": "Start again",
    "learn.quiz.col.pair": "Pair",
    "learn.quiz.col.answer": "Your answer",

    // ── 4 ER diagrams ──
    "learn.er.lede":
        "An entity relationship diagram, ER diagram for short, is the map of a database: every table a box, every link a line.",
    "learn.er.read.title": "How to read it",
    "learn.er.read.1": "Each box is a table (an entity). Its name is at the top.",
    "learn.er.read.2": "Below it come the columns (attributes) with their types.",
    "learn.er.read.3": "PK marks the primary key, FK a foreign key.",
    "learn.er.read.4":
        "A line joins a foreign key to the primary key it points at. The ends of the line show the cardinality.",
    "learn.er.diagram.title": "The Byte Shop",
    "learn.er.diagram.try": "Click a line or its label to read it as a sentence.",
    "learn.er.pk": "primary key",
    "learn.er.fk": "foreign key",
    "learn.er.rel.customer-orders": "customers and orders",
    "learn.er.rel.product-orders": "products and orders",
    "learn.er.sentence.customer-orders":
        "A customer has no, one or many orders; each order belongs to exactly one customer.",
    "learn.er.sentence.product-orders": "A product is in no, one or many orders; each order holds exactly one product.",
    "learn.er.via": "Through",
    "learn.er.pick": "Pick a relationship to read it.",
    "learn.er.alt":
        "ER diagram of byte-shop.db with the tables customers, orders and products. orders.customer_id points to customers.id and orders.product_id points to products.id. Both links are one to many: one customer or product, any number of orders.",
    "learn.er.hidden.title": "The hidden n:m",
    "learn.er.hidden.body":
        "Customers and products have no line of their own. They are linked through orders: one customer, many orders, each with one product. That is the n:m from the last chapter, drawn the way a database stores it.",

    // ── 5 Joins ──
    "learn.joins.lede":
        "A join puts rows of two tables side by side wherever the ON condition matches. The join type decides what happens to the rows that find no partner.",
    "learn.joins.data.title": "The data",
    "learn.joins.data.body":
        "A small slice of the Byte Shop: four customers and five orders. Anna has two orders. Deniz has none. Order 6 belongs to customer 9, who is not in the slice.",
    "learn.joins.lab.title": "The join lab",
    "learn.joins.lab.try":
        "Switch the join type. Lines show the pairs that match, and the result below is what SQLite returns for the query.",
    "learn.joins.type": "Join type",
    "learn.joins.about.inner": "Only pairs that match. Rows without a partner drop out.",
    "learn.joins.about.left":
        "Every row of the left table, customers, with its partner if there is one, otherwise with NULL.",
    "learn.joins.about.right":
        "Every row of the right table, orders, with its partner if there is one, otherwise with NULL.",
    "learn.joins.about.full": "Every row of both tables. A missing partner on either side becomes NULL.",
    "learn.joins.about.cross":
        "Every customer with every order, no ON at all: 4 × 5 = 20 rows. Rarely what you want, but good to know.",
    "learn.joins.result.inner":
        "4 rows. Anna is in two of them, one per order. Deniz and order 6 have no partner and are left out.",
    "learn.joins.result.left":
        "5 rows. All four customers stay. Deniz has no order, so his order columns are NULL. Order 6 is left out.",
    "learn.joins.result.right":
        "5 rows. All five orders stay. Order 6 finds no customer, so its customer columns are NULL. Deniz is left out.",
    "learn.joins.result.full":
        "6 rows: the four matches, plus Deniz with NULL on the order side and order 6 with NULL on the customer side.",
    "learn.joins.result.cross":
        "20 rows: each of the 4 customers with each of the 5 orders, whether they belong together or not.",
    "learn.joins.fate.matched": "matches",
    "learn.joins.fate.kept": "stays, with NULL",
    "learn.joins.fate.dropped": "left out",
    "learn.joins.fate.every": "paired with every row",
    "learn.joins.step.previous": "Previous row",
    "learn.joins.step.next": "Next row",
    "learn.joins.step.position": "Row {number} of {total}",
    "learn.joins.step.idle": "Step through the result to see where each row comes from.",
    "learn.joins.step.both": "Row {number}: {customer} and order {order}, because o.customer_id = c.id.",
    "learn.joins.step.cross":
        "Row {number}: {customer} and order {order}. CROSS JOIN does not check whether they belong together.",
    "learn.joins.step.leftOnly": "Row {number}: {customer} has no order, so the order columns are NULL.",
    "learn.joins.step.rightOnly": "Row {number}: order {order} has no customer here, so the customer columns are NULL.",
    "learn.joins.replay": "Play again",
    "learn.joins.failed": "SQLite could not start here. The picture above still shows which rows this join keeps.",
    "learn.joins.version":
        "RIGHT JOIN and FULL OUTER JOIN came to SQLite in version 3.39 (2022). This page runs a newer one, so all five work. Older SQLite only knows INNER, LEFT and CROSS: there you swap the two tables and write LEFT JOIN instead of RIGHT JOIN.",
    "learn.joins.venn.title": "Why the circles are only a sketch",
    "learn.joins.venn.body":
        "Join types are often drawn as two overlapping circles, like the small icons above. They help to remember which side stays. But they are not quite right:",
    "learn.joins.venn.1": "A circle is a set of things. A join result is a list of pairs of rows.",
    "learn.joins.venn.2":
        "In a set, Anna would sit in the overlap once. In the result she is there twice, once per order: with 1:n, rows repeat.",
    "learn.joins.venn.3": "CROSS JOIN cannot be drawn with circles at all.",
    "learn.joins.venn.end": "So: the circles to remember which side stays, the tables to see what really comes out.",
    "learn.joins.self.title": "A table joined with itself",
    "learn.joins.self.body":
        "A self join uses the same table twice, under two names. Here: which customers live in the same city? `a.id < b.id` keeps each pair once and stops Anna from pairing with herself.",
    "learn.joins.self.run": "Run on the whole Byte Shop",

    // ── 6 Next steps ──
    "learn.next.lede": "You know the words now. The rest comes from writing queries.",
    "learn.next.course.title": "The course",
    "learn.next.course.body":
        "Short levels in the Byte Shop, starting with your first SELECT. Every answer is checked by its result.",
    "learn.next.course.button": "To the course",
    "learn.next.playground.title": "The playground",
    "learn.next.playground.body":
        "The whole Byte Shop, no task and no grading. Copy one of these joins, paste it there and change it.",
    "learn.next.playground.button": "Open the playground",
    "learn.next.query.left": "Every customer with their orders, also those without",
    "learn.next.query.nm": "Who bought which product: n:m through orders",
    "learn.next.copy": "Copy",
    "learn.next.copied": "Copied",
    "learn.next.copyFailed": "Select the text and copy it",
    "learn.next.recap.title": "In short",
    "learn.next.recap.1": "A database holds tables. A row is one thing, a column one property.",
    "learn.next.recap.2": "The primary key tells rows apart. A foreign key points at another table's primary key.",
    "learn.next.recap.3":
        "Cardinality says how many belong to how many: 1:1, 1:n, n:m. For n:m you need a table in between.",
    "learn.next.recap.4": "An ER diagram draws tables as boxes and keys as lines with crow's feet.",
    "learn.next.recap.5":
        "INNER JOIN keeps matches, LEFT and RIGHT keep one side, FULL OUTER keeps both, CROSS pairs everything.",

    "learn.teaser.title": "New to databases?",
    "learn.teaser.body":
        "Six short chapters on tables, keys, relationships and joins, with things to click and try. Optional.",
    "learn.teaser.link": "Read the basics",
};

const de: Record<keyof typeof en, string> = {
    "learn.nav": "Grundlagen",
    "learn.tab": "grundlagen",
    "learn.index.title": "Datenbanken von Anfang an",
    "learn.index.lede":
        "Bevor du SQL schreibst: was eine Tabelle ist, wie Schlüssel Tabellen verbinden, was 1:n bedeutet, wie man ein ER-Diagramm liest und was ein Join wirklich macht. Sechs kurze Kapitel, jedes mit etwas zum Anklicken und Ausprobieren.",
    "learn.index.optional": "Freiwillig, ohne Punkte. Die Häkchen werden nur auf diesem Gerät gespeichert.",
    "learn.index.start": "Mit Kapitel 1 anfangen",
    "learn.index.continue": "Weiter mit Kapitel {number}",
    "learn.index.again": "Noch mal von vorn lesen",
    "learn.index.course": "Direkt zum Kurs",
    "learn.toc.label": "Kapitel",
    "learn.toc.read": "{read} von {total} gelesen",
    "learn.toc.number": "#",
    "learn.toc.chapter": "Kapitel",
    "learn.toc.state": "Gelesen",
    "learn.state.read": "gelesen",
    "learn.state.unread": "noch nicht gelesen",
    "learn.chapterOf": "Kapitel {number} von {total}",
    "learn.pager.label": "Kapitel",
    "learn.pager.previous": "Zurück",
    "learn.pager.next": "Weiter",
    "learn.pager.all": "Alle Kapitel",
    "learn.pager.menu": "Kapitelliste",
    "learn.markRead": "Als gelesen markieren",
    "learn.isRead": "Gelesen",
    "learn.markHint": "Das Häkchen wird nur auf diesem Gerät gespeichert.",
    "learn.try": "Ausprobieren",
    "learn.running": "SQLite startet …",
    "learn.failed": "SQLite konnte in diesem Browser nicht starten.",
    "learn.realOutput": "echte Ausgabe von SQLite",
    "learn.rows": "{count} Zeilen",
    "learn.row": "1 Zeile",
    "learn.null": "NULL",
    "learn.error": "Fehler",
    "learn.ok": "Fertig",

    "learn.chapter.tables.title": "Tabellen, Zeilen, Spalten",
    "learn.chapter.tables.summary":
        "Was eine Datenbank ist und wie eine Tabelle aufgebaut ist: Zeilen, Spalten und Datentypen.",
    "learn.chapter.keys.title": "Schlüssel",
    "learn.chapter.keys.summary":
        "Primärschlüssel unterscheiden Zeilen, Fremdschlüssel zeigen von einer Tabelle auf eine andere.",
    "learn.chapter.relationships.title": "Beziehungen und Kardinalität",
    "learn.chapter.relationships.summary":
        "1:1, 1:n und n:m, optional oder Pflicht, und der Krähenfuß, der das zeichnet.",
    "learn.chapter.er-diagrams.title": "ER-Diagramme",
    "learn.chapter.er-diagrams.summary":
        "Der ganze Byte Shop auf einem Bild: Tabellen, Schlüssel und die Linien dazwischen.",
    "learn.chapter.joins.title": "Joins",
    "learn.chapter.joins.summary": "INNER, LEFT, RIGHT, FULL OUTER und CROSS JOIN, live in SQLite ausgeführt.",
    "learn.chapter.next-steps.title": "Und jetzt: ausprobieren",
    "learn.chapter.next-steps.summary": "Wo du das Gelesene üben kannst.",

    "learn.tables.lede":
        "Eine Datenbank speichert Daten in Tabellen. Jede Tabelle sammelt eine Sorte Dinge, ähnlich wie ein Blatt in einer Tabellenkalkulation, nur strenger.",
    "learn.tables.db.title": "Eine Datenbank ist eine Sammlung von Tabellen",
    "learn.tables.db.body":
        "Der Byte Shop, der kleine Spieleladen aus dem Kurs, hat eine Datenbank mit drei Tabellen: `products` für die Ware im Regal, `customers` für die Kundschaft und `orders` dafür, wer was gekauft hat.",
    "learn.tables.grid.title": "Zeilen und Spalten",
    "learn.tables.grid.body":
        "Eine Zeile ist ein Ding: ein Produkt, ein Kunde, eine Bestellung. Eine Spalte ist eine Eigenschaft, die jede Zeile hat: ein Name, ein Preis, ein Datum.",
    "learn.tables.grid.try":
        "Fahr mit der Maus über die Tabelle oder klick hinein und nimm die Pfeiltasten. Zeile und Spalte der Zelle leuchten auf.",
    "learn.tables.switch": "Tabellen in byte-shop.db",
    "learn.tables.count": "3 Tabellen",
    "learn.tables.columns": "{count} Spalten",
    "learn.tables.typesTab": "typen",
    "learn.tables.thing.products": "Produkt",
    "learn.tables.thing.customers": "Kunde",
    "learn.tables.thing.orders": "Bestellung",
    "learn.tables.caption": "{shown} von {total} Zeilen",
    "learn.tables.readout.row": "Zeile",
    "learn.tables.readout.column": "Spalte",
    "learn.tables.readout.type": "Typ",
    "learn.tables.readout.value": "Wert",
    "learn.tables.readout.rowValue": "{thing} mit der id {id}",
    "learn.tables.readout.columnValue": "{column}, in jeder Zeile",
    "learn.tables.readout.idle": "Zeig auf eine Zelle, um zu sehen, was sie ist.",
    "learn.tables.readout.null": "NULL: hier fehlt der Wert",
    "learn.tables.alt":
        "Die ersten Zeilen der Tabelle {table}. Jede Zeile ist ein Ding der Sorte {thing}, jede Spalte eine Eigenschaft, mit ihrem Typ unter dem Namen.",
    "learn.tables.types.title": "Datentypen",
    "learn.tables.types.body":
        "Jede Spalte legt fest, welche Art Wert sie enthält. SQLite kennt nur wenige Grundtypen; der Byte Shop nutzt drei davon, dazu NULL für einen fehlenden Wert.",
    "learn.tables.type.INTEGER": "Ganze Zahlen: ids, Bestand, Jahreszahlen.",
    "learn.tables.type.REAL": "Kommazahlen: Preise.",
    "learn.tables.type.TEXT": "Text: Namen, Städte und Datumsangaben wie 2026-01-04.",
    "learn.tables.type.NULL":
        "Gar kein Wert. Nicht die Zahl 0 und kein leerer Text, sondern unbekannt oder fehlend: Von Ben ist keine E-Mail-Adresse gespeichert.",
    "learn.tables.types.why":
        "Warum das wichtig ist: Ein Preis ist eine Zahl, also kann die Datenbank Preise richtig sortieren und addieren. Als Text stünde „9.99“ hinter „149.0“.",

    "learn.keys.lede":
        "Woher weiß die Datenbank, welche Zeile welche ist, und woher weiß eine Bestellung, wer sie aufgegeben hat? Mit Schlüsseln.",
    "learn.keys.pk.title": "Der Primärschlüssel",
    "learn.keys.pk.body":
        "Jede Tabelle sollte eine Spalte haben, die ihre Zeilen unterscheidet: den Primärschlüssel. Im Byte Shop ist das immer `id`. Zwei Zeilen dürfen nie denselben Wert haben, und er ist nie leer.",
    "learn.keys.why.title": "Warum eine Nummer und nicht der Name?",
    "learn.keys.why.1": "Namen wiederholen sich: Es kann zwei Anna Beckers geben.",
    "learn.keys.why.2": "Namen ändern sich: Leute heiraten, Produkte werden umbenannt.",
    "learn.keys.why.3": "Werte fehlen: Ben hat keine E-Mail-Adresse, also taugt die E-Mail nicht als Schlüssel.",
    "learn.keys.why.4": "Eine kurze Zahl ist schnell verglichen und leicht in anderen Tabellen zu speichern.",
    "learn.keys.experiment.title": "Probier es in SQLite aus",
    "learn.keys.experiment.body":
        "Zwei INSERTs in die vier Kunden unten. Sie laufen in echtem SQLite, jedes Mal auf einer frischen Kopie.",
    "learn.keys.experiment.duplicate": "Chiara noch mal mit id 3 anlegen",
    "learn.keys.experiment.automatic": "Zweite Anna ohne id anlegen",
    "learn.keys.experiment.duplicateResult":
        "SQLite lehnt ab: Die id 3 ist schon vergeben. Der Primärschlüssel hält jede Zeile eindeutig.",
    "learn.keys.experiment.automaticResult":
        "SQLite gibt der neuen Zeile die bisher höchste id plus eins, also 5. Jetzt gibt es zwei Anna Beckers, und die id unterscheidet sie trotzdem.",
    "learn.keys.experiment.idle": "Wähl einen der beiden INSERTs.",
    "learn.keys.fk.title": "Der Fremdschlüssel",
    "learn.keys.fk.body":
        "Eine Bestellung muss sagen, wer sie aufgegeben hat. Sie kopiert dafür nicht Name und Stadt, sondern speichert die id des Kunden in ihrer Spalte `customer_id`. Eine Spalte, die den Primärschlüssel einer anderen Tabelle enthält, heißt Fremdschlüssel.",
    "learn.keys.fk.try": "Klick auf eine Bestellung. Die Linie zeigt, auf welchen Kunden ihre `customer_id` zeigt.",
    "learn.keys.fk.pick": "Bestellung {order}",
    "learn.keys.fk.found": "Bestellung {order} hat customer_id {customer}, gehört also zu {name}.",
    "learn.keys.fk.missing":
        "Bestellung {order} hat customer_id {customer}, aber Kunde {customer} fehlt in diesem kleinen Ausschnitt. Merk dir das für die Joins.",
    "learn.keys.fk.excerpt": "Ausschnitt: Kunden 1 bis 4 und fünf Bestellungen aus dem Januar",
    "learn.keys.fk.alt":
        "Bestellungen auf der einen Seite, Kunden auf der anderen. Bestellung 1 und 7 zeigen auf Anna Becker, Bestellung 3 auf Ben Okafor, Bestellung 2 auf Chiara Rossi. Bestellung 6 zeigt auf Kunde 9, der im Ausschnitt fehlt.",
    "learn.keys.fk.why":
        "Warum nicht einfach den Namen in jede Bestellung schreiben? Dann müsste eine neue Adresse an vielen Stellen geändert werden, und irgendwann ist eine Kopie veraltet. Mit einem Schlüssel steht jede Angabe an genau einer Stelle.",
    "learn.keys.fk.schema": "Im Schema des Byte Shops steht die Verbindung so:",

    "learn.rel.lede":
        "Tabellen sind verbunden, aber wie viele Zeilen gehören zu wie vielen? Diese Anzahl heißt Kardinalität, und sie bestimmt, wie eine Datenbank aufgebaut wird.",
    "learn.rel.kinds.title": "Drei Arten",
    "learn.rel.kinds.label": "Kardinalität",
    "learn.rel.kind.1:1": "eins zu eins",
    "learn.rel.kind.1:n": "eins zu viele",
    "learn.rel.kind.n:m": "viele zu viele",
    "learn.rel.about.1:1":
        "Jeder Kunde hat höchstens eine Kundenkarte, und jede Karte gehört genau einem Kunden. Die Karten sind für dieses Beispiel ausgedacht; der Byte Shop hat noch keine. 1:1 ist selten: Oft könnten die beiden Tabellen genauso gut eine sein.",
    "learn.rel.about.1:n":
        "Ein Kunde kann viele Bestellungen haben, aber jede Bestellung gehört genau einem Kunden. Das ist die häufigste Art. Der Fremdschlüssel steht immer auf der Viele-Seite: `orders.customer_id`.",
    "learn.rel.about.n:m":
        "Ein Kunde kauft viele Produkte, und ein Produkt wird von vielen Kunden gekauft. Eine Spalte hält nur einen Wert, deshalb braucht n:m eine Tabelle dazwischen: hier `orders`, wo jede Zeile einen Kunden mit einem Produkt verbindet. Größere Shops teilen das in Bestellungen und Bestellpositionen auf.",
    "learn.rel.sentence.1:1": "Ein Kunde hat keine oder eine Karte; jede Karte gehört genau einem Kunden.",
    "learn.rel.sentence.1:n":
        "Ein Kunde hat keine, eine oder viele Bestellungen; jede Bestellung gehört genau einem Kunden.",
    "learn.rel.sentence.n:m":
        "Ein Kunde kann viele Produkte kaufen, auch keins; ein Produkt kann von vielen Kunden gekauft werden, auch von keinem. Jede Zeile in orders verbindet genau einen Kunden mit genau einem Produkt.",
    "learn.rel.alt.1:1": "Anna Becker hat Karte 1001, Chiara Rossi hat Karte 1002, Ben Okafor hat keine.",
    "learn.rel.alt.1:n":
        "Anna Becker hat die Bestellungen 1 und 7, Ben Okafor Bestellung 3, Chiara Rossi Bestellung 2, Deniz Kaya keine.",
    "learn.rel.alt.n:m":
        "Anna Becker hat Dungeon Dash (Bestellung 1) und Pixel Puzzle (Bestellung 7) gekauft. Chiara Rossi hat Retro Box (Bestellung 2) und Wireless Pad (Bestellung 14) gekauft. Emil Novak hat auch ein Wireless Pad gekauft (Bestellung 5).",
    "learn.rel.model": "Im Diagramm",
    "learn.rel.data": "In den Daten",
    "learn.rel.table.cards": "cards",
    "learn.notation.label": "Schreibweise",
    "learn.notation.crow": "Krähenfuß",
    "learn.notation.short": "1 / n",
    "learn.rel.optional.title": "Optional oder Pflicht",
    "learn.rel.optional.body":
        "Eine Beziehung hat ein Höchstmaß (eins oder viele) und ein Mindestmaß (null oder eins). Kann es einen Kunden ohne Bestellung geben? Ja, Deniz hat noch keine: Das Minimum ist null, Bestellungen sind optional. Kann es eine Bestellung ohne Kunden geben? Nein, `customer_id` muss ausgefüllt sein: Das Minimum ist eins, der Kunde ist Pflicht.",
    "learn.rel.crow.title": "Der Krähenfuß, Stück für Stück",
    "learn.rel.crow.body":
        "Die Krähenfuß-Schreibweise zeichnet beide Hälften ans Ende der Linie. Direkt an der Tabelle steht das Höchstmaß: ein Strich für eins, eine Gabel (der Krähenfuß) für viele. Weiter außen steht das Mindestmaß: ein Strich für eins, ein Kreis für null. Bau selbst ein Ende:",
    "learn.rel.builder.tab": "linienende",
    "learn.rel.builder.min": "Mindestens",
    "learn.rel.builder.max": "Höchstens",
    "learn.rel.builder.zero": "0, optional",
    "learn.rel.builder.oneMin": "1, Pflicht",
    "learn.rel.builder.one": "eins",
    "learn.rel.builder.many": "viele",
    "learn.rel.builder.partMin": "Minimum",
    "learn.rel.builder.partMax": "Maximum",
    "learn.rel.builder.table": "Tabelle",
    "learn.rel.end.1-one": "genau eins",
    "learn.rel.end.0-one": "keins oder eins",
    "learn.rel.end.1-many": "eins oder viele",
    "learn.rel.end.0-many": "keins, eins oder viele",
    "learn.rel.example.1-one": "Jede Bestellung hat genau einen Kunden.",
    "learn.rel.example.0-one": "Ein Kunde hat höchstens eine Karte.",
    "learn.rel.example.1-many": "Ausgedachte Regel: Als Kunde zählt nur, wer schon bestellt hat.",
    "learn.rel.example.0-many": "Ein Kunde hat beliebig viele Bestellungen, auch keine.",
    "learn.rel.endsTable": "Die vier Enden",
    "learn.rel.col.symbol": "Symbol",
    "learn.rel.col.range": "Min..max",
    "learn.rel.col.meaning": "Bedeutung",
    "learn.rel.col.example": "Beispiel",
    "learn.rel.shortNote":
        "Die Kurzform 1 / n sagt nur das Höchstmaß. Ob auch null erlaubt ist, zeigt sie nicht; dafür braucht es Kreis und Strich.",
    "learn.quiz.title": "Kurzer Check",
    "learn.quiz.body": "Welche Kardinalität passt zu welchem Paar? Du bekommst sofort eine Antwort.",
    "learn.quiz.pair.customers-orders": "Kunden und Bestellungen",
    "learn.quiz.pair.customers-products": "Kunden und Produkte",
    "learn.quiz.pair.customers-cards": "Kunden und Kundenkarten",
    "learn.quiz.pair.products-orders": "Produkte und Bestellungen",
    "learn.quiz.hint.customers-orders":
        "Wie viele Kunden hat eine Bestellung? Und wie viele Bestellungen kann ein Kunde haben?",
    "learn.quiz.hint.customers-products": "Kann ein Produkt von mehreren Kunden gekauft werden?",
    "learn.quiz.hint.customers-cards": "Kann ein Kunde zwei Karten haben?",
    "learn.quiz.hint.products-orders": "Schau auf `orders.product_id`: Wie viele Produkte hat eine Bestellung?",
    "learn.quiz.why.customers-orders": "Ein Kunde, viele Bestellungen; jede Bestellung hat genau einen Kunden.",
    "learn.quiz.why.customers-products": "Viele auf beiden Seiten, verbunden über die Tabelle orders.",
    "learn.quiz.why.customers-cards": "Höchstens eine Karte pro Kunde, ein Besitzer pro Karte.",
    "learn.quiz.why.products-orders":
        "Ein Produkt steckt in vielen Bestellungen; jede Bestellung enthält genau ein Produkt.",
    "learn.quiz.group": "Kardinalität von {pair}",
    "learn.quiz.right": "Richtig.",
    "learn.quiz.wrong": "Noch nicht.",
    "learn.quiz.score": "{correct} von {total} richtig",
    "learn.quiz.done": "Alle vier richtig. Beziehungen lesen kannst du jetzt.",
    "learn.quiz.reset": "Noch mal",
    "learn.quiz.col.pair": "Paar",
    "learn.quiz.col.answer": "Deine Antwort",

    "learn.er.lede":
        "Ein Entity-Relationship-Diagramm, kurz ER-Diagramm, ist die Landkarte einer Datenbank: jede Tabelle ein Kasten, jede Verbindung eine Linie.",
    "learn.er.read.title": "So liest du es",
    "learn.er.read.1": "Jeder Kasten ist eine Tabelle (eine Entität). Oben steht ihr Name.",
    "learn.er.read.2": "Darunter stehen die Spalten (Attribute) mit ihren Typen.",
    "learn.er.read.3": "PK markiert den Primärschlüssel, FK einen Fremdschlüssel.",
    "learn.er.read.4":
        "Eine Linie verbindet einen Fremdschlüssel mit dem Primärschlüssel, auf den er zeigt. Die Enden der Linie zeigen die Kardinalität.",
    "learn.er.diagram.title": "Der Byte Shop",
    "learn.er.diagram.try": "Klick auf eine Linie oder ihre Beschriftung, um sie als Satz zu lesen.",
    "learn.er.pk": "Primärschlüssel",
    "learn.er.fk": "Fremdschlüssel",
    "learn.er.rel.customer-orders": "customers und orders",
    "learn.er.rel.product-orders": "products und orders",
    "learn.er.sentence.customer-orders":
        "Ein Kunde hat keine, eine oder viele Bestellungen; jede Bestellung gehört genau einem Kunden.",
    "learn.er.sentence.product-orders":
        "Ein Produkt steckt in keiner, einer oder vielen Bestellungen; jede Bestellung enthält genau ein Produkt.",
    "learn.er.via": "Über",
    "learn.er.pick": "Wähl eine Beziehung, um sie zu lesen.",
    "learn.er.alt":
        "ER-Diagramm von byte-shop.db mit den Tabellen customers, orders und products. orders.customer_id zeigt auf customers.id und orders.product_id zeigt auf products.id. Beide Verbindungen sind eins zu viele: ein Kunde oder ein Produkt, beliebig viele Bestellungen.",
    "learn.er.hidden.title": "Das versteckte n:m",
    "learn.er.hidden.body":
        "Kunden und Produkte haben keine eigene Linie. Sie sind über orders verbunden: ein Kunde, viele Bestellungen, jede mit einem Produkt. Das ist das n:m aus dem letzten Kapitel, so gezeichnet, wie eine Datenbank es speichert.",

    "learn.joins.lede":
        "Ein Join legt Zeilen aus zwei Tabellen nebeneinander, überall dort, wo die ON-Bedingung passt. Die Join-Art entscheidet, was mit den Zeilen passiert, die keinen Partner finden.",
    "learn.joins.data.title": "Die Daten",
    "learn.joins.data.body":
        "Ein kleiner Ausschnitt aus dem Byte Shop: vier Kunden und fünf Bestellungen. Anna hat zwei Bestellungen. Deniz hat keine. Bestellung 6 gehört Kunde 9, der im Ausschnitt fehlt.",
    "learn.joins.lab.title": "Das Join-Labor",
    "learn.joins.lab.try":
        "Wechsel die Join-Art. Linien zeigen die Paare, die zusammenpassen, und das Ergebnis darunter ist das, was SQLite für die Abfrage liefert.",
    "learn.joins.type": "Join-Art",
    "learn.joins.about.inner": "Nur Paare, die zusammenpassen. Zeilen ohne Partner fallen weg.",
    "learn.joins.about.left":
        "Jede Zeile der linken Tabelle, customers, mit ihrem Partner, wenn es einen gibt, sonst mit NULL.",
    "learn.joins.about.right":
        "Jede Zeile der rechten Tabelle, orders, mit ihrem Partner, wenn es einen gibt, sonst mit NULL.",
    "learn.joins.about.full": "Jede Zeile beider Tabellen. Ein fehlender Partner auf einer Seite wird NULL.",
    "learn.joins.about.cross":
        "Jeder Kunde mit jeder Bestellung, ganz ohne ON: 4 × 5 = 20 Zeilen. Selten gewollt, aber gut zu kennen.",
    "learn.joins.result.inner":
        "4 Zeilen. Anna steht in zwei davon, eine pro Bestellung. Deniz und Bestellung 6 haben keinen Partner und fehlen.",
    "learn.joins.result.left":
        "5 Zeilen. Alle vier Kunden bleiben. Deniz hat keine Bestellung, deshalb sind seine Bestellspalten NULL. Bestellung 6 fehlt.",
    "learn.joins.result.right":
        "5 Zeilen. Alle fünf Bestellungen bleiben. Bestellung 6 findet keinen Kunden, deshalb sind ihre Kundenspalten NULL. Deniz fehlt.",
    "learn.joins.result.full":
        "6 Zeilen: die vier Treffer, dazu Deniz mit NULL auf der Bestellseite und Bestellung 6 mit NULL auf der Kundenseite.",
    "learn.joins.result.cross":
        "20 Zeilen: jeder der 4 Kunden mit jeder der 5 Bestellungen, ob sie zusammengehören oder nicht.",
    "learn.joins.fate.matched": "passt",
    "learn.joins.fate.kept": "bleibt, mit NULL",
    "learn.joins.fate.dropped": "fällt weg",
    "learn.joins.fate.every": "mit jeder Zeile gepaart",
    "learn.joins.step.previous": "Vorige Zeile",
    "learn.joins.step.next": "Nächste Zeile",
    "learn.joins.step.position": "Zeile {number} von {total}",
    "learn.joins.step.idle": "Geh das Ergebnis Zeile für Zeile durch und sieh, woher jede Zeile kommt.",
    "learn.joins.step.both": "Zeile {number}: {customer} und Bestellung {order}, weil o.customer_id = c.id.",
    "learn.joins.step.cross":
        "Zeile {number}: {customer} und Bestellung {order}. CROSS JOIN prüft nicht, ob die beiden zusammengehören.",
    "learn.joins.step.leftOnly": "Zeile {number}: {customer} hat keine Bestellung, die Bestellspalten sind NULL.",
    "learn.joins.step.rightOnly":
        "Zeile {number}: Bestellung {order} hat hier keinen Kunden, die Kundenspalten sind NULL.",
    "learn.joins.replay": "Noch mal abspielen",
    "learn.joins.failed":
        "SQLite konnte hier nicht starten. Das Bild oben zeigt trotzdem, welche Zeilen dieser Join behält.",
    "learn.joins.version":
        "RIGHT JOIN und FULL OUTER JOIN gibt es in SQLite seit Version 3.39 (2022). Diese Seite nutzt eine neuere, also gehen alle fünf. Älteres SQLite kennt nur INNER, LEFT und CROSS: Dort tauschst du die beiden Tabellen und schreibst LEFT JOIN statt RIGHT JOIN.",
    "learn.joins.venn.title": "Warum die Kreise nur eine Skizze sind",
    "learn.joins.venn.body":
        "Join-Arten werden oft als zwei überlappende Kreise gezeichnet, wie die kleinen Symbole oben. Sie helfen beim Merken, welche Seite bleibt. Ganz richtig sind sie aber nicht:",
    "learn.joins.venn.1": "Ein Kreis ist eine Menge von Dingen. Ein Join-Ergebnis ist eine Liste von Zeilenpaaren.",
    "learn.joins.venn.2":
        "In einer Menge läge Anna einmal in der Überlappung. Im Ergebnis steht sie zweimal, einmal pro Bestellung: Bei 1:n wiederholen sich Zeilen.",
    "learn.joins.venn.3": "CROSS JOIN lässt sich mit Kreisen gar nicht zeichnen.",
    "learn.joins.venn.end":
        "Also: Kreise zum Merken, welche Seite bleibt, Tabellen zum Sehen, was wirklich herauskommt.",
    "learn.joins.self.title": "Eine Tabelle mit sich selbst verbinden",
    "learn.joins.self.body":
        "Ein Self Join nutzt dieselbe Tabelle zweimal, unter zwei Namen. Hier: Welche Kunden wohnen in derselben Stadt? `a.id < b.id` nimmt jedes Paar nur einmal und verhindert, dass Anna mit sich selbst gepaart wird.",
    "learn.joins.self.run": "Auf dem ganzen Byte Shop ausführen",

    "learn.next.lede": "Die Begriffe kennst du jetzt. Der Rest kommt vom Schreiben.",
    "learn.next.course.title": "Der Kurs",
    "learn.next.course.body":
        "Kurze Level im Byte Shop, ab deinem ersten SELECT. Jede Antwort wird an ihrem Ergebnis geprüft.",
    "learn.next.course.button": "Zum Kurs",
    "learn.next.playground.title": "Die Spielwiese",
    "learn.next.playground.body":
        "Der ganze Byte Shop, ohne Aufgabe und ohne Bewertung. Kopier einen dieser Joins, füg ihn dort ein und änder ihn ab.",
    "learn.next.playground.button": "Spielwiese öffnen",
    "learn.next.query.left": "Alle Kunden mit ihren Bestellungen, auch die ohne",
    "learn.next.query.nm": "Wer hat welches Produkt gekauft: n:m über orders",
    "learn.next.copy": "Kopieren",
    "learn.next.copied": "Kopiert",
    "learn.next.copyFailed": "Markier den Text und kopier ihn",
    "learn.next.recap.title": "Kurz gesagt",
    "learn.next.recap.1": "Eine Datenbank enthält Tabellen. Eine Zeile ist ein Ding, eine Spalte eine Eigenschaft.",
    "learn.next.recap.2":
        "Der Primärschlüssel unterscheidet Zeilen. Ein Fremdschlüssel zeigt auf den Primärschlüssel einer anderen Tabelle.",
    "learn.next.recap.3":
        "Kardinalität sagt, wie viele zu wie vielen gehören: 1:1, 1:n, n:m. Für n:m braucht es eine Tabelle dazwischen.",
    "learn.next.recap.4": "Ein ER-Diagramm zeichnet Tabellen als Kästen und Schlüssel als Linien mit Krähenfüßen.",
    "learn.next.recap.5":
        "INNER JOIN behält Treffer, LEFT und RIGHT behalten eine Seite, FULL OUTER beide, CROSS paart alles mit allem.",

    "learn.teaser.title": "Neu bei Datenbanken?",
    "learn.teaser.body":
        "Sechs kurze Kapitel zu Tabellen, Schlüsseln, Beziehungen und Joins, mit Dingen zum Anklicken und Ausprobieren. Freiwillig.",
    "learn.teaser.link": "Zu den Grundlagen",
};

export const learnStrings = { en, de };
