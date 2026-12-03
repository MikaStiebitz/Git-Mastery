import { describe, expect, it } from "vitest";

import { CODE_ALPHABET, CODE_LENGTH, isValidCode, levelCatalog, normalizeCode, parseLevelRef } from "~/lib/classroom";
import { CLASS_LIMITS } from "~/lib/classroomApi";
import { STAGE_LEVELS } from "../../../../../worker/src/catalog";
import {
    CLASS_LIMITS as WORKER_CLASS_LIMITS,
    CODE_ALPHABET as WORKER_CODE_ALPHABET,
    CODE_LENGTH as WORKER_CODE_LENGTH,
    isKnownLevelRef,
    normalizeCode as workerNormalizeCode,
} from "../../../../../worker/src/classroom";

/**
 * A class's rules exist twice: in the Worker, which enforces them, and in the game, which explains
 * them before anyone presses a button. A copy that drifts tells a teacher "up to 120 levels" and
 * then refuses the 100th, or formats a join code the Worker will not read back.
 *
 * So the copies are compared here rather than trusted, in the same run that would otherwise ship
 * the drift.
 */

describe("the game and the Worker agree on classrooms", () => {
    it("draw join codes from the same alphabet, at the same length", () => {
        expect(CODE_ALPHABET).toBe(WORKER_CODE_ALPHABET);
        expect(CODE_LENGTH).toBe(WORKER_CODE_LENGTH);
    });

    it("explain the limits the Worker enforces", () => {
        expect({ ...CLASS_LIMITS }).toEqual({ ...WORKER_CLASS_LIMITS });
    });

    it("read a typed code the same way", () => {
        const typed = [
            "ABCDEFGH",
            "abcdefgh",
            "ABCD-EFGH",
            " abcd efgh ",
            "AB.CD/EF_GH",
            "ABCD\u2013EFGH",
            "ABCDEFG",
            "ABCDEFGHJ",
            "ABCDEFGI",
            "ABCDEFGO",
            "ABCDEFG0",
            "ABCDEFG1",
            "ABCDEFGL",
            "",
            "--------",
            "\uFF21\uFF22\uFF23\uFF24\uFF25\uFF26\uFF27\uFF28",
            "ABCDEFG\u0131",
            "abcd\u00DFefg",
        ];
        for (const input of typed) {
            const client = normalizeCode(input);
            expect(isValidCode(client) ? client : null, JSON.stringify(input)).toBe(workerNormalizeCode(input));
        }
    });

    it("know the same levels, so every level the picker offers can be saved", () => {
        const offered = levelCatalog().flatMap(course => course.stages.flatMap(stage => stage.levels.map(l => l.ref)));
        for (const ref of offered) expect(isKnownLevelRef(ref), ref).toBe(true);

        const known = Object.entries(STAGE_LEVELS).flatMap(([stage, levels]) => levels.map(n => `${stage}/${n}`));
        expect([...offered].sort()).toEqual([...known].sort());
    });

    it("refuse the same malformed refs", () => {
        for (const ref of ["Intro/1", "intro/01", "intro/0", "intro/99", "intro", "intro/1/", "__proto__/1", ""]) {
            expect(parseLevelRef(ref), ref).toBeNull();
            expect(isKnownLevelRef(ref), ref).toBe(false);
        }
    });
});
