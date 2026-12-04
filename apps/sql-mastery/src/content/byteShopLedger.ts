import type { Dataset } from "./types";

/**
 * Byte Shop Ledger: the same little shop a few months on, now with its books in order.
 *
 * The advanced course works on this data. Orders hold several items, each with the price it was
 * really sold for (`unit_price`, sometimes a discount off `price`), and there are suppliers, reviews
 * and the staff with their managers. Visible orders run from 2025-11-03 to 2026-03-01; the engine's
 * clock is pinned to 2026-03-02 (DEFAULT_DETERMINISM in @mastery/sql-engine), so "the last 30 days"
 * always means "from 2026-01-31 on".
 *
 * What the visible rows make sure of:
 * - customers 13 and 14 have no orders, so LEFT JOIN finds someone;
 * - one customer has no city, three have no e-mail, and e-mails use four domains;
 * - every product has a supplier except Link Cable, and every product has a review except Link Cable;
 * - prices of exactly 20.00 and 50.00, and average ratings of exactly 4.5, so `<` and `<=` differ;
 * - customers with exactly 3 orders, so `HAVING COUNT(*) > 3` is not `>= 3`;
 * - an order on 2026-02-01, so `date('now', '-1 month')` is not "the last 30 days";
 * - Hana Sato is a customer and on the staff, so UNION and UNION ALL differ.
 *
 * What the hidden rows change, to break answers that only fit what the learner sees:
 * - a fourth category (`Merch`) and a fifth status (`returned`);
 * - two different customers called Noah Weber, so grouping by name merges them;
 * - customer 8 bought two consoles, so a plain join lists him twice;
 * - an order on 2026-01-31, exactly 30 days before the pinned date, and no orders in December;
 * - a staff tree one level deeper, and Mara Schulz on both lists.
 * Names are invented; any resemblance to real products or people is accidental.
 */

// Products first: the table view opens on the first table.
const schema = `
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    released INTEGER,
    supplier_id INTEGER REFERENCES suppliers (id)
);
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT,
    email TEXT,
    joined TEXT NOT NULL
);
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers (id),
    ordered_at TEXT NOT NULL,
    status TEXT NOT NULL
);
CREATE TABLE order_items (
    order_id INTEGER NOT NULL REFERENCES orders (id),
    product_id INTEGER NOT NULL REFERENCES products (id),
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL
);
CREATE TABLE reviews (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products (id),
    customer_id INTEGER NOT NULL REFERENCES customers (id),
    rating INTEGER NOT NULL,
    reviewed_at TEXT NOT NULL
);
CREATE TABLE staff (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    manager_id INTEGER REFERENCES staff (id),
    hired_on TEXT NOT NULL
);
CREATE TABLE suppliers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL
);
CREATE TABLE archived_orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    ordered_at TEXT NOT NULL,
    status TEXT NOT NULL
);
`;

const visible = `
INSERT INTO suppliers (id, name, country) VALUES
    (1, 'Pixel Forge', 'Japan'),
    (2, 'Retro Parts Co', 'USA'),
    (3, 'Nordic Plastics', 'Sweden'),
    (4, 'Isar Games', 'Germany');

INSERT INTO products (id, name, category, price, stock, released, supplier_id) VALUES
    (1, 'Super Comet', 'Game', 29.99, 14, 1991, 1),
    (2, 'Retro Box', 'Console', 149.00, 3, 1994, 2),
    (3, 'Arcade Stick', 'Accessory', 59.50, 0, 2019, 3),
    (4, 'Dungeon Dash', 'Game', 20.00, 22, 2012, 4),
    (5, 'Pocket Glow', 'Console', 89.00, 0, 1989, 2),
    (6, 'Kart Rally 64', 'Game', 34.50, 7, 1996, 1),
    (7, 'Memory Card', 'Accessory', 9.99, 41, 2000, 3),
    (8, 'Space Lords', 'Game', 14.99, 0, 1979, 1),
    (9, 'Mini Cabinet', 'Console', 79.90, 5, 2019, 2),
    (10, 'Pixel Puzzle', 'Game', 12.49, 18, 2008, 4),
    (11, 'Wireless Pad', 'Accessory', 39.95, 11, 2017, 3),
    (12, 'Super Sprout', 'Game', 24.00, 9, 2021, 4),
    (13, 'Mega Super Kart', 'Game', 44.90, 6, 2024, 1),
    (14, 'Link Cable', 'Accessory', 7.25, 25, 1998, NULL),
    (15, 'Neon Racer', 'Game', 50.00, 4, 2025, 1),
    (16, 'Handheld Mini', 'Console', 64.00, 2, 2023, 2);

INSERT INTO customers (id, name, city, email, joined) VALUES
    (1, 'Anna Becker', 'Berlin', 'anna@pixelmail.com', '2023-02-11'),
    (2, 'Ben Okafor', 'Hamburg', NULL, '2023-05-30'),
    (3, 'Chiara Rossi', 'Munich', 'chiara@example.com', '2024-01-08'),
    (4, 'Deniz Kaya', 'Cologne', 'deniz@retromail.de', '2022-11-19'),
    (5, 'Emil Novak', NULL, 'emil@pixelmail.com', '2024-03-02'),
    (6, 'Fatima Haddad', 'Frankfurt', 'fatima@example.com', '2023-09-14'),
    (7, 'Gustav Lind', 'Hamburg', 'gustav@retromail.de', '2021-07-25'),
    (8, 'Hana Sato', 'Leipzig', NULL, '2024-06-17'),
    (9, 'Ivan Petrov', 'Munich', 'ivan@example.com', '2022-04-03'),
    (10, 'Jule Wagner', 'Berlin', 'jule@pixelmail.com', '2024-08-21'),
    (11, 'Karim Mansour', 'Dresden', 'karim@bytebox.org', '2023-12-01'),
    (12, 'Lena Fischer', 'Stuttgart', 'lena@example.com', '2022-02-28'),
    (13, 'Mila Horvat', 'Bremen', 'mila@bytebox.org', '2025-10-05'),
    (14, 'Nils Brandt', 'Kiel', NULL, '2025-12-12');

INSERT INTO orders (id, customer_id, ordered_at, status) VALUES
    (1, 1, '2025-11-03', 'shipped'),
    (2, 11, '2025-11-07', 'shipped'),
    (3, 3, '2025-11-12', 'shipped'),
    (4, 6, '2025-11-20', 'cancelled'),
    (5, 9, '2025-11-27', 'shipped'),
    (6, 1, '2025-12-01', 'shipped'),
    (7, 12, '2025-12-04', 'shipped'),
    (8, 11, '2025-12-06', 'shipped'),
    (9, 2, '2025-12-09', 'cancelled'),
    (10, 10, '2025-12-12', 'shipped'),
    (11, 7, '2025-12-15', 'shipped'),
    (12, 3, '2025-12-18', 'shipped'),
    (13, 6, '2025-12-22', 'shipped'),
    (14, 4, '2026-01-05', 'shipped'),
    (15, 11, '2026-01-09', 'cancelled'),
    (16, 1, '2026-01-14', 'shipped'),
    (17, 12, '2026-01-19', 'shipped'),
    (18, 5, '2026-01-23', 'shipped'),
    (19, 10, '2026-01-27', 'shipped'),
    (20, 8, '2026-01-30', 'cancelled'),
    (21, 11, '2026-02-01', 'shipped'),
    (22, 9, '2026-02-04', 'shipped'),
    (23, 6, '2026-02-08', 'shipped'),
    (24, 3, '2026-02-12', 'shipped'),
    (25, 7, '2026-02-16', 'cancelled'),
    (26, 12, '2026-02-19', 'shipped'),
    (27, 1, '2026-02-23', 'pending'),
    (28, 4, '2026-02-25', 'shipped'),
    (29, 10, '2026-02-27', 'pending'),
    (30, 11, '2026-03-01', 'pending');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
    (1, 1, 1, 29.99), (1, 7, 2, 9.99),
    (2, 2, 1, 149.00),
    (3, 6, 1, 34.50), (3, 10, 1, 12.49),
    (4, 9, 1, 79.90),
    (5, 12, 2, 24.00),
    (6, 5, 1, 79.00), (6, 14, 1, 7.25),
    (7, 4, 1, 20.00),
    (8, 16, 1, 64.00), (8, 11, 1, 39.95),
    (9, 7, 3, 9.99),
    (10, 13, 1, 44.90),
    (11, 1, 1, 25.00), (11, 8, 2, 14.99),
    (12, 15, 1, 50.00),
    (13, 3, 1, 59.50),
    (14, 2, 1, 139.00),
    (15, 9, 1, 79.90),
    (16, 10, 2, 12.49), (16, 4, 1, 20.00),
    (17, 11, 1, 39.95),
    (18, 6, 1, 34.50),
    (19, 12, 1, 24.00), (19, 7, 1, 9.99),
    (20, 1, 1, 29.99),
    (21, 5, 1, 89.00), (21, 13, 1, 44.90),
    (22, 15, 1, 45.00),
    (23, 8, 1, 14.99), (23, 10, 1, 12.49), (23, 14, 2, 7.25),
    (24, 16, 1, 64.00),
    (25, 3, 1, 59.50),
    (26, 4, 2, 20.00),
    (27, 6, 1, 34.50), (27, 7, 1, 9.99),
    (28, 11, 1, 35.00),
    (29, 12, 1, 24.00), (29, 1, 1, 29.99),
    (30, 9, 1, 79.90), (30, 13, 1, 44.90);

INSERT INTO reviews (id, product_id, customer_id, rating, reviewed_at) VALUES
    (1, 1, 1, 5, '2025-11-10'),
    (2, 1, 7, 5, '2025-12-20'),
    (3, 1, 10, 4, '2026-03-01'),
    (4, 2, 11, 5, '2025-11-15'),
    (5, 2, 4, 4, '2026-01-12'),
    (6, 6, 3, 5, '2025-11-20'),
    (7, 9, 6, 3, '2025-11-25'),
    (8, 9, 11, 4, '2026-03-01'),
    (9, 11, 11, 4, '2025-12-14'),
    (10, 11, 4, 4, '2026-02-28'),
    (11, 12, 9, 5, '2025-12-02'),
    (12, 12, 12, 4, '2026-01-25'),
    (13, 12, 10, 5, '2026-02-02'),
    (14, 4, 12, 2, '2025-12-10'),
    (15, 4, 1, 3, '2026-01-20'),
    (16, 7, 1, 4, '2025-11-08'),
    (17, 13, 10, 5, '2025-12-19'),
    (18, 13, 11, 3, '2026-02-05'),
    (19, 15, 3, 4, '2025-12-21'),
    (20, 15, 9, 5, '2026-02-09'),
    (21, 16, 11, 5, '2025-12-10'),
    (22, 3, 6, 3, '2025-12-28'),
    (23, 5, 1, 4, '2025-12-08'),
    (24, 8, 7, 2, '2025-12-23'),
    (25, 10, 6, 3, '2026-02-15');

INSERT INTO staff (id, name, role, manager_id, hired_on) VALUES
    (1, 'Mo Kessler', 'owner', NULL, '2015-04-01'),
    (2, 'Rita Lange', 'manager', 1, '2017-06-15'),
    (3, 'Jonas Weiss', 'manager', 1, '2019-01-10'),
    (4, 'Pia Brandt', 'cashier', 2, '2021-03-01'),
    (5, 'Tariq Aziz', 'cashier', 2, '2022-09-12'),
    (6, 'Lea Vogt', 'technician', 3, '2023-02-20'),
    (7, 'Hana Sato', 'trainee', 3, '2025-08-01');
`;

const hidden = `
INSERT INTO suppliers (id, name, country) VALUES
    (1, 'Bitworks', 'Korea'),
    (2, 'Console Kings', 'USA'),
    (3, 'Cable Corner', 'Poland'),
    (4, 'Lagoon Studios', 'Canada');

INSERT INTO products (id, name, category, price, stock, released, supplier_id) VALUES
    (1, 'Turbo Tanks', 'Game', 17.50, 6, 1987, 1),
    (2, 'Super Lantern', 'Game', 44.00, 0, 2015, 4),
    (3, 'Handheld Pro', 'Console', 129.99, 2, 2006, 2),
    (4, 'Gamer Mug', 'Merch', 11.00, 30, 2020, NULL),
    (5, 'Link Cable X', 'Accessory', 7.75, 0, 1998, 3),
    (6, 'Castle Climb', 'Game', 20.00, 12, 1993, 4),
    (7, 'Retro Tee', 'Merch', 18.90, 0, 2022, 3),
    (8, 'Home Console X', 'Console', 199.00, 4, 2023, 2),
    (9, 'Super Brawl', 'Game', 9.50, 15, 1995, 1),
    (10, 'Charging Dock', 'Accessory', 32.00, 0, 2021, 3),
    (11, 'Ultra Super Golf', 'Game', 50.00, 3, 2004, 1),
    (12, 'Pocket Arcade', 'Console', 69.00, 5, 2024, NULL);

INSERT INTO customers (id, name, city, email, joined) VALUES
    (1, 'Tom Berg', 'Munich', 'tom@example.com', '2022-03-14'),
    (2, 'Mara Schulz', 'Hamburg', NULL, '2023-08-02'),
    (3, 'Wim de Vries', 'Bonn', 'wim@gamepost.nl', '2021-10-30'),
    (4, 'Olga Ivanova', 'Bremen', 'olga@example.com', '2024-02-19'),
    (5, 'Rosa Diaz', NULL, NULL, '2023-04-07'),
    (6, 'Noah Weber', 'Munich', 'noah@pixelmail.com', '2022-12-12'),
    (7, 'Uma Nair', 'Kiel', NULL, '2024-07-01'),
    (8, 'Paul Richter', NULL, 'paul@gamepost.nl', '2023-01-23'),
    (9, 'Noah Weber', 'Berlin', 'noah.w@example.com', '2021-05-16'),
    (10, 'Quentin Morel', 'Berlin', 'quentin@retromail.de', '2024-09-09'),
    (11, 'Sami Yilmaz', 'Hanover', 'sami@example.com', '2022-06-25');

INSERT INTO orders (id, customer_id, ordered_at, status) VALUES
    (1, 1, '2025-10-28', 'shipped'),
    (2, 8, '2025-11-02', 'shipped'),
    (3, 4, '2025-11-09', 'returned'),
    (4, 2, '2025-11-15', 'shipped'),
    (5, 1, '2025-11-21', 'cancelled'),
    (6, 8, '2025-11-29', 'shipped'),
    (7, 5, '2026-01-06', 'shipped'),
    (8, 9, '2026-01-12', 'shipped'),
    (9, 4, '2026-01-18', 'shipped'),
    (10, 3, '2026-01-24', 'cancelled'),
    (11, 6, '2026-01-31', 'shipped'),
    (12, 8, '2026-02-03', 'returned'),
    (13, 1, '2026-02-10', 'shipped'),
    (14, 2, '2026-02-14', 'pending'),
    (15, 9, '2026-02-18', 'shipped'),
    (16, 4, '2026-02-22', 'pending'),
    (17, 11, '2026-02-26', 'shipped'),
    (18, 5, '2026-02-28', 'pending'),
    (19, 8, '2026-03-02', 'pending');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
    (1, 1, 2, 17.50),
    (2, 3, 1, 129.99),
    (3, 4, 1, 11.00), (3, 7, 1, 18.90),
    (4, 9, 3, 9.50),
    (5, 10, 1, 32.00),
    (6, 12, 1, 65.00),
    (7, 6, 1, 20.00), (7, 2, 1, 40.00),
    (8, 8, 1, 189.00),
    (9, 11, 1, 50.00),
    (10, 5, 2, 7.75),
    (11, 9, 1, 9.50), (11, 4, 2, 11.00),
    (12, 7, 1, 18.90),
    (13, 1, 1, 17.50), (13, 11, 1, 45.00),
    (14, 10, 1, 32.00),
    (15, 6, 2, 20.00),
    (16, 2, 1, 44.00), (16, 5, 1, 7.75),
    (17, 4, 3, 10.00),
    (18, 9, 1, 9.50),
    (19, 1, 1, 17.50);

INSERT INTO reviews (id, product_id, customer_id, rating, reviewed_at) VALUES
    (1, 1, 1, 5, '2025-11-05'),
    (2, 1, 9, 4, '2026-01-20'),
    (3, 6, 5, 5, '2026-01-10'),
    (4, 6, 9, 5, '2026-02-20'),
    (5, 8, 9, 4, '2026-01-15'),
    (6, 11, 4, 3, '2026-01-22'),
    (7, 11, 1, 5, '2026-02-12'),
    (8, 3, 8, 5, '2025-11-06'),
    (9, 3, 2, 4, '2025-12-01'),
    (10, 3, 6, 5, '2026-02-02'),
    (11, 9, 2, 2, '2025-11-20'),
    (12, 4, 4, 5, '2025-11-12'),
    (13, 12, 8, 4, '2025-12-03'),
    (14, 12, 3, 4, '2026-01-28'),
    (15, 7, 8, 3, '2026-02-05');

INSERT INTO staff (id, name, role, manager_id, hired_on) VALUES
    (1, 'Ines Roth', 'owner', NULL, '2010-01-01'),
    (2, 'Karl Mertens', 'manager', 1, '2012-05-20'),
    (3, 'Svenja Ott', 'supervisor', 2, '2016-09-01'),
    (4, 'Mara Schulz', 'cashier', 3, '2020-02-14'),
    (5, 'Leon Hart', 'cashier', 3, '2021-11-30'),
    (6, 'Yuki Mori', 'technician', 2, '2019-07-07'),
    (7, 'Ben Adler', 'trainee', 4, '2025-09-01'),
    (8, 'Eva Lind', 'manager', 1, '2014-03-03');
`;

export const byteShopLedger: Dataset = {
    id: "byte-shop-ledger",
    name: { en: "Byte Shop Ledger", de: "Byte Shop Kassenbuch" },
    schema,
    visible,
    hidden,
};
