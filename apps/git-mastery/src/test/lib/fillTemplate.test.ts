import { describe, expect, it } from "vitest";

import { fillTemplate } from "~/lib/fillTemplate";

describe("fillTemplate", () => {
    it("fills every occurrence of a placeholder", () => {
        expect(fillTemplate("{teacher} invited you, and {teacher} can follow", { teacher: "frau-k" })).toBe(
            "frau-k invited you, and frau-k can follow",
        );
    });

    it("inserts values literally, even with replacement patterns in them", () => {
        expect(fillTemplate("Delete {name}?", { name: "Q$&A $' $1" })).toBe("Delete Q$&A $' $1?");
    });

    it("formats numbers and leaves unknown placeholders visible", () => {
        expect(fillTemplate("{done} of {total} ({missing})", { done: 2, total: 5 }, "en")).toBe("2 of 5 ({missing})");
    });

    it("writes numbers in the language's own digits, so a sentence never mixes two systems", () => {
        expect(fillTemplate("{done} از {total}", { done: 2, total: 15 }, "fa")).toBe("۲ از ۱۵");
        expect(fillTemplate("{count} levels", { count: 1200 }, "de")).toBe("1.200 levels");
    });

    it("ignores inherited keys", () => {
        expect(fillTemplate("{constructor}", {})).toBe("{constructor}");
    });
});
