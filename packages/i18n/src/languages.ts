/**
 * Every language a Mastery app can be offered in, and how a first-time visitor's language is
 * guessed. Each app picks the subset it ships (Git Mastery: seven, SQL Mastery: German and English)
 * with `createLanguageSet`, which keeps the registry's detection rules and types the codes.
 */

/**
 * How aggressively we pick a language for first-time visitors.
 *
 * - "full": use the browser language, then fall back to a timezone guess
 * - "browser": use the browser language only (a timezone says little about the language)
 * - "off": never pick it automatically; visitors get the default and choose it themselves
 *
 * Use "off" for languages that are spoken across a country that has many
 * other major languages (e.g. Hindi in India), where "this person is in
 * country X" does not mean "this person reads language Y".
 */
export type AutoDetect = "full" | "browser" | "off";

export type LanguageConfig<Code extends string = string> = {
    code: Code;
    name: string;
    nativeName: string;
    autoDetect: AutoDetect;
    /** Language tag prefixes (lowercase) matched against navigator.languages */
    browserPrefixes: string[];
    /** IANA timezone fragments that suggest this language (only used with autoDetect "full") */
    timezones: string[];
};

export type KnownLanguage = "de" | "en" | "es" | "fa" | "hi" | "pt-BR" | "tr";

export const LANGUAGE_REGISTRY: Readonly<Record<KnownLanguage, LanguageConfig<KnownLanguage>>> = {
    en: {
        code: "en",
        name: "English",
        nativeName: "English",
        autoDetect: "full",
        browserPrefixes: ["en"],
        timezones: [],
    },
    de: {
        code: "de",
        name: "German",
        nativeName: "Deutsch",
        autoDetect: "full",
        browserPrefixes: ["de"],
        timezones: ["Berlin", "Vienna", "Zurich"],
    },
    es: {
        code: "es",
        name: "Spanish",
        nativeName: "Español",
        autoDetect: "full",
        browserPrefixes: ["es"],
        timezones: ["Madrid", "Mexico_City", "Buenos_Aires"],
    },
    fa: {
        code: "fa",
        name: "Persian",
        nativeName: "فارسی",
        autoDetect: "full",
        browserPrefixes: ["fa", "per"],
        timezones: ["Tehran", "Kabul", "Dushanbe"],
    },
    // India has many major languages (Tamil, Telugu, Bengali, Marathi, ...), so
    // neither the browser language nor the timezone is a reliable hint for Hindi.
    hi: { code: "hi", name: "Hindi", nativeName: "हिन्दी", autoDetect: "off", browserPrefixes: ["hi"], timezones: [] },
    tr: {
        code: "tr",
        name: "Turkish",
        nativeName: "Türkçe",
        autoDetect: "full",
        browserPrefixes: ["tr"],
        timezones: ["Istanbul"],
    },
    "pt-BR": {
        code: "pt-BR",
        name: "Portuguese (Brazil)",
        nativeName: "Português (Brasil)",
        autoDetect: "full",
        // Brazil is overwhelmingly Portuguese-speaking, so the timezone is a
        // useful fallback when the browser language is not one we support.
        browserPrefixes: ["pt-br"],
        timezones: ["Sao_Paulo", "Bahia", "Fortaleza", "Recife", "Manaus"],
    },
};

/**
 * Languages written right to left. The one list for every app: every component that sets `dir` or
 * isolates a sentence asks `isRightToLeft` or `textDirection`, so a second right-to-left language
 * is one edit here.
 */
const RTL_LANGUAGES: ReadonlySet<string> = new Set<KnownLanguage>(["fa"]);

/** True for a language written right to left. Takes any string, so an unknown code is simply false. */
export const isRightToLeft = (language: string): boolean => RTL_LANGUAGES.has(language);

/**
 * The writing direction of a language. The site shell is still laid out left to right in every
 * language; a component built with logical properties sets this on its own root, so a Persian
 * sentence that mixes in commands reads in the right order instead of being split into
 * left-to-right runs.
 */
export const textDirection = (language: string): "ltr" | "rtl" => (isRightToLeft(language) ? "rtl" : "ltr");

export interface LanguageSet<Code extends KnownLanguage> {
    /** The app's languages, in detection order: the first matching browser prefix wins. */
    LANGUAGES: LanguageConfig<Code>[];
    DEFAULT_LANGUAGE: Code;
    isLanguage: (value: unknown) => value is Code;
    /**
     * Pick a language for a first-time visitor. Only languages whose `autoDetect` allows it are
     * ever returned; everything else ends up as the default.
     */
    detectLanguage: (browserLanguages: readonly string[], timeZone?: string) => Code;
}

export function createLanguageSet<const Code extends KnownLanguage>(
    codes: readonly Code[],
    defaultLanguage: NoInfer<Code>,
): LanguageSet<Code> {
    const LANGUAGES = codes.map(code => LANGUAGE_REGISTRY[code] as LanguageConfig<Code>);

    const isLanguage = (value: unknown): value is Code =>
        typeof value === "string" && LANGUAGES.some(l => l.code === value);

    const detectLanguage = (browserLanguages: readonly string[], timeZone?: string): Code => {
        for (const tag of browserLanguages) {
            const lower = tag.toLowerCase();
            const match = LANGUAGES.find(
                l => l.autoDetect !== "off" && l.browserPrefixes.some(prefix => lower.startsWith(prefix)),
            );
            if (match) return match.code;
        }

        if (timeZone) {
            const match = LANGUAGES.find(l => l.autoDetect === "full" && l.timezones.some(tz => timeZone.includes(tz)));
            if (match) return match.code;
        }

        return defaultLanguage;
    };

    return { LANGUAGES, DEFAULT_LANGUAGE: defaultLanguage, isLanguage, detectLanguage };
}
