/**
 * Git Mastery's languages. The registry, the detection rules and the right-to-left list live in
 * the shared i18n package (packages/i18n) so every Mastery app guesses a visitor's language the
 * same way; this file picks Git Mastery's seven and keeps the names the app has always imported.
 */
import {
    createLanguageSet,
    type AutoDetect,
    type LanguageConfig as SharedLanguageConfig,
} from "@mastery/i18n/languages";

export { isRightToLeft, textDirection } from "@mastery/i18n/languages";
export type { AutoDetect };

export type Language = "de" | "en" | "es" | "fa" | "hi" | "pt-BR" | "tr";
export type LanguageConfig = SharedLanguageConfig<Language>;

// The order is the detection order: the first language whose browser prefix matches wins.
export const languageSet = createLanguageSet<Language>(["en", "de", "es", "fa", "hi", "tr", "pt-BR"], "en");

export const DEFAULT_LANGUAGE: Language = languageSet.DEFAULT_LANGUAGE;
export const LANGUAGES: LanguageConfig[] = languageSet.LANGUAGES;
export const isLanguage = languageSet.isLanguage;
export const detectLanguage = languageSet.detectLanguage;
