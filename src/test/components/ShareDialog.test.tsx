import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { ShareDialog } from "~/components/share/ShareDialog";
import { ShareTrigger } from "~/components/share/ShareButtons";
import { MinigameResult, recordMinigameRun } from "~/components/minigames/MinigameResult";
import type { MinigameShareCard, LevelShareCard } from "~/lib/share/shareCard";

/**
 * The dialog around a share card. jsdom has no canvas, so the renderer is replaced by one that
 * hands back a tiny PNG blob — what is under test here is everything the player can press.
 */

const render$ = vi.hoisted(() => ({ fail: false, calls: [] as string[] }));

vi.mock("~/lib/share/renderShareCard", () => ({
    renderShareImage: vi.fn(async (_card: unknown, format: string) => {
        render$.calls.push(format);
        if (render$.fail) throw new Error("no canvas");
        return new Blob(["png"], { type: "image/png" });
    }),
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

const level: LevelShareCard = {
    kind: "level",
    stageId: "Branches",
    stageName: "Branches",
    levelId: 2,
    levelName: "Switching Branches",
    stars: 3,
    stageCleared: false,
    graph: null,
    commands: ["git switch -c feature"],
};

const score: MinigameShareCard = {
    kind: "minigame",
    gameId: "commit-rush",
    gameName: "Commit Rush",
    score: 480,
    best: 480,
    newBest: true,
};

function open(card = level as LevelShareCard | MinigameShareCard) {
    const onOpenChange = vi.fn();
    render(
        <LanguageProvider>
            <ShareDialog card={card} open onOpenChange={onOpenChange} />
        </LanguageProvider>,
    );
    return { onOpenChange };
}

beforeEach(() => {
    render$.fail = false;
    render$.calls = [];
    Object.values(actions).forEach(mock => mock.mockClear());
    actions.canShareFile.mockReturnValue(false);
    actions.canCopyImage.mockReturnValue(false);
    actions.copyImage.mockResolvedValue(true);
    actions.copyText.mockResolvedValue(true);
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:card"), revokeObjectURL: vi.fn() });
});

afterEach(cleanup);

describe("ShareDialog", () => {
    it("draws the card and offers a download", async () => {
        open();
        expect(screen.getByRole("heading", { name: "Show off this level" })).toBeInTheDocument();
        const preview = await screen.findByRole("img", { name: /Share card: Perfect run on “Switching Branches”/ });
        expect(preview).toHaveAttribute("src", "blob:card");

        fireEvent.click(screen.getByRole("button", { name: "Download image" }));
        expect(actions.downloadBlob).toHaveBeenCalledWith(
            expect.any(Blob),
            "gitmastery-branches-level-2-landscape.png",
        );
        expect(await screen.findByText("Image saved.")).toBeInTheDocument();
    });

    it("draws each format once, when it is first shown", async () => {
        open();
        await screen.findByRole("img");
        const square = screen.getByRole("button", { name: /Square/ });
        expect(square).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(square);
        expect(square).toHaveAttribute("aria-pressed", "true");
        await waitFor(() => expect(render$.calls).toEqual(["landscape", "square"]));

        fireEvent.click(screen.getByRole("button", { name: /Wide/ }));
        await screen.findByRole("img");
        expect(render$.calls).toEqual(["landscape", "square"]);
    });

    it("offers the share sheet and image copy only where they work", async () => {
        actions.canShareFile.mockReturnValue(true);
        actions.canCopyImage.mockReturnValue(true);
        open();
        await screen.findByRole("img");

        fireEvent.click(screen.getByRole("button", { name: "Share…" }));
        await waitFor(() => expect(actions.shareNatively).toHaveBeenCalled());
        const [, text, url] = actions.shareNatively.mock.calls[0] as unknown as [File, string, string];
        expect(text).toContain("Switching Branches");
        expect(url).toContain("level=2");

        fireEvent.click(screen.getByRole("button", { name: "Copy image" }));
        expect(await screen.findByText("Image copied. Paste it into your post.")).toBeInTheDocument();
    });

    it("says so when copying is blocked", async () => {
        actions.canCopyImage.mockReturnValue(true);
        actions.copyImage.mockResolvedValue(false);
        open();
        await screen.findByRole("img");
        fireEvent.click(screen.getByRole("button", { name: "Copy image" }));
        expect(await screen.findByText("Copying is blocked here. Download the image instead.")).toBeInTheDocument();
    });

    it("copies the edited caption with the link", async () => {
        open();
        const caption = screen.getByLabelText("Caption");
        fireEvent.change(caption, { target: { value: "Look at this" } });
        fireEvent.click(screen.getByRole("button", { name: "Copy text" }));
        await waitFor(() =>
            expect(actions.copyText).toHaveBeenCalledWith(expect.stringMatching(/^Look at this\nhttps?:\/\/.+level=2/)),
        );
        expect(await screen.findByText("Caption and link copied.")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
        await waitFor(() => expect(actions.copyText).toHaveBeenLastCalledWith(expect.stringContaining("/branches/")));
    });

    it("links every platform with the caption, and brings the image along", async () => {
        open();
        await screen.findByRole("img");
        const x = screen.getByRole("link", { name: "Share on X" });
        expect(x).toHaveAttribute("target", "_blank");
        expect(x.getAttribute("rel")).toContain("noopener");
        expect(new URL(x.getAttribute("href")!).searchParams.get("text")).toContain("Switching Branches");
        expect(screen.getAllByRole("link")).toHaveLength(6);

        // Without image copy, the image is downloaded for the post.
        fireEvent.click(x);
        expect(actions.downloadBlob).toHaveBeenCalled();
        expect(await screen.findByText("Image saved. Attach it to your X post.")).toBeInTheDocument();
    });

    it("copies the image for the post where the clipboard allows it", async () => {
        actions.canCopyImage.mockReturnValue(true);
        open();
        await screen.findByRole("img");
        fireEvent.click(screen.getByRole("link", { name: "Share on LinkedIn" }));
        expect(await screen.findByText("Image copied. Paste it into your LinkedIn post.")).toBeInTheDocument();
        expect(actions.downloadBlob).not.toHaveBeenCalled();
    });

    it("recovers when the card cannot be drawn", async () => {
        render$.fail = true;
        open();
        expect(await screen.findByText("The card could not be drawn.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Download image" })).toBeDisabled();

        render$.fail = false;
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("img")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Download image" })).toBeEnabled();
    });

    it("says so when the share sheet fails, but not when the player cancels it", async () => {
        actions.canShareFile.mockReturnValue(true);
        actions.shareNatively.mockResolvedValueOnce("cancelled");
        open();
        await screen.findByRole("img");
        const share = screen.getByRole("button", { name: "Share…" });

        fireEvent.click(share);
        await waitFor(() => expect(share).toBeEnabled());
        expect(screen.queryByText(/Sharing did not work/)).toBeNull();

        actions.shareNatively.mockResolvedValueOnce("failed");
        fireEvent.click(share);
        expect(
            await screen.findByText("Sharing did not work here. Download or copy the image instead."),
        ).toBeInTheDocument();
    });

    it("opens the share sheet once while it is still opening", async () => {
        actions.canShareFile.mockReturnValue(true);
        let finish: (value: string) => void = () => {};
        actions.shareNatively.mockImplementationOnce(() => new Promise(resolve => (finish = resolve)));
        open();
        await screen.findByRole("img");
        const share = screen.getByRole("button", { name: "Share…" });
        fireEvent.click(share);
        await waitFor(() => expect(share).toBeDisabled());
        fireEvent.click(share);
        expect(actions.shareNatively).toHaveBeenCalledOnce();
        await act(async () => finish("shared"));
        expect(share).toBeEnabled();
    });

    describe("with a card that is issued when it is shared", () => {
        const certificateLike = (levelName: string): LevelShareCard => ({ ...level, levelName });

        function openWithCommit(issued: LevelShareCard | null) {
            const commit = vi.fn(() => issued);
            render(
                <LanguageProvider>
                    <ShareDialog card={certificateLike("Preview")} open onOpenChange={vi.fn()} commit={commit} />
                </LanguageProvider>,
            );
            return commit;
        }

        it("issues nothing for looking at the preview", async () => {
            const commit = openWithCommit(certificateLike("Preview"));
            await screen.findByRole("img");
            fireEvent.click(screen.getByRole("button", { name: /Square/ }));
            fireEvent.change(screen.getByLabelText("Caption"), { target: { value: "Hi" } });
            expect(commit).not.toHaveBeenCalled();
        });

        it("issues the card once, on the first export", async () => {
            const commit = openWithCommit(certificateLike("Preview"));
            await screen.findByRole("img");
            fireEvent.click(screen.getByRole("button", { name: "Download image" }));
            fireEvent.click(screen.getByRole("button", { name: "Download image" }));
            expect(commit).toHaveBeenCalledOnce();
            expect(actions.downloadBlob).toHaveBeenCalledTimes(2);
        });

        it("redraws instead of exporting when the issued card differs from the preview", async () => {
            const commit = openWithCommit(certificateLike("Issued earlier"));
            await screen.findByRole("img", { name: /Preview/ });
            fireEvent.click(screen.getByRole("button", { name: "Download image" }));
            expect(commit).toHaveBeenCalledOnce();
            expect(actions.downloadBlob).not.toHaveBeenCalled();
            expect(
                await screen.findByText("The card was updated. Check the preview and try again."),
            ).toBeInTheDocument();
            expect(await screen.findByRole("img", { name: /Issued earlier/ })).toBeInTheDocument();
            expect(render$.calls).toEqual(["landscape", "landscape"]);

            fireEvent.click(screen.getByRole("button", { name: "Download image" }));
            expect(commit).toHaveBeenCalledOnce();
            expect(actions.downloadBlob).toHaveBeenCalledOnce();
        });

        it("stays on the page instead of following a platform link while it redraws", async () => {
            openWithCommit(certificateLike("Issued earlier"));
            await screen.findByRole("img");
            const link = screen.getByRole("link", { name: "Share on X" });
            const event = new MouseEvent("click", { bubbles: true, cancelable: true });
            link.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
            expect(actions.downloadBlob).not.toHaveBeenCalled();
        });

        it("exports nothing when the card cannot be issued", async () => {
            const commit = openWithCommit(null);
            await screen.findByRole("img");
            fireEvent.click(screen.getByRole("button", { name: "Download image" }));
            expect(commit).toHaveBeenCalledOnce();
            expect(actions.downloadBlob).not.toHaveBeenCalled();
        });
    });

    it("titles a score card for what it is", async () => {
        open(score);
        expect(screen.getByRole("heading", { name: "Share your score" })).toBeInTheDocument();
        expect(await screen.findByRole("img", { name: /New high score: 480 in Commit Rush/ })).toBeInTheDocument();
    });
});

describe("ShareTrigger", () => {
    it("builds the card when pressed and hands focus back when the dialog closes", async () => {
        const build = vi.fn(() => level);
        render(
            <LanguageProvider>
                <ShareTrigger label="Share this level" build={build} />
            </LanguageProvider>,
        );
        const trigger = screen.getByRole("button", { name: "Share this level" });
        expect(build).not.toHaveBeenCalled();

        fireEvent.click(trigger);
        expect(build).toHaveBeenCalledOnce();
        const dialog = await screen.findByRole("dialog");
        fireEvent.keyDown(dialog, { key: "Escape" });
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(trigger).toHaveFocus();
    });
});

describe("MinigameResult", () => {
    const run = { gameId: "commit-rush", score: 480, previousBest: 300, coinsEarned: 10 };

    function show(props: Partial<Parameters<typeof MinigameResult>[0]> = {}) {
        const onPlayAgain = vi.fn();
        const onClose = vi.fn();
        render(
            <LanguageProvider>
                <MinigameResult
                    run={run}
                    gameName="Commit Rush"
                    closeLabel="Close"
                    onPlayAgain={onPlayAgain}
                    onClose={onClose}
                    {...props}
                />
            </LanguageProvider>,
        );
        return { onPlayAgain, onClose };
    }

    it("shows the score, the new best and the coins", () => {
        show();
        expect(screen.getByText("480")).toBeInTheDocument();
        expect(screen.getByText("New high score!")).toBeInTheDocument();
        expect(screen.getByText("+10 coins")).toBeInTheDocument();
    });

    it("shows the standing best when the run did not beat it", () => {
        show({ run: { ...run, score: 120, coinsEarned: 0 } });
        expect(screen.getByText("Best: 300")).toBeInTheDocument();
        expect(screen.queryByText(/coins/)).toBeNull();
    });

    it("opens the share dialog with this run", async () => {
        show();
        fireEvent.click(screen.getByRole("button", { name: "Share score" }));
        expect(await screen.findByRole("heading", { name: "Share your score" })).toBeInTheDocument();
    });

    it("moves focus to the result, so the player starts from it", () => {
        show();
        expect(screen.getByRole("heading", { name: "Game over" })).toHaveFocus();
    });

    it("plays again and closes", () => {
        const { onPlayAgain, onClose } = show();
        fireEvent.click(screen.getByRole("button", { name: /Play again/i }));
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(onPlayAgain).toHaveBeenCalledOnce();
        expect(onClose).toHaveBeenCalledOnce();
    });
});

describe("recordMinigameRun", () => {
    function fakeProgress(best: number, coins: number, paysOut: boolean) {
        let currentBest = best;
        let currentCoins = coins;
        return {
            getMinigameScore: () => currentBest,
            getCoins: () => currentCoins,
            completeMinigame: vi.fn((_id: string, reward: number, score = reward) => {
                if (paysOut) currentCoins += reward;
                currentBest = Math.max(currentBest, score);
            }),
        };
    }

    it("reads the best before banking the run", () => {
        const progress = fakeProgress(300, 50, true);
        expect(recordMinigameRun(progress, "commit-rush", 10, 480)).toEqual({
            gameId: "commit-rush",
            score: 480,
            previousBest: 300,
            coinsEarned: 10,
        });
        expect(progress.completeMinigame).toHaveBeenCalledWith("commit-rush", 10, 480);
    });

    it("reports no coins for a game that already paid", () => {
        const progress = fakeProgress(300, 50, false);
        expect(recordMinigameRun(progress, "commit-rush", 10, 120).coinsEarned).toBe(0);
    });

    it("banks a real game end to end", async () => {
        const { ProgressManager } = await import("~/models/ProgressManager");
        const manager = new ProgressManager();
        act(() => {
            const first = recordMinigameRun(manager, "commit-rush", 10, 200);
            expect(first.previousBest).toBe(0);
            const second = recordMinigameRun(manager, "commit-rush", 10, 150);
            expect(second).toMatchObject({ previousBest: 200, coinsEarned: 0 });
        });
    });
});
