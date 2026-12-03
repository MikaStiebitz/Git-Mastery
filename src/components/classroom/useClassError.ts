"use client";

import { useCallback } from "react";

import { useLanguage } from "~/contexts/LanguageContext";
import type { ApiFailure } from "~/lib/accountApi";

/**
 * Turn a failed classroom call into one sentence a person can act on.
 *
 * Every code the Worker can answer with has a `classroom.error.<code>` key; anything unexpected
 * falls back to the generic message rather than showing a machine code.
 */
export function useClassError(): (failure: Pick<ApiFailure, "code">) => string {
    const { t } = useLanguage();
    return useCallback(
        failure => {
            const key = `classroom.error.${failure.code}`;
            const translated = t(key);
            return translated === key ? t("classroom.error.unknown") : translated;
        },
        [t],
    );
}
