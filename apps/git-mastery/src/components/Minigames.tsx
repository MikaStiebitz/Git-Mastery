"use client";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "~/components/ui/dialog";
import { VisuallyHidden } from "~/components/ui/visually-hidden";
import { Gamepad2 } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { useGameContext } from "~/contexts/GameContext";
import { MinigameGrid } from "~/components/minigames/MinigameGrid";
import { MinigameResult } from "~/components/minigames/MinigameResult";
import { useMinigameSession } from "~/components/minigames/useMinigameSession";
import { useCoinMultiplier } from "~/hooks/useSeasonalEvent";

interface MinigamesProps {
    isOpen: boolean;
    onClose: () => void;
}

export function Minigames({ isOpen, onClose }: MinigamesProps) {
    const { t } = useLanguage();
    const { progressManager, currentDifficulty } = useGameContext();
    const coinMultiplier = useCoinMultiplier();
    const { activeDef, run, round, play, playAgain, leave, complete } = useMinigameSession(progressManager);

    return (
        <Dialog
            open={isOpen}
            onOpenChange={open => {
                // Closing leaves the game, so reopening starts at the arcade grid and a game that was
                // still running cannot post its score into the next visit.
                if (!open) leave();
                onClose();
            }}>
            <DialogContent
                className="sm:max-w-3xl"
                showClose={!activeDef} // Hide X button when a minigame is active
            >
                {activeDef ? (
                    <>
                        <DialogHeader>
                            <VisuallyHidden>
                                <DialogTitle>{t(activeDef.nameKey)}</DialogTitle>
                            </VisuallyHidden>
                        </DialogHeader>
                        <div>
                            {run ? (
                                <MinigameResult
                                    run={run}
                                    gameName={t(activeDef.nameKey)}
                                    closeLabel={t("minigame.close")}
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
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Gamepad2
                                    className="text-gm-grape-hi h-5 w-5 shrink-0 sm:h-6 sm:w-6"
                                    aria-hidden="true"
                                />
                                {t("minigame.title")}
                            </DialogTitle>
                            <DialogDescription>{t("minigame.subtitle")}</DialogDescription>
                        </DialogHeader>

                        <MinigameGrid
                            className="mt-5"
                            layout="dialog"
                            completedMinigames={progressManager.getCompletedMinigames()}
                            onPlay={play}
                        />

                        <DialogFooter>
                            <Button onClick={onClose} variant="outline" className="w-full sm:w-auto">
                                {t("minigame.close")}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
