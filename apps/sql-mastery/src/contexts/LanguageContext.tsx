"use client";

import { createI18n } from "@mastery/i18n/createI18n";
import { fillTemplate } from "@mastery/i18n/fillTemplate";
import { useCallback, useEffect } from "react";

import type { Localized } from "~/content";
import { languageSet, type Language } from "~/lib/languages";
import { de } from "~/translations/de";
import { en, type TranslationKey } from "~/translations/en";

const i18n = createI18n<Language>({
    languages: languageSet,
    dictionaries: { en, de },
    fallbackLanguage: "en",
    storageKey: "sql-mastery-language",
    explicitKey: "sql-mastery-language-explicit",
});

export const LanguageProvider = i18n.LanguageProvider;
export const useLanguage = i18n.useLanguage;

export type Translate = (key: TranslationKey, values?: Readonly<Record<string, string | number>>) => string;

/**
 * The app's typed view of the shared runtime: `t` only accepts keys that exist, fills placeholders
 * (numbers in the active language's format), and `pick` reads a level text in the active language.
 */
export function useI18n() {
    const { language, setLanguage, t: raw } = useLanguage();
    const t: Translate = useCallback(
        (key, values) => (values ? fillTemplate(raw(key), values, language) : raw(key)),
        [raw, language],
    );
    const pick = useCallback((text: Localized) => text[language] || text.en, [language]);
    return { language, setLanguage, t, pick };
}

/** Keeps `<html lang>` in step with the chosen language, for screen readers and hyphenation. */
export function DocumentLanguage() {
    const { language } = useLanguage();
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);
    return null;
}
