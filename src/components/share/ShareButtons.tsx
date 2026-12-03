"use client";

import { useRef, useState } from "react";
import { Share2 } from "lucide-react";
import { Button, type ButtonProps } from "~/components/ui/button";
import { ShareDialog } from "~/components/share/ShareDialog";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { buildLevelCard, buildProgressCard } from "~/lib/share/buildCards";
import type { ShareCard } from "~/lib/share/shareCard";
import { cn } from "~/lib/utils";

/**
 * Share entry points. Each one builds its card at the moment it is pressed — a snapshot of the
 * repository and the progress right then — and owns its own dialog, so a screen only places the
 * button and never has to thread share state through.
 */

interface ShareTriggerProps extends Omit<ButtonProps, "onClick" | "children"> {
    label: string;
    /** Icon only, with the label for assistive tech and as a tooltip. */
    iconOnly?: boolean;
    build: () => ShareCard | null;
    /** See ShareDialog: issues the card the first time its image is shared. */
    commit?: () => ShareCard | null;
}

export function ShareTrigger({
    label,
    iconOnly = false,
    build,
    commit,
    className,
    variant = "outline",
    size,
    ...rest
}: ShareTriggerProps) {
    const [card, setCard] = useState<ShareCard | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    return (
        <>
            <Button
                {...rest}
                ref={buttonRef}
                variant={variant}
                size={iconOnly ? "icon" : size}
                className={cn(className)}
                aria-label={iconOnly ? label : undefined}
                title={iconOnly ? label : undefined}
                aria-haspopup="dialog"
                onClick={() => setCard(build())}>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                {!iconOnly && <span className="truncate">{label}</span>}
            </Button>
            <ShareDialog
                card={card}
                open={card !== null}
                onOpenChange={open => !open && setCard(null)}
                commit={commit}
                returnFocusRef={buttonRef}
            />
        </>
    );
}

/** "Share this level", for a level the player has just cleared. */
export function ShareLevelButton(props: Omit<ShareTriggerProps, "label" | "build">) {
    const { currentStage, currentLevel, progressManager, gitRepository, terminalOutput } = useGameContext();
    const { t } = useLanguage();

    return (
        <ShareTrigger
            {...props}
            label={t("share.button.level")}
            build={() => {
                const progress = progressManager.getProgress();
                return buildLevelCard({
                    stageId: currentStage,
                    levelId: currentLevel,
                    completedLevels: progress.completedLevels,
                    levelStars: progress.levelStars,
                    repository: gitRepository,
                    transcript: terminalOutput,
                    t,
                });
            }}
        />
    );
}

/** "Share progress": rank, levels, stars and the course rail. */
export function ShareProgressButton(props: Omit<ShareTriggerProps, "label" | "build">) {
    const { progressManager, currentDifficulty } = useGameContext();
    const { t } = useLanguage();

    return (
        <ShareTrigger
            {...props}
            label={t("share.button.progress")}
            build={() => {
                const progress = progressManager.getProgress();
                return buildProgressCard({
                    completedLevels: progress.completedLevels,
                    levelStars: progress.levelStars,
                    score: progress.score,
                    currentStage: progress.currentStage,
                    difficulty: currentDifficulty,
                    t,
                });
            }}
        />
    );
}
