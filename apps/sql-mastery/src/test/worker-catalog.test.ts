// @vitest-environment node
import { describe, expect, it } from "vitest";

import { ALL_LEVELS } from "~/content";

import { SQL_LEVEL_IDS } from "../../../../worker/src/catalogs/sql";

/**
 * The account Worker stores progress only for the level ids it was given (`worker/src/catalogs/sql.ts`),
 * and answers any other id as rejected. A level added here but not there would never reach the
 * learner's other devices, so the two lists must stay the same.
 */
describe("the account Worker's SQL catalog", () => {
    it("names exactly the game's levels", () => {
        const gameIds = ALL_LEVELS.map(entry => entry.level.id);
        expect([...SQL_LEVEL_IDS].sort()).toEqual([...gameIds].sort());
    });

    it("lists each level once", () => {
        expect(new Set(SQL_LEVEL_IDS).size).toBe(SQL_LEVEL_IDS.length);
    });
});
