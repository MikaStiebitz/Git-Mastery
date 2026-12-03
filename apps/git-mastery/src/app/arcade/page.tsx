"use client";

import { PageLayout } from "~/components/layout/PageLayout";
import { ClientOnly } from "~/components/ClientOnly";
import { useLanguage } from "~/contexts/LanguageContext";
import { useGameContext } from "~/contexts/GameContext";
import { MINIGAME_GRID_COLUMNS, MinigameGrid, minigameTileSpan } from "~/components/minigames/MinigameGrid";
import { MINIGAMES } from "~/components/minigames/registry";
import { MinigameResult } from "~/components/minigames/MinigameResult";
import { useMinigameSession } from "~/components/minigames/useMinigameSession";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useCoinMultiplier } from "~/hooks/useSeasonalEvent";
import { Gamepad2, Coins, ArrowLeft } from "lucide-react";

export default function ArcadePage() {
    const { t } = useLanguage();
    const { progressManager, currentDifficulty } = useGameContext();
    const coinMultiplier = useCoinMultiplier();
    const { activeDef, run, round, play, playAgain, leave, complete } = useMinigameSession(progressManager);

    return (
        <PageLayout>
            <section className="container mx-auto px-4 py-8 sm:py-12">
                {activeDef ? (
                    <div className="mx-auto max-w-3xl">
                        <Button variant="ghost" onClick={leave} className="mb-4">
                            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                            {t("arcade.backToArcade")}
                        </Button>
                        {run ? (
                            <MinigameResult
                                run={run}
                                gameName={t(activeDef.nameKey)}
                                closeLabel={t("arcade.backToArcade")}
                                onClose={leave}
                                onPlayAgain={playAgain}
                            />
                        ) : (
                            <activeDef.Component
                                key={round}
                                onComplete={score => complete(activeDef.id, round, score)}
                                reward={{
                                    coins: activeDef.coins * coinMultiplier,
                                    base: activeDef.coins,
                                    claimed: progressManager.isMinigameCompleted(activeDef.id),
                                }}
                                onClose={leave}
                                difficulty={currentDifficulty}
                            />
                        )}
                    </div>
                ) : (
                    <div className="mx-auto max-w-5xl">
                        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                                <h1 className="font-display text-gm-ink flex items-center gap-3 text-2xl sm:text-3xl">
                                    <Gamepad2 className="text-gm-grape-hi h-7 w-7 shrink-0" aria-hidden="true" />
                                    <span className="[text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                        {t("arcade.title")}
                                    </span>
                                </h1>
                                <p className="text-gm-ink-soft mt-3 max-w-2xl text-sm sm:text-base">
                                    {t("arcade.subtitle")}
                                </p>
                            </div>
                            {/* Coin purse: gold is currency and nothing else, so it carries the whole pill. */}
                            <ClientOnly fallback={<Skeleton className="h-11 w-40 rounded-full" />}>
                                <div className="border-gm-gold-edge bg-gm-night flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 shadow-[0_4px_0_var(--color-gm-gold-edge)]">
                                    <Coins className="text-gm-gold h-5 w-5" aria-hidden="true" />
                                    <span className="text-gm-gold font-bold tabular-nums">
                                        {progressManager.getCoins()}
                                    </span>
                                    <span className="text-gm-ink-dim text-sm">{t("shop.coins")}</span>
                                </div>
                            </ClientOnly>
                        </div>

                        <ClientOnly
                            fallback={
                                <div className={`grid gap-4 sm:gap-5 ${MINIGAME_GRID_COLUMNS.page}`}>
                                    {MINIGAMES.map((game, index) => (
                                        <Skeleton
                                            key={game.id}
                                            className={`h-52 rounded-2xl ${minigameTileSpan(index, MINIGAMES.length, "page")}`}
                                        />
                                    ))}
                                </div>
                            }>
                            <MinigameGrid completedMinigames={progressManager.getCompletedMinigames()} onPlay={play} />
                        </ClientOnly>
                    </div>
                )}
            </section>
        </PageLayout>
    );
}
