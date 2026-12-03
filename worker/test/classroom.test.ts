import { describe, expect, it } from "vitest";

import { STAGE_LEVELS } from "../src/catalog";
import {
    CLASS_LIMITS,
    CODE_ALPHABET,
    CODE_LENGTH,
    DUE_MAX_MS,
    DUE_MIN_MS,
    MAX_CLASS_ID,
    cleanName,
    cleanNote,
    generateCode,
    isKnownLevelRef,
    normalizeCode,
    parseClassId,
    validateClassInput,
    type ClassInputResult,
} from "../src/classroom";

/**
 * The rules of a class, from the point of view of a teacher typing into a form and of someone
 * sending deliberate rubbish to the endpoints behind it. Both reach the same functions.
 */

describe("the join-code alphabet", () => {
    it("has 31 distinct characters and none that a projector makes ambiguous", () => {
        expect(CODE_ALPHABET).toHaveLength(31);
        expect(new Set(CODE_ALPHABET).size).toBe(31);
        for (const ambiguous of ["I", "L", "O", "0", "1"]) expect(CODE_ALPHABET).not.toContain(ambiguous);
        expect(CODE_ALPHABET).toMatch(/^[A-Z2-9]+$/);
    });

    it("makes codes of the length the client formats as ABCD-EFGH", () => {
        expect(CODE_LENGTH).toBe(8);
        expect(CLASS_LIMITS.codeLength).toBe(CODE_LENGTH);
    });
});

describe("reading a code someone typed", () => {
    it("accepts it in any case, with any separators", () => {
        for (const typed of ["ABCDEFGH", "abcdefgh", "ABCD-EFGH", " abcd efgh ", "AB.CD/EF_GH", "abcd\u2013efgh"]) {
            expect(normalizeCode(typed), typed).toBe("ABCDEFGH");
        }
    });

    it("refuses the characters the alphabet leaves out instead of guessing what was meant", () => {
        for (const typed of ["ABCDEFGI", "ABCDEFGL", "ABCDEFGO", "ABCDEFG0", "ABCDEFG1"]) {
            expect(normalizeCode(typed), typed).toBeNull();
        }
    });

    it("refuses a code of the wrong length", () => {
        expect(normalizeCode("ABCDEFG")).toBeNull();
        expect(normalizeCode("ABCDEFGHJ")).toBeNull();
        expect(normalizeCode("")).toBeNull();
        expect(normalizeCode("--------")).toBeNull();
    });

    it("refuses anything that is not a string, and absurdly long input", () => {
        for (const raw of [undefined, null, 12345678, ["ABCDEFGH"], { code: "ABCDEFGH" }]) {
            expect(normalizeCode(raw)).toBeNull();
        }
        expect(normalizeCode(`ABCDEFGH${" ".repeat(100)}`)).toBeNull();
    });

    it("does not let Unicode case mapping smuggle letters in", () => {
        // Fullwidth letters uppercase to fullwidth letters, which are then stripped, not mapped.
        expect(normalizeCode("\uFF41\uFF42\uFF43\uFF44\uFF45\uFF46\uFF47\uFF48")).toBeNull();
        // Dotless i uppercases to a plain I, which the alphabet does not have.
        expect(normalizeCode("ABCDEFG\u0131")).toBeNull();
    });
});

describe("drawing a fresh code", () => {
    it("draws CODE_LENGTH characters from the alphabet", () => {
        for (let i = 0; i < 200; i++) {
            const code = generateCode();
            expect(code).toHaveLength(CODE_LENGTH);
            expect(normalizeCode(code)).toBe(code);
        }
    });

    it("maps the 248 usable byte values evenly onto the alphabet and draws again for the rest", () => {
        // Each byte value in turn fills the first buffer; the second buffer, if one is needed, is
        // all zeros. Values 248..255 must be thrown away rather than folded onto the first eight
        // letters, so the 248 usable values land on each of the 31 letters exactly 8 times.
        const counts = new Map<string, number>();
        for (let value = 0; value < 256; value++) {
            let calls = 0;
            const code = generateCode(bytes => {
                calls += 1;
                return bytes.fill(calls === 1 ? value : 0);
            });
            if (value >= 248) {
                expect(calls, `byte ${value}`).toBe(2);
                expect(code).toBe(CODE_ALPHABET[0]!.repeat(CODE_LENGTH));
            } else {
                expect(calls, `byte ${value}`).toBe(1);
                expect(new Set(code).size).toBe(1);
                counts.set(code[0]!, (counts.get(code[0]!) ?? 0) + 1);
            }
        }
        expect(counts.size).toBe(31);
        expect(new Set(counts.values())).toEqual(new Set([8]));
    });

    it("spreads real draws evenly over the alphabet", () => {
        // 80,000 characters: 2,580.6 expected per letter, standard deviation about 50. A band of
        // +-300 is six deviations wide, so this fails on a real bias and not on bad luck.
        const counts = new Map<string, number>();
        for (let i = 0; i < 10_000; i++) {
            for (const ch of generateCode()) counts.set(ch, (counts.get(ch) ?? 0) + 1);
        }
        expect(counts.size).toBe(31);
        const expected = (10_000 * CODE_LENGTH) / 31;
        for (const [ch, n] of counts) expect(Math.abs(n - expected), ch).toBeLessThan(300);
    });
});

describe("class ids in a route", () => {
    it("accepts plain positive integers up to 2^31", () => {
        expect(parseClassId("1")).toBe(1);
        expect(parseClassId("42")).toBe(42);
        expect(parseClassId(String(MAX_CLASS_ID))).toBe(2 ** 31);
    });

    it("refuses every other spelling, so one class has one URL", () => {
        for (const segment of ["0", "01", "-1", "+1", "1.0", "1e3", "0x10", " 1", "1 ", "", "abc", "\u0661"]) {
            expect(parseClassId(segment), segment).toBeNull();
        }
    });

    it("refuses ids beyond 2^31", () => {
        expect(parseClassId(String(MAX_CLASS_ID + 1))).toBeNull();
        expect(parseClassId("99999999999")).toBeNull();
        expect(parseClassId("9".repeat(400))).toBeNull();
    });
});

describe("level refs", () => {
    it("knows every level of the catalog in the ledger's spelling", () => {
        for (const [stage, levels] of Object.entries(STAGE_LEVELS)) {
            for (const level of levels) expect(isKnownLevelRef(`${stage}/${level}`)).toBe(true);
        }
    });

    it("refuses other spellings of a real level, and levels that do not exist", () => {
        for (const ref of ["Intro/1", "intro/01", "intro/1/", "intro:1", "intro/0", "intro/99", "nowhere/1", ""]) {
            expect(isKnownLevelRef(ref), ref).toBe(false);
        }
    });

    it("cannot be pointed at Object.prototype", () => {
        expect(isKnownLevelRef("__proto__/1")).toBe(false);
        expect(isKnownLevelRef("constructor/1")).toBe(false);
    });
});

const ok = (result: ClassInputResult) => {
    if (!result.ok) throw new Error(`expected ok, got ${result.error}`);
    return result.patch;
};
const error = (result: ClassInputResult) => (result.ok ? "ok" : result.error);

describe("a class name", () => {
    const name = (value: unknown) => validateClassInput({ name: value }, "update");

    it("is trimmed and keeps single spaces between words", () => {
        expect(ok(name("  Git   7b  ")).name).toBe("Git 7b");
    });

    it("turns tabs, newlines and unusual spaces into one space instead of gluing words", () => {
        expect(cleanName("Git\t7b")).toBe("Git 7b");
        expect(cleanName("Git\n\n7b")).toBe("Git 7b");
        expect(cleanName("Git\u00A07b\u30007c")).toBe("Git 7b 7c");
    });

    it("is stored composed, so the same name typed on two systems is the same string", () => {
        expect(ok(name("Cafe\u0301")).name).toBe("Caf\u00E9");
    });

    it("loses control characters, bidi overrides and zero-width spaces", () => {
        expect(cleanName("Git\u0007 Kurs")).toBe("Git Kurs");
        expect(cleanName("Git \u202Eevil\u202C Kurs")).toBe("Git evil Kurs");
        expect(cleanName("Git\u200B\u2060 Kurs\uFEFF")).toBe("Git Kurs");
        expect(cleanName("a \u200B b")).toBe("a b");
    });

    it("loses unpaired surrogates, which cannot be stored", () => {
        expect(cleanName("Git \uD800Kurs")).toBe("Git Kurs");
    });

    it("keeps the joiners that Persian words and emoji need", () => {
        const persian = "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0645"; // "mi-khaham", with a ZWNJ
        expect(ok(name(persian)).name).toBe(persian);
        const teacher = "\u{1F469}\u200D\u{1F3EB} Klasse 7";
        expect(ok(name(teacher)).name).toBe(teacher);
    });

    it("counts characters as a reader does, so 60 emoji fit and 61 letters do not", () => {
        expect(ok(name("a".repeat(60))).name).toHaveLength(60);
        expect(error(name("a".repeat(61)))).toBe("invalid_name");
        expect(ok(name("\u{1F600}".repeat(60))).name).toBe("\u{1F600}".repeat(60));
        expect(error(name("\u{1F600}".repeat(61)))).toBe("invalid_name");
    });

    it("measures length after cleaning, so surrounding spaces do not count", () => {
        expect(ok(name(`   ${"a".repeat(60)}   `)).name).toBe("a".repeat(60));
    });

    it("must leave something to read", () => {
        for (const empty of ["", "   ", "\t\n", "\u200B", "\u200D", "\u200C \u200D", "\u0007"]) {
            expect(error(name(empty)), JSON.stringify(empty)).toBe("invalid_name");
        }
    });

    it("is required for a new class and optional for a change", () => {
        expect(error(validateClassInput({}, "create"))).toBe("invalid_name");
        expect(ok(validateClassInput({}, "update"))).toEqual({});
    });

    it("must be a string", () => {
        for (const value of [null, 7, true, ["Git"], { name: "Git" }]) {
            expect(error(name(value)), JSON.stringify(value)).toBe("malformed");
        }
    });
});

describe("a note for students", () => {
    const note = (value: unknown) => validateClassInput({ note: value }, "update");

    it("may be empty", () => {
        expect(ok(note("")).note).toBe("");
        expect(ok(note("  \n\n ")).note).toBe("");
    });

    it("keeps line breaks, but no more than one blank line in a row", () => {
        expect(cleanNote("Hallo\n\n\n\nbis Freitag")).toBe("Hallo\n\nbis Freitag");
        expect(cleanNote("Hallo\n \n \n \nbis Freitag")).toBe("Hallo\n\nbis Freitag");
        expect(cleanNote("eins\nzwei")).toBe("eins\nzwei");
    });

    it("reads Windows and old Mac line endings as newlines", () => {
        expect(cleanNote("eins\r\nzwei\rdrei")).toBe("eins\nzwei\ndrei");
        expect(cleanNote("eins\u2028zwei")).toBe("eins\nzwei");
    });

    it("drops control and format characters other than the newline, and keeps the joiners", () => {
        expect(cleanNote("a\u0000b\u0007c\u202Ed")).toBe("abcd");
        expect(cleanNote("a\tb")).toBe("a b");
        expect(cleanNote("\u0645\u06CC\u200C\u0631\u0648\u06CC\u0645")).toBe(
            "\u0645\u06CC\u200C\u0631\u0648\u06CC\u0645",
        );
    });

    it("drops trailing spaces on a line and trims the whole", () => {
        expect(cleanNote("  eins   \nzwei  ")).toBe("eins\nzwei");
    });

    it("allows 500 characters and refuses 501", () => {
        expect(ok(note("x".repeat(500))).note).toHaveLength(500);
        expect(error(note("x".repeat(501)))).toBe("invalid_note");
        expect(ok(note("\u{1F4DA}".repeat(500))).note).toBe("\u{1F4DA}".repeat(500));
    });

    it("must be a string", () => {
        expect(error(note(null))).toBe("malformed");
        expect(error(note(5))).toBe("malformed");
    });
});

describe("a level list", () => {
    const levels = (value: unknown) => validateClassInput({ levels: value }, "update");

    it("keeps the teacher's order, mixed from any stage", () => {
        expect(ok(levels(["teamwork/2", "intro/3", "rebase/5"])).levels).toEqual(["teamwork/2", "intro/3", "rebase/5"]);
    });

    it("drops repeats, keeping each level where it first appeared", () => {
        expect(ok(levels(["intro/2", "files/1", "intro/2", "intro/1", "files/1"])).levels).toEqual([
            "intro/2",
            "files/1",
            "intro/1",
        ]);
    });

    it("may be empty", () => {
        expect(ok(levels([])).levels).toEqual([]);
    });

    it("refuses a level the catalog does not have, or a ref spelled any other way", () => {
        for (const ref of ["intro/99", "Intro/1", "intro/01", "intro", "nowhere/1", "__proto__/1"]) {
            expect(error(levels(["intro/1", ref])), ref).toBe("unknown_level");
        }
    });

    it("allows 120 entries and refuses 121, counting as sent", () => {
        expect(ok(levels(Array.from({ length: 120 }, () => "intro/1"))).levels).toEqual(["intro/1"]);
        expect(error(levels(Array.from({ length: 121 }, () => "intro/1")))).toBe("too_many_levels");
    });

    it("must be an array of strings", () => {
        for (const value of ["intro/1", { 0: "intro/1" }, null, ["intro/1", 2], [["intro/1"]]]) {
            expect(error(levels(value)), JSON.stringify(value)).toBe("malformed");
        }
    });
});

describe("switches", () => {
    const SWITCHES = ["sequential", "joinOpen", "graphVisible", "graphInteractive", "visualMode"] as const;

    it("are booleans and nothing that merely looks like one", () => {
        expect(
            ok(
                validateClassInput(
                    {
                        sequential: true,
                        joinOpen: false,
                        graphVisible: false,
                        graphInteractive: true,
                        visualMode: false,
                    },
                    "update",
                ),
            ),
        ).toEqual({
            sequential: true,
            joinOpen: false,
            graphVisible: false,
            graphInteractive: true,
            visualMode: false,
        });
        for (const value of ["true", "false", 1, 0, null, {}]) {
            for (const key of SWITCHES) {
                expect(error(validateClassInput({ [key]: value }, "update")), `${key}: ${String(value)}`).toBe(
                    "malformed",
                );
            }
        }
    });

    it("can each be changed alone", () => {
        for (const key of SWITCHES) {
            expect(ok(validateClassInput({ [key]: false }, "update"))).toEqual({ [key]: false });
            expect(ok(validateClassInput({ [key]: true }, "update"))).toEqual({ [key]: true });
        }
    });

    it("keep graph interaction as set while the graph is hidden, so showing it again restores it", () => {
        expect(ok(validateClassInput({ graphVisible: false, graphInteractive: true }, "update"))).toEqual({
            graphVisible: false,
            graphInteractive: true,
        });
    });

    it("are left out of a new class unless sent, so the defaults apply", () => {
        const patch = ok(validateClassInput({ name: "Git" }, "create"));
        expect(patch.graphVisible).toBeUndefined();
        expect(patch.graphInteractive).toBeUndefined();
        expect(patch.visualMode).toBeUndefined();
    });
});

describe("a deadline", () => {
    const due = (value: unknown) => validateClassInput({ dueAt: value }, "update");

    it("is stored as unix seconds", () => {
        expect(ok(due("2027-03-07T12:00:00.000Z")).dueAt).toBe(Date.UTC(2027, 2, 7, 12) / 1000);
        expect(ok(due("2027-03-07T12:00:00.999Z")).dueAt).toBe(Date.UTC(2027, 2, 7, 12) / 1000);
    });

    it("is removed with null, which is stored as 0", () => {
        expect(ok(due(null)).dueAt).toBe(0);
    });

    it("is accepted from 2020-01-01 through 2100-01-01 and refused outside", () => {
        expect(ok(due(new Date(DUE_MIN_MS).toISOString())).dueAt).toBe(DUE_MIN_MS / 1000);
        expect(ok(due(new Date(DUE_MAX_MS).toISOString())).dueAt).toBe(DUE_MAX_MS / 1000);
        expect(error(due(new Date(DUE_MIN_MS - 1000).toISOString()))).toBe("invalid_due");
        expect(error(due(new Date(DUE_MAX_MS + 1000).toISOString()))).toBe("invalid_due");
        expect(error(due("1970-01-01T00:00:00.000Z"))).toBe("invalid_due");
    });

    it("must be a date", () => {
        for (const value of ["", "tomorrow", "2027-13-45", `2027-03-07T12:00:00.000Z${" ".repeat(40)}`]) {
            expect(error(due(value)), value).toBe("invalid_due");
        }
    });

    it("must be a string or null", () => {
        expect(error(due(1_800_000_000))).toBe("malformed");
        expect(error(due({}))).toBe("malformed");
    });
});

describe("a whole request body", () => {
    it("must be an object", () => {
        for (const raw of [undefined, null, "name", 5, [], [{ name: "Git" }]]) {
            expect(error(validateClassInput(raw, "create")), JSON.stringify(raw)).toBe("malformed");
        }
    });

    it("ignores fields it does not know", () => {
        expect(ok(validateClassInput({ name: "Git", owner_id: 1, code: "AAAAAAAA" }, "create"))).toEqual({
            name: "Git",
        });
    });

    it("reports a wrong type before any wrong content, whichever field comes first", () => {
        expect(error(validateClassInput({ name: "", sequential: "yes" }, "create"))).toBe("malformed");
        expect(error(validateClassInput({ name: "Git", levels: ["nowhere/1"], dueAt: 5 }, "create"))).toBe("malformed");
    });

    it("checks content in the order the settings form shows it", () => {
        expect(error(validateClassInput({ name: "", note: "x".repeat(501) }, "create"))).toBe("invalid_name");
        expect(error(validateClassInput({ name: "Git", note: "x".repeat(501), dueAt: "never" }, "create"))).toBe(
            "invalid_note",
        );
    });

    it("returns only the fields that were sent", () => {
        expect(ok(validateClassInput({ note: "Bis Freitag" }, "update"))).toEqual({ note: "Bis Freitag" });
    });

    it("cannot be poisoned through __proto__", () => {
        const raw = JSON.parse('{"name":"Git","__proto__":{"sequential":true}}') as unknown;
        const patch = ok(validateClassInput(raw, "create"));
        expect(patch).toEqual({ name: "Git" });
        expect(patch.sequential).toBeUndefined();
    });
});
