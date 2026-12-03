import { describe, expect, it } from "vitest";
import en from "~/translations/en/share";
import de from "~/translations/de/share";
import es from "~/translations/es/share";
import fa from "~/translations/fa/share";
import hi from "~/translations/hi/share";
import tr from "~/translations/tr/share";
import { translations } from "~/translations";

/**
 * The share strings live in their own file per language. Captions and card text are filled in by
 * lib/share/shareCard.ts, so a translation that drops or renames a placeholder would print a raw
 * "{level}" on someone's post.
 */

type Strings = Record<string, string>;
const languages: Record<string, Strings> = { de, es, fa, hi, tr };
const placeholders = (value: string) => (value.match(/\{\w+\}/g) ?? []).sort();

describe("share translations", () => {
    const keys = Object.keys(en);

    for (const [language, strings] of Object.entries(languages)) {
        it(`${language} has exactly the English keys`, () => {
            expect(Object.keys(strings).sort()).toEqual([...keys].sort());
        });

        it(`${language} keeps every placeholder`, () => {
            const broken = keys.filter(
                key =>
                    JSON.stringify(placeholders(strings[key] ?? "")) !==
                    JSON.stringify(placeholders((en as Strings)[key]!)),
            );
            expect(broken).toEqual([]);
        });

        it(`${language} translates the sentences`, () => {
            // Short labels like "Story", "A4" or "Level {level} · {stage}" may stay; sentences may not.
            const words = (value: string) => value.replace(/\{\w+\}/g, "").trim();
            const untranslated = keys.filter(
                key => strings[key] === (en as Strings)[key] && words((en as Strings)[key]!).length > 20,
            );
            expect(untranslated).toEqual([]);
        });
    }

    it("is registered for every language the app ships", () => {
        for (const [language, map] of Object.entries(translations)) {
            for (const key of keys) expect(map, `${language} is missing ${key}`).toHaveProperty([key]);
        }
    });
});
