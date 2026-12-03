import type { Language } from "~/lib/languages";
import casesEn from "~/translations/en/simulation";
import casesDe from "~/translations/de/simulation";
import casesEs from "~/translations/es/simulation";
import casesFa from "~/translations/fa/simulation";
import casesHi from "~/translations/hi/simulation";
import casesPtBR from "~/translations/pt-BR/simulation";
import casesTr from "~/translations/tr/simulation";

/**
 * What the colleagues say, in every language: briefings, answers, reactions, debriefs.
 *
 * Kept out of the global dictionary on purpose. That one is bundled into every page of the app, and
 * this is a few hundred lines of dialogue per language that only /simulation ever reads; importing
 * it from here keeps it in the simulation's own chunk. Read it with `useSimT()`.
 */
export const SIM_STRINGS: Record<Language, Record<string, string>> = {
    en: casesEn,
    de: casesDe,
    es: casesEs,
    fa: casesFa,
    hi: casesHi,
    "pt-BR": casesPtBR,
    tr: casesTr,
};
