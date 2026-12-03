import { describe, expect, it } from "vitest";
import { fitText, needsTallLines, truncateToWidth, wrapLines } from "~/lib/share/textLayout";

/** A monospace ruler: every character is `width` wide. */
const mono =
    (width = 10) =>
    (text: string) =>
        Array.from(text).length * width;

describe("truncateToWidth", () => {
    it("leaves text that fits alone", () => {
        expect(truncateToWidth("short", 100, mono())).toBe("short");
    });

    it("cuts to the widest prefix that fits with an ellipsis", () => {
        const cut = truncateToWidth("abcdefghij", 50, mono());
        expect(cut).toBe("abcd…");
        expect(mono()(cut)).toBeLessThanOrEqual(50);
    });

    it("does not leave a space before the ellipsis", () => {
        expect(truncateToWidth("abc defghij", 50, mono())).toBe("abc…");
    });

    it("keeps emoji whole", () => {
        const cut = truncateToWidth("🎉🎉🎉🎉🎉🎉", 40, mono());
        expect(Array.from(cut).every(char => char === "🎉" || char === "…")).toBe(true);
    });

    it("falls back to an ellipsis alone when nothing fits", () => {
        expect(truncateToWidth("abc", 5, mono())).toBe("…");
    });
});

describe("wrapLines", () => {
    it("wraps greedily by word", () => {
        expect(wrapLines("one two three four", 90, mono(), 3)).toEqual(["one two", "three", "four"]);
    });

    it("ends the last line in an ellipsis rather than spilling", () => {
        const lines = wrapLines("one two three four five six", 90, mono(), 2);
        expect(lines).toHaveLength(2);
        expect(lines[1]!.endsWith("…")).toBe(true);
        expect(lines.every(line => mono()(line) <= 90)).toBe(true);
    });

    it("breaks a word longer than the line", () => {
        const lines = wrapLines("supercalifragilistic", 50, mono(), 5);
        expect(lines.join("")).toBe("supercalifragilistic");
        expect(lines.every(line => mono()(line) <= 50)).toBe(true);
    });

    it("returns nothing for empty text", () => {
        expect(wrapLines("   ", 100, mono(), 2)).toEqual([]);
    });
});

describe("fitText", () => {
    const measureAt = (size: number) => mono(size / 2);

    it("uses the largest size at which nothing is cut", () => {
        const fitted = fitText("Branch Basics", 200, 1, 64, 20, measureAt);
        expect(fitted.lines).toEqual(["Branch Basics"]);
        // 13 characters at size/2 each must fit 200px.
        expect(fitted.size * 0.5 * 13).toBeLessThanOrEqual(200);
        expect(fitted.size).toBeGreaterThan(20);
    });

    it("prefers a second line over a tiny font", () => {
        const fitted = fitText("Merge Conflicts Resolved", 240, 2, 48, 16, measureAt);
        expect(fitted.lines.length).toBe(2);
        expect(fitted.lines.join(" ")).toBe("Merge Conflicts Resolved");
    });

    it("cuts at the minimum size when even that is too big", () => {
        const fitted = fitText("an extremely long level name that cannot fit", 60, 1, 40, 20, measureAt);
        expect(fitted.size).toBe(20);
        expect(fitted.lines[0]!.endsWith("…")).toBe(true);
    });
});

describe("needsTallLines", () => {
    it("spots scripts with tall marks", () => {
        expect(needsTallLines("स्तर पूरा")).toBe(true);
        expect(needsTallLines("مرحله")).toBe(true);
        expect(needsTallLines("Level cleared")).toBe(false);
        expect(needsTallLines("Seviye tamamlandı")).toBe(false);
    });
});
