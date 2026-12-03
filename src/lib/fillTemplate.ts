/**
 * Fills `{name}` placeholders in a translated string.
 *
 * Every occurrence is replaced, so a translation may use a placeholder twice. Values are inserted
 * literally: a class name such as "Q$&A" stays as typed, which `String.prototype.replace` with a
 * string replacement would not guarantee. A placeholder without a value is left as it is, so a
 * missing value shows up in the UI instead of vanishing.
 */
export function fillTemplate(template: string, values: Readonly<Record<string, string | number>>): string {
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.hasOwn(values, name) ? String(values[name]) : match,
    );
}
