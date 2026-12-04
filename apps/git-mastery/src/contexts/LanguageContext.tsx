"use client";

import { createI18n, type LanguageContextType as SharedLanguageContextType } from "@mastery/i18n/createI18n";
import { translations } from "~/translations";
import { languageSet, type Language } from "~/lib/languages";

export type { Language };

export type LanguageContextType = SharedLanguageContextType<Language>;

/**
 * Git Mastery's translation runtime: the shared provider (packages/i18n) with Git Mastery's
 * dictionaries and its storage keys, which predate the monorepo and must not change, or every
 * returning visitor would lose the language they picked.
 */
const { LanguageProvider, useLanguage } = createI18n<Language>({
    languages: languageSet,
    dictionaries: translations,
    fallbackLanguage: "en",
    // Only languages the visitor picked themselves are stored. Auto-detected ones
    // are recomputed on every visit so a wrong guess never sticks.
    storageKey: "gitgud-language",
    explicitKey: "gitgud-language-explicit",
    // Before the explicit marker existed, the auto-detected language was stored too.
    // Hindi was often guessed from an Indian timezone, so drop that legacy value.
    legacyGuessedLanguages: ["hi"],
});

export { LanguageProvider, useLanguage };
