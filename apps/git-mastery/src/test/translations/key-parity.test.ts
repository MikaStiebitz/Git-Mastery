import { describe, it, expect } from "vitest";

import commonEn from "~/translations/en/common";
import levelsEn from "~/translations/en/levels";
import terminalEn from "~/translations/en/terminal";
import homeEn from "~/translations/en/home";
import playgroundEn from "~/translations/en/playground";
import installationEn from "~/translations/en/installation";
import faqEn from "~/translations/en/faq";
import graphEn from "~/translations/en/graph";
import graphExplainEn from "~/translations/en/graphExplain";
import graphActionsEn from "~/translations/en/graphActions";
import classroomEn from "~/translations/en/classroom";
import classroomTeacherEn from "~/translations/en/classroomTeacher";
import simulationEn from "~/translations/en/simulation";
import simulationUiEn from "~/translations/en/simulation/ui";
import examEn from "~/translations/en/exam";
import rescueEn from "~/translations/en/rescue";
import pwaEn from "~/translations/en/pwa";
import graphTextEn from "~/translations/en/graphText";
import reflogRescueEn from "~/translations/en/reflogRescue";
import seasonalEn from "~/translations/en/seasonal";
import shareEn from "~/translations/en/share";
import supportEn from "~/translations/en/support";

import commonDe from "~/translations/de/common";
import levelsDe from "~/translations/de/levels";
import terminalDe from "~/translations/de/terminal";
import homeDe from "~/translations/de/home";
import playgroundDe from "~/translations/de/playground";
import installationDe from "~/translations/de/installation";
import faqDe from "~/translations/de/faq";
import graphDe from "~/translations/de/graph";
import graphExplainDe from "~/translations/de/graphExplain";
import graphActionsDe from "~/translations/de/graphActions";
import classroomDe from "~/translations/de/classroom";
import classroomTeacherDe from "~/translations/de/classroomTeacher";
import simulationDe from "~/translations/de/simulation";
import simulationUiDe from "~/translations/de/simulation/ui";
import examDe from "~/translations/de/exam";
import rescueDe from "~/translations/de/rescue";
import pwaDe from "~/translations/de/pwa";
import graphTextDe from "~/translations/de/graphText";
import reflogRescueDe from "~/translations/de/reflogRescue";
import seasonalDe from "~/translations/de/seasonal";
import shareDe from "~/translations/de/share";
import supportDe from "~/translations/de/support";

import commonEs from "~/translations/es/common";
import levelsEs from "~/translations/es/levels";
import terminalEs from "~/translations/es/terminal";
import homeEs from "~/translations/es/home";
import playgroundEs from "~/translations/es/playground";
import installationEs from "~/translations/es/installation";
import faqEs from "~/translations/es/faq";
import graphEs from "~/translations/es/graph";
import graphExplainEs from "~/translations/es/graphExplain";
import graphActionsEs from "~/translations/es/graphActions";
import classroomEs from "~/translations/es/classroom";
import classroomTeacherEs from "~/translations/es/classroomTeacher";
import simulationEs from "~/translations/es/simulation";
import simulationUiEs from "~/translations/es/simulation/ui";
import examEs from "~/translations/es/exam";
import rescueEs from "~/translations/es/rescue";
import pwaEs from "~/translations/es/pwa";
import graphTextEs from "~/translations/es/graphText";
import reflogRescueEs from "~/translations/es/reflogRescue";
import seasonalEs from "~/translations/es/seasonal";
import shareEs from "~/translations/es/share";
import supportEs from "~/translations/es/support";

import commonFa from "~/translations/fa/common";
import levelsFa from "~/translations/fa/levels";
import terminalFa from "~/translations/fa/terminal";
import homeFa from "~/translations/fa/home";
import playgroundFa from "~/translations/fa/playground";
import installationFa from "~/translations/fa/installation";
import faqFa from "~/translations/fa/faq";
import graphFa from "~/translations/fa/graph";
import graphExplainFa from "~/translations/fa/graphExplain";
import graphActionsFa from "~/translations/fa/graphActions";
import classroomFa from "~/translations/fa/classroom";
import classroomTeacherFa from "~/translations/fa/classroomTeacher";
import simulationFa from "~/translations/fa/simulation";
import simulationUiFa from "~/translations/fa/simulation/ui";
import examFa from "~/translations/fa/exam";
import rescueFa from "~/translations/fa/rescue";
import pwaFa from "~/translations/fa/pwa";
import graphTextFa from "~/translations/fa/graphText";
import reflogRescueFa from "~/translations/fa/reflogRescue";
import seasonalFa from "~/translations/fa/seasonal";
import shareFa from "~/translations/fa/share";
import supportFa from "~/translations/fa/support";

import commonHi from "~/translations/hi/common";
import levelsHi from "~/translations/hi/levels";
import terminalHi from "~/translations/hi/terminal";
import homeHi from "~/translations/hi/home";
import playgroundHi from "~/translations/hi/playground";
import installationHi from "~/translations/hi/installation";
import faqHi from "~/translations/hi/faq";
import graphHi from "~/translations/hi/graph";
import graphExplainHi from "~/translations/hi/graphExplain";
import graphActionsHi from "~/translations/hi/graphActions";
import classroomHi from "~/translations/hi/classroom";
import classroomTeacherHi from "~/translations/hi/classroomTeacher";
import simulationHi from "~/translations/hi/simulation";
import simulationUiHi from "~/translations/hi/simulation/ui";
import examHi from "~/translations/hi/exam";
import rescueHi from "~/translations/hi/rescue";
import pwaHi from "~/translations/hi/pwa";
import graphTextHi from "~/translations/hi/graphText";
import reflogRescueHi from "~/translations/hi/reflogRescue";
import seasonalHi from "~/translations/hi/seasonal";
import shareHi from "~/translations/hi/share";
import supportHi from "~/translations/hi/support";

import commonPtBR from "~/translations/pt-BR/common";
import levelsPtBR from "~/translations/pt-BR/levels";
import terminalPtBR from "~/translations/pt-BR/terminal";
import homePtBR from "~/translations/pt-BR/home";
import playgroundPtBR from "~/translations/pt-BR/playground";
import installationPtBR from "~/translations/pt-BR/installation";
import faqPtBR from "~/translations/pt-BR/faq";

import commonTr from "~/translations/tr/common";
import levelsTr from "~/translations/tr/levels";
import terminalTr from "~/translations/tr/terminal";
import homeTr from "~/translations/tr/home";
import playgroundTr from "~/translations/tr/playground";
import installationTr from "~/translations/tr/installation";
import faqTr from "~/translations/tr/faq";
import graphTr from "~/translations/tr/graph";
import graphPtBR from "~/translations/pt-BR/graph";
import graphExplainTr from "~/translations/tr/graphExplain";
import graphExplainPtBR from "~/translations/pt-BR/graphExplain";
import graphActionsTr from "~/translations/tr/graphActions";
import graphActionsPtBR from "~/translations/pt-BR/graphActions";
import classroomTr from "~/translations/tr/classroom";
import classroomPtBR from "~/translations/pt-BR/classroom";
import classroomTeacherTr from "~/translations/tr/classroomTeacher";
import classroomTeacherPtBR from "~/translations/pt-BR/classroomTeacher";
import simulationTr from "~/translations/tr/simulation";
import simulationPtBR from "~/translations/pt-BR/simulation";
import simulationUiTr from "~/translations/tr/simulation/ui";
import simulationUiPtBR from "~/translations/pt-BR/simulation/ui";
import examTr from "~/translations/tr/exam";
import examPtBR from "~/translations/pt-BR/exam";
import rescueTr from "~/translations/tr/rescue";
import rescuePtBR from "~/translations/pt-BR/rescue";
import pwaTr from "~/translations/tr/pwa";
import pwaPtBR from "~/translations/pt-BR/pwa";
import graphTextTr from "~/translations/tr/graphText";
import graphTextPtBR from "~/translations/pt-BR/graphText";
import reflogRescueTr from "~/translations/tr/reflogRescue";
import reflogRescuePtBR from "~/translations/pt-BR/reflogRescue";
import seasonalTr from "~/translations/tr/seasonal";
import shareTr from "~/translations/tr/share";
import supportTr from "~/translations/tr/support";
import seasonalPtBR from "~/translations/pt-BR/seasonal";
import sharePtBR from "~/translations/pt-BR/share";
import supportPtBR from "~/translations/pt-BR/support";

type TranslationMap = Record<string, string>;

const files: Record<string, Record<string, TranslationMap>> = {
    common: {
        en: commonEn,
        de: commonDe,
        es: commonEs,
        fa: commonFa,
        hi: commonHi,
        "pt-BR": commonPtBR,
        tr: commonTr,
    },
    levels: {
        en: levelsEn,
        de: levelsDe,
        es: levelsEs,
        fa: levelsFa,
        hi: levelsHi,
        "pt-BR": levelsPtBR,
        tr: levelsTr,
    },
    terminal: {
        en: terminalEn,
        de: terminalDe,
        es: terminalEs,
        fa: terminalFa,
        hi: terminalHi,
        "pt-BR": terminalPtBR,
        tr: terminalTr,
    },
    home: { en: homeEn, de: homeDe, es: homeEs, fa: homeFa, hi: homeHi, "pt-BR": homePtBR, tr: homeTr },
    playground: {
        en: playgroundEn,
        de: playgroundDe,
        es: playgroundEs,
        fa: playgroundFa,
        hi: playgroundHi,
        "pt-BR": playgroundPtBR,
        tr: playgroundTr,
    },
    installation: {
        en: installationEn,
        de: installationDe,
        es: installationEs,
        fa: installationFa,
        hi: installationHi,
        "pt-BR": installationPtBR,
        tr: installationTr,
    },
    faq: { en: faqEn, de: faqDe, es: faqEs, fa: faqFa, hi: faqHi, "pt-BR": faqPtBR, tr: faqTr },
    graph: { en: graphEn, de: graphDe, es: graphEs, fa: graphFa, hi: graphHi, "pt-BR": graphPtBR, tr: graphTr },
    graphExplain: {
        en: graphExplainEn,
        de: graphExplainDe,
        es: graphExplainEs,
        fa: graphExplainFa,
        hi: graphExplainHi,
        "pt-BR": graphExplainPtBR,
        tr: graphExplainTr,
    },
    graphActions: {
        en: graphActionsEn,
        de: graphActionsDe,
        es: graphActionsEs,
        fa: graphActionsFa,
        hi: graphActionsHi,
        "pt-BR": graphActionsPtBR,
        tr: graphActionsTr,
    },
    classroom: {
        en: classroomEn,
        de: classroomDe,
        es: classroomEs,
        fa: classroomFa,
        hi: classroomHi,
        "pt-BR": classroomPtBR,
        tr: classroomTr,
    },
    classroomTeacher: {
        en: classroomTeacherEn,
        de: classroomTeacherDe,
        es: classroomTeacherEs,
        fa: classroomTeacherFa,
        hi: classroomTeacherHi,
        "pt-BR": classroomTeacherPtBR,
        tr: classroomTeacherTr,
    },
    "simulation/ui": {
        en: simulationUiEn,
        de: simulationUiDe,
        es: simulationUiEs,
        fa: simulationUiFa,
        hi: simulationUiHi,
        "pt-BR": simulationUiPtBR,
        tr: simulationUiTr,
    },
    simulation: {
        en: simulationEn,
        de: simulationDe,
        es: simulationEs,
        fa: simulationFa,
        hi: simulationHi,
        "pt-BR": simulationPtBR,
        tr: simulationTr,
    },
    exam: { en: examEn, de: examDe, es: examEs, fa: examFa, hi: examHi, "pt-BR": examPtBR, tr: examTr },
    rescue: { en: rescueEn, de: rescueDe, es: rescueEs, fa: rescueFa, hi: rescueHi, "pt-BR": rescuePtBR, tr: rescueTr },
    pwa: { en: pwaEn, de: pwaDe, es: pwaEs, fa: pwaFa, hi: pwaHi, "pt-BR": pwaPtBR, tr: pwaTr },
    graphText: {
        en: graphTextEn,
        de: graphTextDe,
        es: graphTextEs,
        fa: graphTextFa,
        hi: graphTextHi,
        "pt-BR": graphTextPtBR,
        tr: graphTextTr,
    },
    reflogRescue: {
        en: reflogRescueEn,
        de: reflogRescueDe,
        es: reflogRescueEs,
        fa: reflogRescueFa,
        hi: reflogRescueHi,
        "pt-BR": reflogRescuePtBR,
        tr: reflogRescueTr,
    },
    seasonal: {
        en: seasonalEn,
        de: seasonalDe,
        es: seasonalEs,
        fa: seasonalFa,
        hi: seasonalHi,
        "pt-BR": seasonalPtBR,
        tr: seasonalTr,
    },
    share: {
        en: shareEn,
        de: shareDe,
        es: shareEs,
        fa: shareFa,
        hi: shareHi,
        "pt-BR": sharePtBR,
        tr: shareTr,
    },
    support: {
        en: supportEn,
        de: supportDe,
        es: supportEs,
        fa: supportFa,
        hi: supportHi,
        "pt-BR": supportPtBR,
        tr: supportTr,
    },
};

// Long strings (multi-sentence prose, story narratives, FAQ answers) that are still byte-identical
// to the English source are almost certainly copy-pasted and never translated, rather than a
// legitimate shared term (proper noun, URL, command syntax). Short identical values are common and
// fine (e.g. "Terminal", "FAQ", distro names, brand names like "GitHub Desktop").
const UNTRANSLATED_LENGTH_THRESHOLD = 150;

// Keys whose value is legitimately identical across every language regardless of length: literal
// shell scripts (comments and command syntax aren't prose to translate).
const UNTRANSLATABLE_KEYS = new Set([
    "installation.linux.enhanced.sourceSteps",
    "installation.mac.enhanced.homebrewSteps",
]);

// Placeholder names are interpolated by callers with plain replace(), so they
// must survive translation unchanged. Order does not matter for the check.
const placeholderSignature = (value: string) =>
    [...value.matchAll(/\{[a-zA-Z]+\}/g)]
        .map(match => match[0])
        .sort()
        .join("|");

describe("translation completeness", () => {
    for (const [fileName, langs] of Object.entries(files)) {
        const enKeys = Object.keys(langs.en ?? {});

        for (const lang of Object.keys(langs)) {
            if (lang === "en") continue;
            const obj = langs[lang]!;

            it(`${lang}/${fileName}.ts has every key that en/${fileName}.ts has`, () => {
                const missing = enKeys.filter(key => !(key in obj));
                expect(missing).toEqual([]);
            });

            it(`${lang}/${fileName}.ts has no long strings left untranslated (identical to English)`, () => {
                const stillEnglish = enKeys.filter(key => {
                    if (UNTRANSLATABLE_KEYS.has(key)) return false;
                    const enValue = langs.en![key];
                    const value = obj[key];
                    return (
                        typeof enValue === "string" &&
                        typeof value === "string" &&
                        value === enValue &&
                        enValue.length > UNTRANSLATED_LENGTH_THRESHOLD
                    );
                });
                expect(stillEnglish).toEqual([]);
            });

            it(`${lang}/${fileName}.ts preserves every placeholder`, () => {
                const mismatched = enKeys.filter(key => {
                    const enValue = langs.en![key];
                    const value = obj[key];
                    return (
                        typeof enValue === "string" &&
                        typeof value === "string" &&
                        placeholderSignature(enValue) !== placeholderSignature(value)
                    );
                });
                expect(mismatched).toEqual([]);
            });
        }
    }
});
