/** Fill `{placeholders}` in a translated text; unknown ones stay visible so a gap is easy to spot. */
export function fmt(template: string, params: Record<string, string | number> = {}): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) =>
        Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
    );
}

/** `.one` / `.other` variant of a count-based key, the convention every graph text follows. */
export const countKey = (key: string, count: number): string => `${key}.${count === 1 ? "one" : "other"}`;
