"use client";

import { useCallback, useEffect, useRef } from "react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { getObjectiveStates } from "~/lib/visualCards";
import { getLevelFunnel } from "~/lib/levelTelemetry";
import { toStageId } from "~/lib/stageIds";
import type { LevelType } from "~/types";

/** The first objective the checklist still shows as open, numbered from 0, or -1. */
export function firstUnmetObjective(level: LevelType | null): number {
    if (!level) return -1;
    return getObjectiveStates(level).findIndex(objective => !objective.completed);
}

/**
 * Whether the save already holds a clear of this level, under any spelling of its stage.
 *
 * Progress is stored under the stage exactly as the level was opened: in-app navigation says
 * "Intro", while the sitemap and shared links say "?stage=intro". GameContext's `isLevelCompleted`
 * looks the level up under the URL's spelling only, so a player who cleared intro/1 and later came
 * back through a search result would be counted as a new attempt — a start, then a clear — and every
 * such replay would push the early levels' abandon rates down.
 */
export function clearedInSave(
    completedLevels: Readonly<Record<string, readonly number[] | undefined>>,
    stage: string,
    level: number,
): boolean {
    const id = toStageId(stage);
    return Object.entries(completedLevels).some(
        ([key, levels]) => toStageId(key) === id && Array.isArray(levels) && levels.includes(level),
    );
}

interface LevelTelemetryOptions {
    /**
     * The page has settled on the level it will show. Until the URL is read, GameContext still holds
     * the level from the save, and starting a visit for it would report a level nobody opened.
     */
    ready: boolean;
    /** The hints panel is open. */
    hintsOpen: boolean;
}

/**
 * Report this level page to the anonymous level funnel (see `lib/levelTelemetry.ts`).
 *
 * Everything it needs except the hints panel and the reset button already lives in GameContext,
 * so the page passes two flags and calls `noteReset` from its reset dialog. When telemetry is off
 * — no account Worker in the build, a development build, Do Not Track — every effect here finds no
 * tracker and does nothing.
 */
export function useLevelTelemetry({ ready, hintsOpen }: LevelTelemetryOptions): { noteReset: () => void } {
    const {
        currentStage,
        currentLevel,
        isLevelCompleted,
        isVisualMode,
        currentDifficulty,
        levelManager,
        progressManager,
    } = useGameContext();
    const { language } = useLanguage();

    const stage = toStageId(currentStage);
    const active = ready && levelManager.getLevel(stage, currentLevel) !== null;

    // Read when a visit begins, not a reason to begin one: a level being cleared mid-visit is the
    // completion effect's business. The save is asked as well, because this flag only knows the
    // URL's spelling of the stage (see `clearedInSave`).
    const completedRef = useRef(isLevelCompleted);
    useEffect(() => {
        completedRef.current = isLevelCompleted;
    });

    // Declared before the visit, so the start event already carries the right language and mode.
    useEffect(() => {
        getLevelFunnel()?.setContext({
            lang: language,
            mode: isVisualMode ? "visual" : "terminal",
            course: currentDifficulty,
        });
    }, [language, isVisualMode, currentDifficulty]);

    useEffect(() => {
        const funnel = getLevelFunnel();
        if (!funnel || !active) return;
        funnel.beginVisit({
            stage,
            level: currentLevel,
            completedAtStart:
                completedRef.current ||
                clearedInSave(progressManager.getProgress().completedLevels, stage, currentLevel),
            firstUnmetStep: () => firstUnmetObjective(levelManager.getLevel(stage, currentLevel)),
        });
        // Another level, another page, or the tab's last render: the visit is over.
        return () => funnel.endVisit();
    }, [active, stage, currentLevel, levelManager, progressManager]);

    useEffect(() => {
        if (!active || !isLevelCompleted) return;
        // The run's own stars: on a first clear the stored result is this one.
        getLevelFunnel()?.complete(progressManager.getLevelStars(stage, currentLevel));
    }, [active, isLevelCompleted, stage, currentLevel, progressManager]);

    // Only the player opening the panel counts. One left open from the previous level is not
    // counted again: the funnel asks which levels make players reach for the hints, and a panel
    // that simply stayed open would mark every later level as one that did.
    const hintsWereOpen = useRef(hintsOpen);
    useEffect(() => {
        const opened = hintsOpen && !hintsWereOpen.current;
        hintsWereOpen.current = hintsOpen;
        if (active && opened) getLevelFunnel()?.noteHintsOpened();
    }, [active, hintsOpen]);

    const noteReset = useCallback(() => getLevelFunnel()?.noteReset(), []);
    return { noteReset };
}
