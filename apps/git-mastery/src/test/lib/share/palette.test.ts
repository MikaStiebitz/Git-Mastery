import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { SHARE_COLORS, SHARE_COLOR_TOKENS } from "~/lib/share/palette";

/**
 * Share cards are drawn on a canvas with hex colours. The app's tokens are oklch() in the shared
 * design system (packages/ui/src/styles/tokens.css).
 * This converts the tokens again and fails if a token is retuned without the card palette.
 */

const css = readFileSync(path.resolve(__dirname, "../../../../../../packages/ui/src/styles/tokens.css"), "utf8");

function tokenValue(token: string): [number, number, number] {
    const match = new RegExp(`--color-${token}:\\s*oklch\\(([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\)`).exec(css);
    if (!match) throw new Error(`--color-${token} is not an oklch() token in tokens.css`);
    return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** OKLCH → sRGB, per Björn Ottosson's reference matrices, gamma-encoded and clamped to 0–255. */
function oklchToRgb([lightness, chroma, hue]: [number, number, number]): [number, number, number] {
    const radians = (hue * Math.PI) / 180;
    const a = chroma * Math.cos(radians);
    const b = chroma * Math.sin(radians);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const linear = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    const encode = (x: number) => {
        const v = Math.max(0, Math.min(1, x));
        return Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
    };
    return linear.map(encode) as [number, number, number];
}

function hexToRgb(hex: string): [number, number, number] {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

describe("share card palette", () => {
    for (const [key, token] of Object.entries(SHARE_COLOR_TOKENS)) {
        it(`${key} matches --color-${token}`, () => {
            const expected = oklchToRgb(tokenValue(token));
            const actual = hexToRgb(SHARE_COLORS[key as keyof typeof SHARE_COLORS]);
            // One step of rounding either way is the same colour.
            actual.forEach((channel, i) => expect(Math.abs(channel - expected[i]!)).toBeLessThanOrEqual(1));
        });
    }

    it("mirrors a token for every colour it defines", () => {
        expect(Object.keys(SHARE_COLOR_TOKENS).sort()).toEqual(Object.keys(SHARE_COLORS).sort());
    });

    it("uses plain six-digit hex, which every canvas accepts", () => {
        for (const value of Object.values(SHARE_COLORS)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
    });
});
