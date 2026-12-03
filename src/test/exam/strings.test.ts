import { describe, expect, it } from "vitest";
import { allExamTasks } from "~/levels/exams";
import { examTaskKeys } from "~/lib/exam/types";
import de from "~/translations/de/exam";
import en from "~/translations/en/exam";
import es from "~/translations/es/exam";
import fa from "~/translations/fa/exam";
import hi from "~/translations/hi/exam";
import tr from "~/translations/tr/exam";

const languages: Record<string, Record<string, string>> = { en, de, es, fa, hi, tr };

const expectedKeys = allExamTasks.flatMap(task => {
    const keys = examTaskKeys(task);
    return [keys.title, keys.brief, ...keys.goals];
});

/** The code a string shows in backticks: commands, paths, branch names. A translation must keep them. */
function codeSpans(text: string): string[] {
    return [...text.matchAll(/`([^`]+)`/g)].map(match => match[1]!).sort();
}

function placeholders(text: string): string[] {
    return [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]!).sort();
}

describe("exam task strings", () => {
    for (const [lang, strings] of Object.entries(languages)) {
        it(`${lang} has a title, a brief and every goal of every task`, () => {
            const missing = expectedKeys.filter(key => !strings[key]?.trim());
            expect(missing).toEqual([]);
        });
    }

    it("has no strings left over for tasks or goals that do not exist", () => {
        const expected = new Set(expectedKeys);
        const stray = Object.keys(en).filter(key => key.startsWith("exam.task.") && key.split(".").length > 3);
        expect(stray.filter(key => !expected.has(key))).toEqual([]);
    });

    for (const lang of Object.keys(languages).filter(lang => lang !== "en")) {
        it(`${lang} keeps the code and placeholders of the English text`, () => {
            const strings = languages[lang]!;
            const drift = Object.keys(en)
                .filter(key => key in strings)
                .filter(
                    key =>
                        codeSpans(strings[key]!).join("\u0000") !==
                            codeSpans(en[key as keyof typeof en]).join("\u0000") ||
                        placeholders(strings[key]!).join() !== placeholders(en[key as keyof typeof en]).join(),
                );
            expect(drift).toEqual([]);
        });
    }
});
