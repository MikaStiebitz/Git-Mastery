/**
 * The geometry of the ER diagrams: where each table box sits, where a relationship line starts and
 * ends, and the crow's foot symbols at its ends. Everything is fixed in SVG user units, so the
 * diagrams are static pictures that scale with their frame and never measure the page at runtime.
 *
 * Diagrams are pictures, not text flow: they are always drawn left to right (the page pins them with
 * dir="ltr"), so "left" and "right" here are the picture's own sides.
 */

import { EXACTLY_ONE, ZERO_OR_MANY, type End } from "./cardinality";

export type KeyMark = "pk" | "fk" | null;

export interface ErColumn {
    name: string;
    type: "INTEGER" | "TEXT" | "REAL";
    key: KeyMark;
}

export interface ErEntity {
    name: string;
    columns: ErColumn[];
}

/** The Byte Shop's three tables, column for column as in content/byteShop.ts. */
export const BYTE_SHOP_ENTITIES: Record<"customers" | "orders" | "products", ErEntity> = {
    customers: {
        name: "customers",
        columns: [
            { name: "id", type: "INTEGER", key: "pk" },
            { name: "name", type: "TEXT", key: null },
            { name: "city", type: "TEXT", key: null },
            { name: "email", type: "TEXT", key: null },
            { name: "joined", type: "TEXT", key: null },
        ],
    },
    orders: {
        name: "orders",
        columns: [
            { name: "id", type: "INTEGER", key: "pk" },
            { name: "customer_id", type: "INTEGER", key: "fk" },
            { name: "product_id", type: "INTEGER", key: "fk" },
            { name: "quantity", type: "INTEGER", key: null },
            { name: "ordered_at", type: "TEXT", key: null },
            { name: "status", type: "TEXT", key: null },
        ],
    },
    products: {
        name: "products",
        columns: [
            { name: "id", type: "INTEGER", key: "pk" },
            { name: "name", type: "TEXT", key: null },
            { name: "category", type: "TEXT", key: null },
            { name: "price", type: "REAL", key: null },
            { name: "stock", type: "INTEGER", key: null },
            { name: "released", type: "INTEGER", key: null },
        ],
    },
};

export type EntityName = keyof typeof BYTE_SHOP_ENTITIES;

/** Header and attribute row heights of a table box. */
export const HEAD_HEIGHT = 40;
export const ROW_HEIGHT = 28;

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

export const entityHeight = (entity: ErEntity) => HEAD_HEIGHT + entity.columns.length * ROW_HEIGHT;

/** A point on a box's edge, with the direction the line leaves it in (-1 to the left, 1 to the right). */
export interface Anchor {
    x: number;
    y: number;
    dx: -1 | 1;
}

export type Side = "left" | "right";

/** Where a line meets a box: on its left or right edge, at height `y`. */
export function edgeAnchor(box: Box, side: Side, y: number): Anchor {
    return side === "left" ? { x: box.x, y, dx: -1 } : { x: box.x + box.width, y, dx: 1 };
}

/** The vertical middle of a column's row inside a table box. */
export function columnY(box: Box, entity: ErEntity, column: string): number {
    const index = entity.columns.findIndex(c => c.name === column);
    if (index < 0) throw new Error(`${entity.name} has no column ${column}`);
    return box.y + HEAD_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2;
}

/**
 * An orthogonal line between two anchors. Facing anchors meet in the middle of the gap; anchors on
 * the same side run through a gutter at `gutterX` (used when the boxes are stacked).
 */
export function connectorPath(
    from: Anchor,
    to: Anchor,
    gutterX?: number,
): { d: string; mid: { x: number; y: number } } {
    const midY = (from.y + to.y) / 2;
    if (from.dx !== to.dx) {
        const midX = (from.x + to.x) / 2;
        return { d: `M${from.x},${from.y}H${midX}V${to.y}H${to.x}`, mid: { x: midX, y: midY } };
    }
    const x = gutterX ?? (from.dx < 0 ? Math.min(from.x, to.x) - 24 : Math.max(from.x, to.x) + 24);
    return { d: `M${from.x},${from.y}H${x}V${to.y}H${to.x}`, mid: { x, y: midY } };
}

/** Distances from the box edge, along the line, of the parts of a crow's foot end. */
export const GLYPH = {
    /** Half the spread of the foot's toes at the box edge. */
    toe: 7,
    /** Where the toes meet. */
    apex: 14,
    /** The bar for "at most one". */
    maxBar: 9,
    /** The bar or circle for the minimum, behind a foot or behind a bar. */
    minAfterFoot: 21,
    minAfterBar: 17,
    circle: 5,
} as const;

/**
 * The symbols at one end of a line, crow's foot style. Next to the box sits the maximum (a bar for
 * one, the foot for many), further out the minimum (a bar for one, a circle for zero).
 */
export function endGlyph(at: Anchor, end: End): { d: string; circle?: { cx: number; cy: number; r: number } } {
    const along = (distance: number) => at.x + at.dx * distance;
    const bar = (distance: number) => `M${along(distance)},${at.y - GLYPH.toe}V${at.y + GLYPH.toe}`;
    let d: string;
    if (end.max === "many") {
        const apex = along(GLYPH.apex);
        d = `M${apex},${at.y}L${at.x},${at.y - GLYPH.toe}M${apex},${at.y}L${at.x},${at.y}M${apex},${at.y}L${at.x},${at.y + GLYPH.toe}`;
    } else {
        d = bar(GLYPH.maxBar);
    }
    const minDistance = end.max === "many" ? GLYPH.minAfterFoot : GLYPH.minAfterBar;
    if (end.min === 1) return { d: `${d}${bar(minDistance)}` };
    return { d, circle: { cx: along(minDistance + GLYPH.circle - 2), cy: at.y, r: GLYPH.circle } };
}

/** Where the short label ("1", "n") of an end goes: just past the symbols, above the line. */
export function labelPoint(at: Anchor): { x: number; y: number } {
    return { x: at.x + at.dx * 14, y: at.y - 9 };
}

// ── The Byte Shop diagram ────────────────────────────────────────────────────

export interface Relationship {
    id: "customer-orders" | "product-orders";
    /** The "one" side: the table whose primary key is referenced. */
    one: { entity: EntityName; column: string; end: End };
    /** The "many" side: the table with the foreign key. */
    many: { entity: EntityName; column: string; end: End };
}

/**
 * Both foreign keys of orders. Each order has exactly one customer and one product (the columns are
 * NOT NULL); a customer or a product can have no order at all, or many.
 */
export const BYTE_SHOP_RELATIONSHIPS: readonly Relationship[] = [
    {
        id: "customer-orders",
        one: { entity: "customers", column: "id", end: EXACTLY_ONE },
        many: { entity: "orders", column: "customer_id", end: ZERO_OR_MANY },
    },
    {
        id: "product-orders",
        one: { entity: "products", column: "id", end: EXACTLY_ONE },
        many: { entity: "orders", column: "product_id", end: ZERO_OR_MANY },
    },
];

export interface Route {
    oneSide: Side;
    manySide: Side;
    gutterX?: number;
}

/**
 * Where the boxes of a diagram sit. A layout can draw only some of the tables (the home page's phone
 * picture shows two); a relationship is drawn when both its tables are in the picture and it has a
 * route.
 */
export interface ErLayout<E extends EntityName = EntityName> {
    width: number;
    height: number;
    boxes: Record<E, Box>;
    /** Which side of each box a relationship's line uses, and the gutter for stacked boxes. */
    routes: Partial<Record<Relationship["id"], Route>>;
}

const box = (entity: EntityName, x: number, y: number, width: number): Box => ({
    x,
    y,
    width,
    height: entityHeight(BYTE_SHOP_ENTITIES[entity]),
});

/**
 * Side by side, for wide frames: customers, orders, products. The boxes are staggered so that each
 * primary key row lines up with the foreign key row it is linked to, and every line runs straight.
 */
export const WIDE_LAYOUT: ErLayout = {
    width: 828,
    height: 288,
    boxes: {
        customers: box("customers", 4, 40, 220),
        orders: box("orders", 304, 12, 220),
        products: box("products", 604, 68, 220),
    },
    routes: {
        "customer-orders": { oneSide: "right", manySide: "left" },
        "product-orders": { oneSide: "left", manySide: "right" },
    },
};

/** Stacked, for phones: the lines run down the gutters on either side. */
export const NARROW_LAYOUT: ErLayout = {
    width: 336,
    height: 708,
    boxes: {
        customers: box("customers", 56, 8, 224),
        orders: box("orders", 56, 236, 224),
        products: box("products", 56, 492, 224),
    },
    routes: {
        "customer-orders": { oneSide: "left", manySide: "left", gutterX: 20 },
        "product-orders": { oneSide: "right", manySide: "right", gutterX: 316 },
    },
};

export interface DrawnRelationship {
    relationship: Relationship;
    one: Anchor;
    many: Anchor;
    path: string;
    mid: { x: number; y: number };
}

/** Every relationship line of a layout, with its anchors and path. */
export function drawRelationships<E extends EntityName>(layout: ErLayout<E>): DrawnRelationship[] {
    const boxes: Partial<Record<EntityName, Box>> = layout.boxes;
    return BYTE_SHOP_RELATIONSHIPS.flatMap(relationship => {
        const route = layout.routes[relationship.id];
        const oneBox = boxes[relationship.one.entity];
        const manyBox = boxes[relationship.many.entity];
        if (!route || !oneBox || !manyBox) return [];
        const anchorOf = (target: Box, side: Side, ref: Relationship["one"]) =>
            edgeAnchor(target, side, columnY(target, BYTE_SHOP_ENTITIES[ref.entity], ref.column));
        const one = anchorOf(oneBox, route.oneSide, relationship.one);
        const many = anchorOf(manyBox, route.manySide, relationship.many);
        const { d, mid } = connectorPath(one, many, route.gutterX);
        return [{ relationship, one, many, path: d, mid }];
    });
}

// ── The home page's picture ──────────────────────────────────────────────────

/**
 * For the title screen: customers above products on the left, orders between them on the right, so
 * both foreign keys run into orders from the same side. Each line has its own stretch of the shared
 * middle column, so they never overlap.
 */
export const HERO_LAYOUT: ErLayout = {
    width: 532,
    height: 424,
    boxes: {
        customers: box("customers", 4, 4, 224),
        orders: box("orders", 304, 100, 224),
        products: box("products", 4, 212, 224),
    },
    routes: {
        "customer-orders": { oneSide: "right", manySide: "left" },
        "product-orders": { oneSide: "right", manySide: "left" },
    },
};

/** On a phone, two tables stacked with one line down the start gutter: products and their orders. */
export const HERO_NARROW_LAYOUT: ErLayout<"products" | "orders"> = {
    width: 336,
    height: 452,
    boxes: {
        products: box("products", 48, 4, 280),
        orders: box("orders", 48, 240, 280),
    },
    routes: {
        "product-orders": { oneSide: "left", manySide: "left", gutterX: 12 },
    },
};
