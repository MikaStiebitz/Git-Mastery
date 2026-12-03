"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { KnownLanguage, LanguageSet } from "./languages";

/**
 * The translation runtime every Mastery app shares. An app calls this once with its languages and
 * its dictionaries and gets a provider and a hook; the rules are the same everywhere:
 *
 * - the first render is always the default language, so the static export hydrates without a
 *   mismatch; an effect then switches to the stored or detected language;
 * - only a language the visitor picked is stored; an auto-detected one is recomputed on every visit
 *   so a wrong guess never sticks;
 * - `t(key)` looks in the active language, then in the fallback language, then returns the key
 *   itself, so a missing string shows up in the UI instead of vanishing.
 */

export type Dictionary = Readonly<Record<string, string>>;

export interface LanguageContextType<Code extends string> {
    language: Code;
    setLanguage: (language: Code) => void;
    t: (key: string) => string;
}

export interface I18nOptions<Code extends KnownLanguage> {
    languages: LanguageSet<Code>;
    dictionaries: Readonly<Record<Code, Dictionary>>;
    /** Where a missing key is looked up next. Usually English. */
    fallbackLanguage: NoInfer<Code>;
    /** localStorage key for the chosen language, and for the marker that the visitor chose it. */
    storageKey: string;
    explicitKey: string;
    /**
     * Languages that older versions stored without the visitor choosing them. A stored value of one
     * of these without the explicit marker is ignored.
     */
    legacyGuessedLanguages?: readonly NoInfer<Code>[];
}

export function createI18n<Code extends KnownLanguage>(options: I18nOptions<Code>) {
    const { languages, dictionaries, fallbackLanguage, storageKey, explicitKey } = options;
    const legacyGuessed = options.legacyGuessedLanguages ?? [];
    const LanguageContext = createContext<LanguageContextType<Code> | undefined>(undefined);

    const readStoredLanguage = (): Code | null => {
        try {
            const saved = localStorage.getItem(storageKey);
            if (!languages.isLanguage(saved)) return null;
            const explicit = localStorage.getItem(explicitKey) === "1";
            if (!explicit && legacyGuessed.includes(saved)) return null;
            return saved;
        } catch {
            return null;
        }
    };

    const translate = (language: Code, key: string): string => {
        const own = dictionaries[language]?.[key];
        if (own) return own;
        if (language !== fallbackLanguage) {
            const fallback = dictionaries[fallbackLanguage]?.[key];
            if (fallback) return fallback;
        }
        return key;
    };

    function LanguageProvider({ children }: { children: ReactNode }) {
        // Start in the default language; the effect below switches to the saved or detected one.
        const [language, setLanguageState] = useState<Code>(languages.DEFAULT_LANGUAGE);

        useEffect(() => {
            const saved = readStoredLanguage();
            if (saved) {
                setLanguageState(saved);
                return;
            }

            let timeZone: string | undefined;
            try {
                timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            } catch {
                // Without a timezone we rely on the browser language alone
            }
            const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
            setLanguageState(languages.detectLanguage(browserLanguages.filter(Boolean), timeZone));
        }, []);

        // Remember the language only when the visitor chooses it
        const setLanguage = useCallback((next: Code) => {
            setLanguageState(next);
            try {
                localStorage.setItem(storageKey, next);
                localStorage.setItem(explicitKey, "1");
            } catch {
                // Storage unavailable (private mode); the choice lasts for this session
            }
        }, []);

        const t = useCallback((key: string) => translate(language, key), [language]);
        const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

        return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
    }

    function useLanguage(): LanguageContextType<Code> {
        const context = useContext(LanguageContext);
        if (!context) {
            throw new Error("useLanguage must be used within a LanguageProvider");
        }
        return context;
    }

    return { LanguageProvider, useLanguage, translate };
}
