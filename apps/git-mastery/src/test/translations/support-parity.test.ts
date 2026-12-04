import { describe, expect, it } from "vitest";
import en from "~/translations/en/support";
import de from "~/translations/de/support";
import es from "~/translations/es/support";
import fa from "~/translations/fa/support";
import hi from "~/translations/hi/support";
import ptBR from "~/translations/pt-BR/support";
import tr from "~/translations/tr/support";
import { translations } from "~/translations";

/**
 * The support strings are filled in by components (`{count}`, `{name}`) and one of them names a
 * command in backticks. A translation that renames a placeholder or drops the backticks would print a
 * raw "{count}" on the ask, or a plain word where the command should be.
 */

type Strings = Record<string, string>;
const languages: Record<string, Strings> = { de, es, fa, hi, "pt-BR": ptBR, tr };
const placeholders = (value: string) => (value.match(/\{\w+\}/g) ?? []).sort();
const ticks = (value: string) => (value.match(/`/g) ?? []).length;

describe("support translations", () => {
    const keys = Object.keys(en);

    for (const [language, strings] of Object.entries(languages)) {
        it(`${language} has exactly the English keys`, () => {
            expect(Object.keys(strings).sort()).toEqual([...keys].sort());
        });

        it(`${language} keeps every placeholder and the command's backticks`, () => {
            const broken = keys.filter(
                key =>
                    JSON.stringify(placeholders(strings[key] ?? "")) !==
                        JSON.stringify(placeholders((en as Strings)[key]!)) ||
                    ticks(strings[key] ?? "") !== ticks((en as Strings)[key]!),
            );
            expect(broken).toEqual([]);
        });

        it(`${language} translates the sentences`, () => {
            const untranslated = keys.filter(
                key => strings[key] === (en as Strings)[key] && (en as Strings)[key]!.length > 25,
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
