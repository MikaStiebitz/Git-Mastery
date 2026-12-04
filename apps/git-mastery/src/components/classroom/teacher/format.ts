/**
 * Dates and counts for the teacher screens, formatted in the reader's language.
 *
 * Pure functions with the clock passed in, so a test can pin "now" and a component can re-render
 * relative times on its own tick without these helpers reaching for `Date.now()` themselves.
 */

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** The largest unit that still reads as a whole number, the way people say it out loud. */
const UNITS: [limit: number, size: number, unit: Intl.RelativeTimeFormatUnit][] = [
    [MINUTE, SECOND, "second"],
    [HOUR, MINUTE, "minute"],
    [DAY, HOUR, "hour"],
    [WEEK, DAY, "day"],
    [MONTH, WEEK, "week"],
    [YEAR, MONTH, "month"],
    [Infinity, YEAR, "year"],
];

/**
 * "3 hours ago", "yesterday", "vor 5 Minuten", for something that already happened. Anything
 * under a minute is "now", because a seconds counter on a progress page only looks broken, and so
 * is a time slightly in the future: that is the server's clock running ahead of this one, not a
 * student syncing from tomorrow. Returns "" for an unparseable timestamp.
 */
export function relativeTime(iso: string, now: number, language: string): string {
    const then = Date.parse(iso);
    if (Number.isNaN(then)) return "";
    const diff = Math.min(then - now, 0);
    const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
    if (Math.abs(diff) < MINUTE) return format.format(0, "second");
    const [, size, unit] = UNITS.find(([limit]) => Math.abs(diff) < limit)!;
    return format.format(Math.round(diff / size), unit);
}

/** "3 Dec 2026" in the reader's language and calendar. "" for an unparseable timestamp. */
export function formatDate(iso: string, language: string, options?: Intl.DateTimeFormatOptions): string {
    const time = Date.parse(iso);
    if (Number.isNaN(time)) return "";
    return new Intl.DateTimeFormat(language, options ?? { dateStyle: "medium" }).format(time);
}

function pad(n: number): string {
    return String(n).padStart(2, "0");
}

/** An ISO timestamp as the value of `<input type="date">`, in local time. "" for none. */
export function dateInputValue(iso: string | null): string {
    if (!iso) return "";
    const time = Date.parse(iso);
    if (Number.isNaN(time)) return "";
    const date = new Date(time);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const DATE_INPUT = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A date picked in `<input type="date">` as the last millisecond of that day in local time, as
 * an ISO timestamp. A deadline of "12 December" means students have all of the 12th, wherever
 * the teacher is. `null` for an empty or impossible date (31 February).
 */
export function endOfLocalDay(value: string): string | null {
    const match = DATE_INPUT.exec(value);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day, 23, 59, 59, 999);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date.toISOString();
}

/**
 * Pick the plural form of a translation: `base.one` or `base.other`, chosen by the language's
 * own rules and falling back to `.other` for forms a language file does not define.
 */
export function pluralKey(language: string, base: string, count: number, has: (key: string) => boolean): string {
    let form: string;
    try {
        form = new Intl.PluralRules(language).select(count);
    } catch {
        form = count === 1 ? "one" : "other";
    }
    const key = `${base}.${form}`;
    return has(key) ? key : `${base}.other`;
}
