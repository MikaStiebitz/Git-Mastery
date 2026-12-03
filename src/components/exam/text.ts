/** Fill `{name}` placeholders, every occurrence of each (unlike a single `String.replace`). */
export function fill(template: string, params: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
    );
}

/** "3 December 2026" in the reader's language, falling back to English for an unknown locale. */
export function formatExamDate(iso: string, language: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    try {
        return date.toLocaleDateString(language, { day: "numeric", month: "long", year: "numeric" });
    } catch {
        return date.toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
    }
}
