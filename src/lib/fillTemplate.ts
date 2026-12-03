/**
 * Fills `{name}` placeholders in a translated string.
 *
 * Every occurrence is replaced, so a translation may use a placeholder twice. Values are inserted
 * literally: a class name such as "Q$&A" stays as typed, which `String.prototype.replace` with a
 * string replacement would not guarantee. A placeholder without a value is left as it is, so a
 * missing value shows up in the UI instead of vanishing.
 *
 * Numbers are written in the language's own digits (Persian uses ۰–۹), like the counts that
 * `usePlural` fills in and the dates beside them. That is why a call with a number in it has to
 * name the locale: TypeScript refuses one without it, so no sentence mixes two digit systems.
 */
export function fillTemplate(template: string, values: Readonly<Record<string, string>>): string;
export function fillTemplate(
    template: string,
    values: Readonly<Record<string, string | number>>,
    locale: string,
): string;
export function fillTemplate(
    template: string,
    values: Readonly<Record<string, string | number>>,
    locale?: string,
): string {
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        if (!Object.hasOwn(values, name)) return match;
        const value = values[name]!;
        return typeof value === "number" ? value.toLocaleString(locale) : value;
    });
}
