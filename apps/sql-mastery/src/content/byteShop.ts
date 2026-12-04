import type { Dataset } from "./types";

/**
 * Byte Shop: a small shop for retro games and consoles, where the learner has just started.
 *
 * Every level of the beginner course starts from this data. The hidden variant has the same tables
 * with different rows, chosen to break answers that only fit what the learner can see:
 * - a fourth product category (`Merch`), so a hard-coded list of categories is incomplete;
 * - different sold-out products, cancelled orders and customers without an e-mail address;
 * - customer ids that do not follow alphabetical order, so `ORDER BY id` is not `ORDER BY name`;
 * - a customer without a city, so NULL shows up where a learner might not expect it.
 *
 * Both variants have a product with "Super" in the middle of its name, so `LIKE '%Super%'` is not
 * "starts with Super". One visible product has no release year, so the NULL lesson's example
 * (`released IS NULL`) finds a row.
 *
 * Prices are unique within each variant, so "sorted by price" has exactly one right order. Each
 * variant has one product at exactly 20.00, so "less than 20" and "up to 20" give different answers.
 * Names are invented; any resemblance to real products is accidental.
 */

const schema = `
CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    released INTEGER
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
    product_id INTEGER NOT NULL REFERENCES products (id),
    quantity INTEGER NOT NULL,
    ordered_at TEXT NOT NULL,
    status TEXT NOT NULL
);
`;

const visible = `
INSERT INTO products (id, name, category, price, stock, released) VALUES
    (1, 'Super Comet', 'Game', 29.99, 14, 1991),
    (2, 'Retro Box', 'Console', 149.00, 3, 1994),
    (3, 'Arcade Stick', 'Accessory', 59.50, 0, 2019),
    (4, 'Dungeon Dash', 'Game', 20.00, 22, 2012),
    (5, 'Pocket Glow', 'Console', 89.00, 0, 1989),
    (6, 'Kart Rally 64', 'Game', 34.50, 7, 1996),
    (7, 'Memory Card', 'Accessory', 9.99, 41, 2000),
    (8, 'Space Lords', 'Game', 14.99, 0, 1979),
    (9, 'Mini Cabinet', 'Console', 79.90, 5, 2019),
    (10, 'Pixel Puzzle', 'Game', 12.49, 18, 2008),
    (11, 'Wireless Pad', 'Accessory', 39.95, 11, 2017),
    (12, 'Super Sprout', 'Game', 24.00, 9, 2021),
    (13, 'Mega Super Kart', 'Game', 44.90, 6, NULL);

INSERT INTO customers (id, name, city, email, joined) VALUES
    (1, 'Anna Becker', 'Berlin', 'anna@example.com', '2023-02-11'),
    (2, 'Ben Okafor', 'Hamburg', NULL, '2023-05-30'),
    (3, 'Chiara Rossi', 'Munich', 'chiara@example.com', '2024-01-08'),
    (4, 'Deniz Kaya', 'Cologne', 'deniz@example.com', '2022-11-19'),
    (5, 'Emil Novak', 'Berlin', NULL, '2024-03-02'),
    (6, 'Fatima Haddad', 'Frankfurt', 'fatima@example.com', '2023-09-14'),
    (7, 'Gustav Lind', 'Hamburg', 'gustav@example.com', '2021-07-25'),
    (8, 'Hana Sato', 'Leipzig', NULL, '2024-06-17'),
    (9, 'Ivan Petrov', 'Munich', 'ivan@example.com', '2022-04-03'),
    (10, 'Jule Wagner', 'Berlin', 'jule@example.com', '2024-08-21'),
    (11, 'Karim Mansour', 'Dresden', 'karim@example.com', '2023-12-01'),
    (12, 'Lena Fischer', 'Stuttgart', 'lena@example.com', '2022-02-28');

INSERT INTO orders (id, customer_id, product_id, quantity, ordered_at, status) VALUES
    (1, 1, 4, 1, '2026-01-04', 'shipped'),
    (2, 3, 2, 1, '2026-01-06', 'shipped'),
    (3, 2, 7, 2, '2026-01-09', 'cancelled'),
    (4, 7, 1, 1, '2026-01-12', 'shipped'),
    (5, 5, 11, 1, '2026-01-15', 'shipped'),
    (6, 9, 6, 1, '2026-01-21', 'shipped'),
    (7, 1, 10, 3, '2026-01-28', 'shipped'),
    (8, 4, 9, 1, '2026-02-02', 'cancelled'),
    (9, 10, 12, 1, '2026-02-07', 'shipped'),
    (10, 6, 3, 1, '2026-02-11', 'pending'),
    (11, 11, 7, 4, '2026-02-16', 'shipped'),
    (12, 8, 1, 1, '2026-02-20', 'cancelled'),
    (13, 12, 8, 2, '2026-02-24', 'pending'),
    (14, 3, 11, 1, '2026-02-27', 'pending');
`;

const hidden = `
INSERT INTO products (id, name, category, price, stock, released) VALUES
    (1, 'Turbo Tanks', 'Game', 17.50, 6, 1987),
    (2, 'Super Lantern', 'Game', 44.00, 0, 2015),
    (3, 'Handheld Pro', 'Console', 129.99, 2, 2006),
    (4, 'Gamer Mug', 'Merch', 11.00, 30, 2020),
    (5, 'Link Cable', 'Accessory', 7.25, 0, 1998),
    (6, 'Castle Climb', 'Game', 20.00, 12, 1993),
    (7, 'Retro Tee', 'Merch', 18.90, 0, 2022),
    (8, 'Home Console X', 'Console', 199.00, 4, 2023),
    (9, 'Super Brawl', 'Game', 9.50, 15, 1995),
    (10, 'Charging Dock', 'Accessory', 32.00, 8, 2021),
    (11, 'Ultra Super Golf', 'Game', 27.50, 3, 2004);

INSERT INTO customers (id, name, city, email, joined) VALUES
    (1, 'Tom Berg', 'Munich', 'tom@example.com', '2022-03-14'),
    (2, 'Mara Schulz', 'Hamburg', NULL, '2023-08-02'),
    (3, 'Wim de Vries', 'Bonn', 'wim@example.com', '2021-10-30'),
    (4, 'Olga Ivanova', 'Bremen', 'olga@example.com', '2024-02-19'),
    (5, 'Rosa Diaz', 'Berlin', NULL, '2023-04-07'),
    (6, 'Noah Weber', 'Munich', 'noah@example.com', '2022-12-12'),
    (7, 'Uma Nair', 'Kiel', NULL, '2024-07-01'),
    (8, 'Paul Richter', NULL, 'paul@example.com', '2023-01-23'),
    (9, 'Vera Klein', 'Hamburg', 'vera@example.com', '2021-05-16'),
    (10, 'Quentin Morel', 'Berlin', 'quentin@example.com', '2024-09-09'),
    (11, 'Sami Yilmaz', 'Hanover', 'sami@example.com', '2022-06-25');

INSERT INTO orders (id, customer_id, product_id, quantity, ordered_at, status) VALUES
    (1, 4, 6, 1, '2026-01-03', 'shipped'),
    (2, 9, 3, 1, '2026-01-08', 'cancelled'),
    (3, 1, 9, 2, '2026-01-13', 'shipped'),
    (4, 6, 4, 1, '2026-01-19', 'pending'),
    (5, 2, 10, 1, '2026-01-26', 'cancelled'),
    (6, 10, 1, 1, '2026-02-01', 'cancelled'),
    (7, 5, 8, 1, '2026-02-06', 'shipped'),
    (8, 11, 2, 3, '2026-02-13', 'shipped'),
    (9, 3, 5, 1, '2026-02-18', 'cancelled'),
    (10, 7, 7, 2, '2026-02-25', 'pending');
`;

export const byteShop: Dataset = {
    id: "byte-shop",
    name: { en: "Byte Shop", de: "Byte Shop" },
    schema,
    visible,
    hidden,
};

/** The tables in the order the learner meets them. */
export const BYTE_SHOP_TABLES = ["products", "customers", "orders"] as const;
