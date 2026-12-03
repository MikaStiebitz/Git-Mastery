import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { OfflineNotice } from "~/components/pwa/OfflineNotice";
import { Toast } from "~/components/ui/toast";
import { LanguageProvider } from "~/contexts/LanguageContext";
import fa from "~/translations/fa/pwa";

/**
 * The PWA's own surfaces in Persian. The app shell stays left to right, so each piece of Persian
 * prose has to carry its own direction, or the bidi algorithm moves full stops and Latin words to
 * the wrong end of the sentence.
 */

beforeEach(() => {
    localStorage.setItem("gitgud-language", "fa");
    localStorage.setItem("gitgud-language-explicit", "1");
});

afterEach(() => {
    cleanup();
    localStorage.clear();
});

describe("the PWA in Persian", () => {
    it("lays the offline strip out right to left and tells assistive tech it is Persian", async () => {
        render(
            <LanguageProvider>
                <OfflineNotice />
            </LanguageProvider>,
        );

        const title = await screen.findByText(fa["pwa.offline.title"]!);
        const strip = title.closest("p");
        expect(strip).toHaveAttribute("dir", "rtl");
        expect(strip).toHaveAttribute("lang", "fa");
    });

    it("passes a toast's direction and language to its panel", () => {
        render(
            <Toast
                tone="lime"
                icon={<span />}
                title="title"
                closeLabel="close"
                onClose={() => undefined}
                dir="rtl"
                lang="fa">
                body
            </Toast>,
        );

        const panel = screen.getByRole("group", { name: "title" });
        expect(panel).toHaveAttribute("dir", "rtl");
        expect(panel).toHaveAttribute("lang", "fa");
    });
});
