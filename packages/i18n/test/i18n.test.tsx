import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createI18n } from "../src/createI18n";
import { fillTemplate } from "../src/fillTemplate";
import { createLanguageSet } from "../src/languages";

const languages = createLanguageSet(["de", "en"], "en");
const { LanguageProvider, useLanguage, translate } = createI18n({
    languages,
    dictionaries: {
        en: { hello: "Hello", onlyEn: "Only English", empty: "Fallback for empty" },
        de: { hello: "Hallo", empty: "" },
    },
    fallbackLanguage: "en",
    storageKey: "test-language",
    explicitKey: "test-language-explicit",
});

function Probe() {
    const { language, setLanguage, t } = useLanguage();
    return (
        <div>
            <span data-testid="language">{language}</span>
            <span data-testid="hello">{t("hello")}</span>
            <button onClick={() => setLanguage("de")}>de</button>
        </div>
    );
}

const setNavigatorLanguages = (languagesList: string[]) => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(languagesList);
};

describe("createLanguageSet", () => {
    it("keeps only the app's languages and their detection rules", () => {
        expect(languages.LANGUAGES.map(language => language.code)).toEqual(["de", "en"]);
        expect(languages.isLanguage("de")).toBe(true);
        expect(languages.isLanguage("tr")).toBe(false);
        expect(languages.detectLanguage(["tr-TR"], "Europe/Istanbul")).toBe("en");
        expect(languages.detectLanguage(["fr-FR"], "Europe/Vienna")).toBe("de");
    });

    it("uses the app's own default", () => {
        const germanFirst = createLanguageSet(["de", "en"], "de");
        expect(germanFirst.detectLanguage(["ja-JP"])).toBe("de");
    });
});

describe("translate", () => {
    it("falls back to the fallback language, then to the key", () => {
        expect(translate("de", "hello")).toBe("Hallo");
        expect(translate("de", "onlyEn")).toBe("Only English");
        expect(translate("de", "empty")).toBe("Fallback for empty");
        expect(translate("de", "missing.key")).toBe("missing.key");
    });
});

describe("LanguageProvider", () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("detects the browser language without storing it", async () => {
        setNavigatorLanguages(["de-AT"]);
        await act(async () => {
            render(
                <LanguageProvider>
                    <Probe />
                </LanguageProvider>,
            );
        });
        expect(screen.getByTestId("language").textContent).toBe("de");
        expect(localStorage.getItem("test-language")).toBeNull();
    });

    it("stores a language the visitor picks and restores it", async () => {
        setNavigatorLanguages(["en-US"]);
        const { unmount } = render(
            <LanguageProvider>
                <Probe />
            </LanguageProvider>,
        );
        await act(async () => screen.getByRole("button", { name: "de" }).click());
        expect(screen.getByTestId("hello").textContent).toBe("Hallo");
        expect(localStorage.getItem("test-language")).toBe("de");
        expect(localStorage.getItem("test-language-explicit")).toBe("1");
        unmount();

        await act(async () => {
            render(
                <LanguageProvider>
                    <Probe />
                </LanguageProvider>,
            );
        });
        expect(screen.getByTestId("language").textContent).toBe("de");
    });

    it("throws outside the provider", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        expect(() => render(<Probe />)).toThrow(/within a LanguageProvider/);
    });
});

describe("fillTemplate", () => {
    it("fills every placeholder and leaves unknown ones visible", () => {
        expect(fillTemplate("{a} and {a}, {b}", { a: "x" })).toBe("x and x, {b}");
        expect(fillTemplate("{n} rows", { n: 1200 }, "de")).toBe("1.200 rows");
    });
});
