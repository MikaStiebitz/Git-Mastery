/**
 * The SQL Mastery levels this Worker stores progress for.
 *
 * A copy of the ids in `apps/sql-mastery/src/content`, not an import: the Worker is deployed on its
 * own and bundles nothing from the apps. A parity test in the app
 * (`apps/sql-mastery/src/test/worker-catalog.test.ts`) fails the moment the two disagree, so a new
 * level is added here in the same change that adds it to the game.
 *
 * A level the game has and this list lacks is answered in `rejected` and not stored. The client
 * keeps it locally and sends it again, so deploying the Worker after the site loses nothing.
 */
export const SQL_LEVEL_IDS: readonly string[] = [
    // Beginner course (beginner)
    "select-all",
    "pick-columns",
    "calculate",
    "distinct",
    "where",
    "compare",
    "and-or",
    "in",
    "like",
    "null",
    "order-by",
    "multi-sort",
    "limit",
    "offset",
    "insert",
    "update",
    "delete",
    "create-table",
    // Advanced course (sql-advanced)
    "count-rows",
    "count-null",
    "sum-avg",
    "min-max",
    "group-by",
    "group-sum",
    "having",
    "group-month",
    "inner-join",
    "join-three",
    "left-join",
    "left-join-count",
    "join-revenue",
    "self-join",
    "case",
    "coalesce",
    "string-functions",
    "date-functions",
    "subquery-scalar",
    "subquery-in",
    "union",
    "insert-select",
    "update-subquery",
];
