"use client";

import { useCallback } from "react";
import { useLanguage } from "~/contexts/LanguageContext";
import { SIM_STRINGS } from "~/simulation/strings";

/**
 * `t()` for the simulation: a case's dialogue in the current language, then in English, then the
 * app's global dictionary (the page's own chrome lives there), then the key itself — the same
 * fallback order as `useLanguage().t`.
 */
export function useSimT(): (key: string) => string {
    const { language, t } = useLanguage();
    return useCallback((key: string) => SIM_STRINGS[language]?.[key] || SIM_STRINGS.en[key] || t(key), [language, t]);
}
