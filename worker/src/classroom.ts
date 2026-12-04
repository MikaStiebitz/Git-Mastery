/**
 * The rules of a class, with no database and no Worker globals.
 *
 * Join codes, limits and the validation of a teacher's settings live here so they can be tested
 * on their own, and so the game's test suite can import this file and check that the limits the UI
 * explains are the limits this Worker enforces
 * (`apps/git-mastery/src/test/worker/classroom-parity.test.ts`).
 *
 * The Worker is the authority on every rule here. The client validates too, but only to explain;
 * anything that reaches the database has passed through this file first.
 */

import { isKnownLevel } from "./catalog";

/** No I, L, O, 0 or 1: nothing a student can misread off a projector. Mirrored by the client. */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

/**
 * Upper bounds, in the shape the client's `CLASS_LIMITS` has, so the parity test can compare them
 * whole.
 *
 * The caps are about the free plan, not pedagogy. A dashboard load reads each member's rows for the
 * class's levels, so members x cleared class levels is what a teacher's refresh costs. The largest
 * class these allow (200 students, every level in the game, all cleared) measured about 34,000
 * rows read per load in local D1: under 1% of the daily 5M, but not something to poll. The
 * per-teacher and per-student caps bound what one account can make the database hold.
 */
export const CLASS_LIMITS = Object.freeze({
    nameMax: 60,
    noteMax: 500,
    levelsMax: 120,
    classesPerTeacher: 30,
    membersPerClass: 200,
    classesPerStudent: 20,
    codeLength: CODE_LENGTH,
});

/** Attempts at drawing a code nobody holds before giving up with a 500. */
export const CODE_ATTEMPTS = 5;

/** Class ids are positive integers no larger than this. Anything else is not a route. */
export const MAX_CLASS_ID = 2 ** 31;

// ── Join codes ───────────────────────────────────────────────────────────────

/** Longer than any honest paste of a code with separators, short enough that nothing is costly. */
const MAX_CODE_INPUT = 64;

/**
 * What a person typed, reduced to a code, or `null` when it cannot be one.
 *
 * The same reduction as the client's `normalizeCode` (uppercase, keep only A-Z and 0-9), so
 * "abcd-efgh", "ABCD EFGH" and "ABCDEFGH" are one code. Characters outside the alphabet are refused
 * rather than mapped (an O is not quietly read as a 0): a code that was misread is better reported
 * as invalid than matched to someone else's class.
 */
export function normalizeCode(raw: unknown): string | null {
    if (typeof raw !== "string" || raw.length > MAX_CODE_INPUT) return null;
    const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== CODE_LENGTH) return null;
    for (const ch of code) {
        if (!CODE_ALPHABET.includes(ch)) return null;
    }
    return code;
}

/** Fills a buffer with random bytes. The default is the platform CSPRNG; tests pass their own. */
export type RandomBytes = (bytes: Uint8Array) => Uint8Array;

const cryptoRandom: RandomBytes = bytes => crypto.getRandomValues(bytes);

/**
 * The largest multiple of the alphabet's length that fits in a byte: 248 for 31 letters.
 *
 * Bytes at or above it are thrown away. Taking every byte modulo 31 instead would give the first
 * eight letters (256 - 248) one extra chance in 256 each, which is small but is exactly the kind of
 * bias that has no reason to exist.
 */
const UNBIASED_LIMIT = 256 - (256 % CODE_ALPHABET.length);

/** A fresh join code: CODE_LENGTH letters drawn uniformly from the alphabet. */
export function generateCode(random: RandomBytes = cryptoRandom): string {
    let code = "";
    while (code.length < CODE_LENGTH) {
        // Twice what is needed, so one draw almost always suffices: 8 of 256 values are rejected.
        for (const byte of random(new Uint8Array(CODE_LENGTH * 2))) {
            if (byte >= UNBIASED_LIMIT) continue;
            code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
            if (code.length === CODE_LENGTH) break;
        }
    }
    return code;
}

// ── Class ids ────────────────────────────────────────────────────────────────

/**
 * The `:id` segment of a class route, or `null` when it is not one.
 *
 * Digits only, no leading zero, no sign, no exponent: "01", "1e3" and "+1" are not ids, so one
 * class cannot be reached under several spellings. The upper bound keeps the value inside what
 * D1 binds as an ordinary integer.
 */
export function parseClassId(segment: string): number | null {
    if (!/^[1-9][0-9]{0,9}$/.test(segment)) return null;
    const id = Number(segment);
    return id <= MAX_CLASS_ID ? id : null;
}

// ── Level refs ───────────────────────────────────────────────────────────────

/** "intro/3": the lowercase stage id and the level, as `events.subject` spells it. */
const LEVEL_REF = /^([a-z][a-z0-9-]{0,63})\/([1-9][0-9]{0,2})$/;

/** A ref this Worker's catalog knows. Uppercase stages and leading zeros are not refs. */
export function isKnownLevelRef(ref: string): boolean {
    const match = LEVEL_REF.exec(ref);
    return match !== null && isKnownLevel(match[1]!, Number(match[2]));
}

// ── Settings ─────────────────────────────────────────────────────────────────

/** A validated change to a class. Absent fields are left as they are. */
export interface ClassPatch {
    name?: string;
    note?: string;
    levels?: string[];
    sequential?: boolean;
    joinOpen?: boolean;
    /** Unix seconds; 0 removes the deadline. */
    dueAt?: number;
    graphVisible?: boolean;
    graphInteractive?: boolean;
    visualMode?: boolean;
}

export type ClassInputError =
    | "malformed"
    | "invalid_name"
    | "invalid_note"
    | "invalid_due"
    | "unknown_level"
    | "too_many_levels";

export type ClassInputResult = { ok: true; patch: ClassPatch } | { ok: false; error: ClassInputError };

/** Earliest and latest deadline a class may have, as epoch milliseconds (both inclusive). */
export const DUE_MIN_MS = Date.UTC(2020, 0, 1);
export const DUE_MAX_MS = Date.UTC(2100, 0, 1);

/**
 * Zero-width non-joiner and joiner. Format characters like the rest of `\p{Cf}`, but they carry
 * meaning: Persian and the Indic scripts use them inside ordinary words, and an emoji built from
 * several (the teacher emoji is a person, a joiner and a school) is held together by one. Removing
 * them would misspell a Farsi class name and split a teacher's emoji in two, so they are the two
 * format characters that are kept.
 */
const KEPT_FORMAT = "\u200C\u200D";

/**
 * Invisible characters with no business in a name: controls, unpaired surrogates (which cannot be
 * stored as UTF-8), and format characters such as bidi overrides, which can turn the sentence a
 * name is shown in back to front.
 */
const INVISIBLE = new RegExp(`(?![${KEPT_FORMAT}])[\\p{Cc}\\p{Cf}\\p{Cs}]`, "gu");

/** The same set, except the newline a note is allowed to keep. */
const INVISIBLE_EXCEPT_NEWLINE = new RegExp(`(?![\\n${KEPT_FORMAT}])[\\p{Cc}\\p{Cf}\\p{Cs}]`, "gu");

/** Something a reader can see: not only whitespace and joiners. */
const VISIBLE = new RegExp(`[^\\s${KEPT_FORMAT}]`, "u");

/** Length as a reader counts it: an emoji or an accented letter is one, not two UTF-16 units. */
function codePoints(text: string): number {
    return [...text].length;
}

/**
 * A class name as it will be stored: NFC, one line, single spaces, no invisible characters.
 *
 * Whitespace of every kind (tabs, newlines, no-break and ideographic spaces) becomes one space
 * before the invisible characters are removed, so "7b\tGit" reads "7b Git" rather than "7bGit".
 */
export function cleanName(raw: string): string {
    return raw.normalize("NFC").replace(/\s+/gu, " ").replace(INVISIBLE, "").replace(/ {2,}/g, " ").trim();
}

/**
 * A note as it will be stored: NFC, Unix newlines, at most one blank line in a row, no invisible
 * characters, no trailing spaces on a line.
 */
export function cleanNote(raw: string): string {
    return raw
        .normalize("NFC")
        .replace(/\r\n?|[\u2028\u2029]/g, "\n")
        .replace(/\t/g, " ")
        .replace(INVISIBLE_EXCEPT_NEWLINE, "")
        .replace(/[^\S\n]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/**
 * The same guard as in `validate.ts`, repeated rather than imported: `validate.ts` brings the
 * Worker's `Env` types with it, which name D1 and rate-limit bindings the game's test suite has
 * never heard of, and this file has to type-check there too.
 */
function isPlainRecord(value: unknown): value is Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value) as unknown;
    return proto === Object.prototype || proto === null;
}

/**
 * Validate a teacher's settings, for a new class (`create`) or a change to one (`update`).
 *
 * Two passes, on purpose. The first checks only types, so a client that sends a number where a
 * string belongs hears `malformed` whatever else is wrong: that is a bug to fix, not a sentence to
 * show a teacher. The second checks content, in the order the settings form shows its fields.
 *
 * Unknown fields are ignored, so an older Worker and a newer client can still talk.
 *
 * `isKnownLevel` decides which level refs a class may hold. It defaults to Git's catalog; a class
 * of another app passes that app's (see `findClassApp` in `apps.ts`, which this file must not
 * import, for the reason given above `isPlainRecord`).
 */
export function validateClassInput(
    raw: unknown,
    mode: "create" | "update",
    isKnownLevel: (ref: string) => boolean = isKnownLevelRef,
): ClassInputResult {
    if (!isPlainRecord(raw)) return { ok: false, error: "malformed" };
    const { name, note, levels, sequential, joinOpen, dueAt, graphVisible, graphInteractive, visualMode } = raw;

    const wrongType =
        (name !== undefined && typeof name !== "string") ||
        (note !== undefined && typeof note !== "string") ||
        (levels !== undefined && (!Array.isArray(levels) || levels.some(ref => typeof ref !== "string"))) ||
        (sequential !== undefined && typeof sequential !== "boolean") ||
        (joinOpen !== undefined && typeof joinOpen !== "boolean") ||
        (dueAt !== undefined && dueAt !== null && typeof dueAt !== "string") ||
        (graphVisible !== undefined && typeof graphVisible !== "boolean") ||
        (graphInteractive !== undefined && typeof graphInteractive !== "boolean") ||
        (visualMode !== undefined && typeof visualMode !== "boolean");
    if (wrongType) return { ok: false, error: "malformed" };

    const patch: ClassPatch = {};

    if (typeof name === "string") {
        const cleaned = cleanName(name);
        const length = codePoints(cleaned);
        if (length < 1 || length > CLASS_LIMITS.nameMax || !VISIBLE.test(cleaned)) {
            return { ok: false, error: "invalid_name" };
        }
        patch.name = cleaned;
    } else if (mode === "create") {
        // A class without a name is a class without a name, not a broken request.
        return { ok: false, error: "invalid_name" };
    }

    if (typeof note === "string") {
        const cleaned = cleanNote(note);
        if (codePoints(cleaned) > CLASS_LIMITS.noteMax) return { ok: false, error: "invalid_note" };
        patch.note = cleaned;
    }

    if (Array.isArray(levels)) {
        // Counted as sent, before duplicates are dropped: the cap also bounds the work done here.
        if (levels.length > CLASS_LIMITS.levelsMax) return { ok: false, error: "too_many_levels" };
        const seen = new Set<string>();
        for (const ref of levels as string[]) {
            if (!isKnownLevel(ref)) return { ok: false, error: "unknown_level" };
            seen.add(ref);
        }
        // A Set iterates in insertion order, so the first occurrence of a duplicate keeps its place.
        patch.levels = [...seen];
    }

    if (typeof sequential === "boolean") patch.sequential = sequential;
    if (typeof joinOpen === "boolean") patch.joinOpen = joinOpen;
    // Stored as the teacher set them, independently: interaction switched off while the graph is
    // hidden is still remembered for when it is shown again. The client reads the pair together.
    if (typeof graphVisible === "boolean") patch.graphVisible = graphVisible;
    if (typeof graphInteractive === "boolean") patch.graphInteractive = graphInteractive;
    if (typeof visualMode === "boolean") patch.visualMode = visualMode;

    if (dueAt === null) {
        patch.dueAt = 0;
    } else if (typeof dueAt === "string") {
        const ms = dueAt.length <= 40 ? Date.parse(dueAt) : Number.NaN;
        if (!Number.isFinite(ms) || ms < DUE_MIN_MS || ms > DUE_MAX_MS) return { ok: false, error: "invalid_due" };
        patch.dueAt = Math.floor(ms / 1000);
    }

    return { ok: true, patch };
}
