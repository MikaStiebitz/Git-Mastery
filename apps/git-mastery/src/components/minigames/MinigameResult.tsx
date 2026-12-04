"use client";

import { useEffect, useRef } from "react";
import { Coins, RotateCcw, Trophy, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { ShareTrigger } from "~/components/share/ShareButtons";
import { useLanguage } from "~/contexts/LanguageContext";
import { buildMinigameCard } from "~/lib/share/buildCards";
import { fillTemplate } from "~/lib/share/shareCard";

export interface MinigameRun {
    gameId: string;
    score: number;
    /** Best score before this run. */
    previousBest: number;
    /** Coins this run actually paid (only the first clear pays). */
    coinsEarned: number;
}

interface MinigameResultProps {
    run: MinigameRun;
    gameName: string;
    onPlayAgain: () => void;
    onClose: () => void;
    closeLabel: string;
}

/**
 * The end of a minigame: the score, whether it beat the best, what it paid, and a way to show it off.
 *
 * Three of the four games report their score the moment they end, and the arcade used to close
 * the game right then, so the player was dropped back on the grid without ever seeing their score.
 * This screen is that missing moment, and it is shared by the arcade page and the home dialog.
 */
export function MinigameResult({ run, gameName, onPlayAgain, onClose, closeLabel }: MinigameResultProps) {
    const { t, language } = useLanguage();
    const newBest = run.score > run.previousBest;
    const best = Math.max(run.score, run.previousBest);
    const headingRef = useRef<HTMLHeadingElement>(null);

    // The game the player was focused in is gone; land them on the result so keyboard and screen
    // reader users start from "Game over" instead of the top of the page.
    useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-5">
            <div className="flex flex-col items-center gap-1 text-center">
                <Trophy className="text-gm-gold h-8 w-8" aria-hidden="true" />
                <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-gm-ink mt-2 text-2xl [overflow-wrap:anywhere] focus:outline-none sm:[overflow-wrap:normal]">
                    {t("share.result.title")}
                </h2>
                <p className="text-gm-ink-soft text-sm">{gameName}</p>
            </div>

            <div className="gm-inset flex flex-col items-center gap-3 px-5 py-6 text-center">
                <p className="text-gm-ink-dim text-sm">{t("share.result.score")}</p>
                <p className="font-display text-gm-gold text-5xl leading-none tabular-nums drop-shadow-[0_4px_0_var(--color-gm-gold-edge)]">
                    {run.score.toLocaleString(language)}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                    {newBest ? (
                        <span className="gm-chip border-gm-lime-edge bg-gm-lime text-gm-void">
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("share.result.newBest")}
                        </span>
                    ) : (
                        <span className="gm-chip border-gm-line text-gm-ink-soft">
                            {fillTemplate(t("share.result.best"), { score: best.toLocaleString(language) })}
                        </span>
                    )}
                    {run.coinsEarned > 0 && (
                        <span className="gm-chip border-gm-gold-edge bg-gm-gold text-gm-void">
                            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                            {fillTemplate(t("share.result.coins"), { coins: run.coinsEarned })}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <ShareTrigger
                    label={t("share.button.result")}
                    variant="default"
                    size="lg"
                    build={() =>
                        buildMinigameCard({
                            gameId: run.gameId,
                            gameName,
                            score: run.score,
                            previousBest: run.previousBest,
                        })
                    }
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Button variant="outline" onClick={onPlayAgain}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span className="truncate">{t("minigame.playAgain")}</span>
                    </Button>
                    <Button variant="ghost" onClick={onClose}>
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span className="truncate">{closeLabel}</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}

/**
 * Banks a finished game and describes the run. Reads the best score and coins before recording, so
 * the result screen can say what this run changed.
 */
export function recordMinigameRun(
    progressManager: {
        getMinigameScore(gameId: string): number;
        getCoins(): number;
        completeMinigame(gameId: string, coinReward: number, gameplayScore?: number): void;
    },
    gameId: string,
    coinReward: number,
    score: number,
): MinigameRun {
    const previousBest = progressManager.getMinigameScore(gameId);
    const coinsBefore = progressManager.getCoins();
    progressManager.completeMinigame(gameId, coinReward, score);
    return {
        gameId,
        score: Math.max(0, Math.round(score)),
        previousBest,
        coinsEarned: Math.max(0, progressManager.getCoins() - coinsBefore),
    };
}
