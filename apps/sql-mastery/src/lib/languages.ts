import { createLanguageSet } from "@mastery/i18n/languages";

/** SQL Mastery starts with English and German; more join once the course is stable. */
export type Language = "en" | "de";

export const languageSet = createLanguageSet<Language>(["en", "de"], "en");
export const { LANGUAGES, DEFAULT_LANGUAGE, isLanguage } = languageSet;
