import { beforeEach, describe, expect, it } from "vitest";

import { GudCommand } from "~/commands/git/GudCommand";
import type { CommandContext } from "~/commands/base/Command";
import { ProgressManager } from "~/models/ProgressManager";

/**
 * The `git gud` egg prints what it pays. Before seasonal events the points and the coins were always
 * the same number; during one, only the coins double, so the box has to name them apart.
 */
describe("git gud prints the reward it actually pays", () => {
    beforeEach(() => localStorage.clear());

    const run = (at: string) => {
        const progressManager = new ProgressManager(() => new Date(at));
        // The egg only reads the ProgressManager; the rest of the context is never touched.
        const context = { progressManager } as unknown as CommandContext;
        const output = new GudCommand().execute({ args: [], flags: {}, positionalArgs: [] }, context);
        return { output: output.join("\n"), progress: progressManager.getProgress() };
    };

    it("keeps the classic line off-season", () => {
        const { output, progress } = run("2026-06-15T12:00:00Z");
        expect(output).toContain("║              ⚡ +50 BONUS POINTS UNLOCKED! ⚡              ║");
        expect(progress.score).toBe(50);
        expect(progress.coins).toBe(50);
    });

    it("names points and coins apart during Code Freeze", () => {
        const { output, progress } = run("2026-12-03T12:00:00Z");
        expect(output).toContain("+50 POINTS · +100 COINS UNLOCKED!");
        expect(progress.score).toBe(50);
        expect(progress.coins).toBe(100);
    });
});
