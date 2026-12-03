"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import {
    clearAttempt,
    createAttempt,
    drawExamTasks,
    gradeAttempt,
    isExpired,
    loadAttempt,
    loadJournals,
    saveAttempt,
    type ExamAttempt,
    type ExamEndReason,
    type ExamJournals,
    type ExamOutcome,
} from "~/lib/exam/rules";
import { getCourseExamState, getIssuedCourses } from "~/lib/exam/status";
import type { ExamTask } from "~/lib/exam/types";
import { examTaskIds, examTasks, getExamTask } from "~/levels/exams";
import { ProgressManager } from "~/models/ProgressManager";
import type { DifficultyLevel } from "~/types";
import { ExamBriefing } from "./ExamBriefing";
import { ExamResults } from "./ExamResults";
import { ExamRunner } from "./ExamRunner";

type Phase =
    | { name: "loading" }
    | { name: "briefing" }
    | { name: "running"; attempt: ExamAttempt; journals: ExamJournals }
    | { name: "results"; outcome: ExamOutcome };

function tasksOf(ids: readonly string[]): ExamTask[] {
    return ids.map(id => getExamTask(id)).filter((task): task is ExamTask => task !== undefined);
}

/**
 * The exam page from start to finish: briefing, the exam, the result.
 *
 * An attempt that is still running is picked up straight away, so a reload lands back in the exam;
 * one whose time ran out while nobody was looking is graded on the spot, exactly as if the page had
 * stayed open.
 */
export function ExamScreen({ course }: { course: DifficultyLevel }) {
    const { t } = useLanguage();
    const { progressManager } = useGameContext();
    const [phase, setPhase] = useState<Phase>({ name: "loading" });
    const [progress, setProgress] = useState(() => progressManager.getProgress());
    const [issued, setIssued] = useState<Partial<Record<DifficultyLevel, boolean>>>({});
    const attemptRef = useRef<ExamAttempt | null>(null);
    const finishedRef = useRef(false);

    useEffect(() => {
        const read = () => {
            setProgress(progressManager.getProgress());
            setIssued(getIssuedCourses());
        };
        read();
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        return () => window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
    }, [progressManager]);

    const record = progress.examResults?.[course] ?? null;
    const state = getCourseExamState(course, progress.completedLevels, record, Boolean(issued[course]));

    const finishAttempt = useCallback(
        (attempt: ExamAttempt, reason: ExamEndReason): ExamOutcome => {
            const outcome = gradeAttempt(attempt, Date.now(), reason);
            progressManager.recordExamResult({
                course: outcome.course,
                solved: outcome.solved,
                total: outcome.total,
                passed: outcome.passed,
                durationMs: outcome.durationMs,
                finishedAt: outcome.finishedAt,
                taskIds: outcome.taskIds,
            });
            clearAttempt(course);
            attemptRef.current = null;
            return outcome;
        },
        [course, progressManager],
    );

    // Pick up where the player left off: a running attempt resumes, an expired one is graded.
    // Once per mount: grading records a result, and React's development double-run must not see the
    // attempt that grading just cleared and fall back to the briefing.
    const resumedRef = useRef(false);
    useEffect(() => {
        if (resumedRef.current) return;
        resumedRef.current = true;
        const saved = loadAttempt(course, examTaskIds);
        if (!saved) {
            setPhase({ name: "briefing" });
            return;
        }
        if (isExpired(saved, Date.now())) {
            setPhase({ name: "results", outcome: finishAttempt(saved, "timeout") });
            return;
        }
        attemptRef.current = saved;
        finishedRef.current = false;
        setPhase({ name: "running", attempt: saved, journals: loadJournals(course, saved.taskIds) });
    }, [course, finishAttempt]);

    const locked = state === "locked";
    const start = useCallback(() => {
        const pool = examTasks[course];
        if (locked || pool.length === 0) return;
        const drawn = drawExamTasks(pool, progressManager.getExamRecord(course)?.lastTaskIds ?? []);
        const attempt = createAttempt(course, drawn, Date.now());
        clearAttempt(course);
        saveAttempt(attempt);
        attemptRef.current = attempt;
        finishedRef.current = false;
        setPhase({ name: "running", attempt, journals: {} });
        window.scrollTo({ top: 0 });
    }, [course, locked, progressManager]);

    // Writes through a ref first, so several commands in one line (`git add . && git commit`)
    // each build on the state the previous one left, before React has rendered any of them.
    const updateAttempt = useCallback((change: (attempt: ExamAttempt) => ExamAttempt) => {
        const current = attemptRef.current;
        if (!current) return;
        const next = change(current);
        if (next === current) return;
        attemptRef.current = next;
        saveAttempt(next);
        setPhase(phase => (phase.name === "running" ? { ...phase, attempt: next } : phase));
    }, []);

    const finish = useCallback(
        (reason: ExamEndReason) => {
            const attempt = attemptRef.current;
            if (!attempt || finishedRef.current) return;
            finishedRef.current = true;
            setPhase({ name: "results", outcome: finishAttempt(attempt, reason) });
            window.scrollTo({ top: 0 });
        },
        [finishAttempt],
    );

    const runningTasks = useMemo(
        () => (phase.name === "running" ? tasksOf(phase.attempt.taskIds) : []),
        // Only the drawn ids matter; the attempt object changes with every solved task.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [phase.name === "running" ? phase.attempt.taskIds.join("|") : ""],
    );

    if (phase.name === "loading") {
        return <div className="min-h-[60vh]" aria-busy="true" />;
    }

    if (phase.name === "running") {
        return (
            <ExamRunner
                course={course}
                attempt={phase.attempt}
                tasks={runningTasks}
                initialJournals={phase.journals}
                updateAttempt={updateAttempt}
                onFinish={finish}
            />
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 sm:py-12">
            {phase.name === "results" ? (
                <ExamResults
                    outcome={phase.outcome}
                    tasks={tasksOf(phase.outcome.taskIds)}
                    onRetry={locked ? () => setPhase({ name: "briefing" }) : start}
                />
            ) : (
                <ExamBriefing
                    course={course}
                    courseTitle={t(`difficulty.${course}.description`)}
                    state={state}
                    record={record}
                    completedLevels={progress.completedLevels}
                    onStart={start}
                />
            )}
        </div>
    );
}
