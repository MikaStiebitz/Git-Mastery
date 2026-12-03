import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { difficulties } from "~/config/difficulties";
import { allStages } from "~/levels";
import {
    CertificatesSection,
    ISSUED_KEY,
    LOCKED_NAME_KEY,
    resetSessionLockedName,
} from "~/components/CertificatesSection";

/**
 * Sharing a certificate from its share dialog. Previewing must not issue it (the name locks for
 * good once a certificate is issued), and the first export must issue exactly what was previewed.
 */

vi.mock("~/lib/share/renderShareCard", () => ({
    renderShareImage: vi.fn(async () => new Blob(["png"], { type: "image/png" })),
}));

const actions = vi.hoisted(() => ({
    canShareFile: vi.fn(() => false),
    canCopyImage: vi.fn(() => false),
    copyImage: vi.fn(async () => true),
    copyText: vi.fn(async () => true),
    downloadBlob: vi.fn(),
    shareNatively: vi.fn(async () => "shared"),
}));
vi.mock("~/lib/share/shareActions", () => actions);

// Every level of the beginner course, read from the course itself so new levels do not break the test.
const beginnerDone = Object.fromEntries(
    difficulties
        .find(difficulty => difficulty.id === "beginner")!
        .stages.map(stage => [stage, Object.keys(allStages[stage as keyof typeof allStages].levels).map(Number)]),
);
// One object for every render, like the real context: the section re-reads progress when it changes.
const progressManager = {
    getProgress: () => ({ completedLevels: beginnerDone, levelStars: {} }),
    // The beginner course's final exam is passed, so its certificate is earned.
    getExamRecord: (course: string) => (course === "beginner" ? { passed: true, bestSolved: 6, total: 6 } : null),
};
vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ progressManager }),
}));

function issued() {
    return JSON.parse(localStorage.getItem(ISSUED_KEY) ?? "{}") as Record<string, string>;
}

beforeEach(() => {
    localStorage.clear();
    resetSessionLockedName();
    actions.downloadBlob.mockClear();
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:card"), revokeObjectURL: vi.fn() });
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03T09:00:00.000Z"));
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("sharing a certificate", () => {
    it("issues nothing for a preview, then issues what was previewed on the first download", async () => {
        render(
            <LanguageProvider>
                <CertificatesSection />
            </LanguageProvider>,
        );
        fireEvent.change(screen.getByPlaceholderText("Your full name"), { target: { value: "Grace Hopper" } });
        fireEvent.click(screen.getByRole("button", { name: "Share" }));
        await screen.findByRole("img", { name: /Share card/ });
        expect(issued()).toEqual({});
        expect(localStorage.getItem(LOCKED_NAME_KEY)).toBeNull();

        // A while later the player downloads: the certificate keeps the date and ID they saw.
        vi.setSystemTime(new Date("2026-12-03T09:04:30.000Z"));
        fireEvent.click(screen.getByRole("button", { name: "Download image" }));
        await waitFor(() => expect(actions.downloadBlob).toHaveBeenCalledOnce());
        expect(screen.queryByText(/The card was updated/)).toBeNull();
        expect(issued()).toEqual({ beginner: "2026-12-03T09:00:00.000Z" });
        expect(localStorage.getItem(LOCKED_NAME_KEY)).toBe("Grace Hopper");
    });
});
