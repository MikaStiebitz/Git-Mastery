"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ListOrdered, Loader2, Lock, RefreshCw, Star, Users } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useClassError } from "~/components/classroom/useClassError";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { cleanLevelRefs } from "~/lib/classroom";
import { getClass, type TeacherClassDetail } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { AUTO_REFRESH_CHECK_MS, INTERACTION_EVENTS, shouldAutoRefresh } from "./autoRefresh";
import { relativeTime } from "./format";
import { useLatest, useNow } from "./hooks";
import { InvitePanel } from "./InvitePanel";
import { ProgressMatrix } from "./ProgressMatrix";
import { sortMembers, type MemberSort } from "./progress";
import { StudentDialog } from "./StudentDialog";
import { fillTemplate } from "~/lib/fillTemplate";

/**
 * The Progress tab: the student × level matrix with its sort, legend and refresh, or, until there
 * is something to show, what to do next (share the code, pick levels).
 */
export function ProgressTab({
    detail,
    onDetailChange,
    onDetailPatch = onDetailChange,
    sort,
    onSortChange,
    onGoTo,
    loadedAt,
}: {
    detail: TeacherClassDetail;
    /**
     * When `detail` arrived from the Worker. The dashboard keeps it, since this tab unmounts while
     * another one shows and must not take data loaded twenty minutes ago for fresh on coming back.
     */
    loadedAt: number;
    onDetailChange: (detail: TeacherClassDetail) => void;
    /**
     * For a change made here without reading the class again (a removed student, a new join code).
     * The dashboard keeps its load time for these, so the progress shown is not taken for fresh.
     * Defaults to `onDetailChange`.
     */
    onDetailPatch?: (detail: TeacherClassDetail) => void;
    sort: MemberSort;
    onSortChange: (sort: MemberSort) => void;
    onGoTo: (tab: "levels" | "settings") => void;
}) {
    const { t, language } = useLanguage();
    const auth = useAuth();
    const describe = useClassError();
    const now = useNow(30_000);
    const headingId = useId();

    const [openName, setOpenName] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const inFlight = useRef(false);
    /** When the last load started (or, before this tab asked for one, when the shown data arrived). */
    const lastLoadAt = useRef(loadedAt);
    const matrixRef = useRef<HTMLDivElement>(null);
    const emptyHeading = useRef<HTMLHeadingElement>(null);

    const levels = useMemo(() => cleanLevelRefs(detail.levels), [detail.levels]);
    const members = useMemo(
        () => sortMembers(detail.members, levels, sort, language),
        [detail.members, levels, sort, language],
    );
    const openMember = openName === null ? null : (detail.members.find(m => m.username === openName) ?? null);

    // Read through a ref so the interval below is set up once, not restarted by every render.
    const latest = useLatest({ detail, onDetailChange, authed: auth.authed, describe, t });

    /**
     * Re-read the class. A quiet (automatic) refresh never shows an error, it only leaves the
     * "updated" time where it was; a teacher who pressed the button hears about a failure.
     */
    const refresh = useCallback(
        async (quiet: boolean) => {
            if (inFlight.current) return;
            inFlight.current = true;
            lastLoadAt.current = Date.now();
            if (!quiet) setRefreshing(true);
            const { detail: current, authed } = latest.current;
            const result = await authed(token => getClass(token, current.id));
            inFlight.current = false;
            setRefreshing(false);
            if (result.ok) {
                // A student view would mean the class changed hands mid-session; keep what we have.
                if (result.view === "teacher") latest.current.onDetailChange(result.class);
                setError(null);
                if (!quiet) setNotice(latest.current.t("classroom.teacher.progress.refreshed"));
            } else if (!quiet) {
                setError(latest.current.describe(result));
            }
        },
        [latest],
    );

    // Refresh on our own every few minutes while the tab is visible, at once on coming back to a
    // tab whose data has gone stale, and not at all once nobody has touched the page for a long
    // while. `autoRefresh.ts` has the numbers and why they are what they are.
    useEffect(() => {
        let lastInteractionAt = Date.now();

        const check = () => {
            const due = shouldAutoRefresh({
                now: Date.now(),
                lastLoadAt: lastLoadAt.current,
                lastInteractionAt,
                visible: document.visibilityState === "visible",
            });
            if (due) void refresh(true);
        };
        const touched = () => {
            lastInteractionAt = Date.now();
        };
        const onVisibility = () => {
            if (document.visibilityState !== "visible") return;
            // Coming back to the tab is someone looking, so it counts, and may refresh at once.
            touched();
            check();
        };

        // Capture, so a control that stops an event from bubbling still counts as a touch.
        const options = { capture: true, passive: true } as const;
        for (const type of INTERACTION_EVENTS) window.addEventListener(type, touched, options);
        document.addEventListener("visibilitychange", onVisibility);
        const id = window.setInterval(check, AUTO_REFRESH_CHECK_MS);
        // Opening the tab on data that has gone stale meanwhile refreshes it at once.
        check();
        return () => {
            for (const type of INTERACTION_EVENTS) window.removeEventListener(type, touched, options);
            document.removeEventListener("visibilitychange", onVisibility);
            window.clearInterval(id);
        };
    }, [refresh]);

    // One live region for every state of the tab, first in each, so it stays the same element when
    // the tab changes state: removing the last student still announces it.
    const status = (
        <p role="status" className="sr-only">
            {notice}
        </p>
    );

    if (detail.members.length === 0) {
        return (
            <>
                {status}
                <section aria-labelledby={headingId} className="gm-panel px-5 py-10 text-center sm:px-10 sm:py-14">
                    <span
                        className="border-gm-grape-edge bg-gm-grape text-gm-ink mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 shadow-[0_4px_0_var(--color-gm-grape-edge)]"
                        aria-hidden="true">
                        <Users className="h-6 w-6" />
                    </span>
                    <h2
                        id={headingId}
                        ref={emptyHeading}
                        // Where focus goes when the last student is removed and the grid is gone.
                        tabIndex={-1}
                        className="font-display text-gm-ink mt-5 text-2xl [text-wrap:balance] [overflow-wrap:anywhere] outline-none sm:text-3xl sm:[overflow-wrap:normal]">
                        {t("classroom.teacher.progress.emptyTitle")}
                    </h2>
                    <p className="text-gm-ink-soft mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-pretty sm:text-base">
                        {t("classroom.teacher.progress.emptyLead")}
                    </p>

                    <InvitePanel code={detail.code} joinOpen={detail.joinOpen} size="hero" className="mt-8" />

                    {!detail.joinOpen && (
                        <p className="text-gm-ink-soft mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
                            <Lock className="text-gm-coral h-4 w-4" aria-hidden="true" />
                            {t("classroom.teacher.progress.closedHint")}
                            <Button variant="link" className="h-auto px-0" onClick={() => onGoTo("settings")}>
                                {t("classroom.teacher.progress.openSettings")}
                            </Button>
                        </p>
                    )}
                    {levels.length === 0 && (
                        <p className="text-gm-ink-soft mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
                            <ListOrdered className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                            {t("classroom.teacher.progress.noLevelsHint")}
                            <Button variant="link" className="h-auto px-0" onClick={() => onGoTo("levels")}>
                                {t("classroom.teacher.progress.pickLevels")}
                            </Button>
                        </p>
                    )}
                </section>
            </>
        );
    }

    if (levels.length === 0) {
        return (
            <>
                {status}
                <section aria-labelledby={headingId} className="gm-panel px-5 py-10 text-center sm:px-10 sm:py-14">
                    <span
                        className="border-gm-grape-edge bg-gm-grape text-gm-ink mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 shadow-[0_4px_0_var(--color-gm-grape-edge)]"
                        aria-hidden="true">
                        <ListOrdered className="h-6 w-6" />
                    </span>
                    <h2
                        id={headingId}
                        className="font-display text-gm-ink mt-5 text-2xl [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                        {t("classroom.teacher.progress.noLevelsTitle")}
                    </h2>
                    <p className="text-gm-ink-soft mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-pretty sm:text-base">
                        {t("classroom.teacher.progress.noLevelsLead")}
                    </p>
                    <Button className="mt-7" onClick={() => onGoTo("levels")}>
                        <ListOrdered className="h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.progress.pickLevels")}
                    </Button>
                </section>
            </>
        );
    }

    return (
        <>
            {status}
            <section aria-labelledby={headingId}>
                <h2 id={headingId} className="sr-only">
                    {t("classroom.teacher.tab.progress")}
                </h2>

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div
                        className="flex flex-wrap items-center gap-2"
                        role="group"
                        aria-label={t("classroom.teacher.progress.sortLabel")}>
                        {(["name", "progress"] as const).map(option => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={sort === option}
                                onClick={() => onSortChange(option)}
                                className={cn(
                                    "focus-visible:outline-gm-cyan min-h-11 cursor-pointer rounded-full border-2 px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 sm:min-h-9",
                                    sort === option
                                        ? "border-gm-grape-hi bg-gm-grape text-gm-ink"
                                        : "border-gm-line text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink",
                                )}>
                                {t(`classroom.teacher.progress.sort.${option}`)}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-gm-ink-dim text-xs">
                            {fillTemplate(t("classroom.teacher.progress.updated"), {
                                time: relativeTime(new Date(loadedAt).toISOString(), now, language),
                            })}
                        </span>
                        <Button variant="outline" size="sm" onClick={() => void refresh(false)} disabled={refreshing}>
                            {refreshing ? (
                                <Loader2
                                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                            ) : (
                                <RefreshCw className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                            )}
                            {t("classroom.teacher.progress.refresh")}
                        </Button>
                    </div>
                </div>

                {error && (
                    <p role="alert" className="text-gm-coral mb-3 text-sm">
                        {error}
                    </p>
                )}
                <div ref={matrixRef} className="gm-panel overflow-hidden">
                    <ProgressMatrix
                        levels={levels}
                        members={members}
                        now={now}
                        onOpenMember={setOpenName}
                        labelledBy={headingId}
                    />
                </div>

                <Legend />

                <StudentDialog
                    member={openMember}
                    levels={levels}
                    classId={detail.id}
                    className={detail.name}
                    now={now}
                    onClose={() => setOpenName(null)}
                    // The grid keeps one cell reachable by Tab; after a removal that is the next student's.
                    returnFocusFallback={() =>
                        matrixRef.current?.querySelector<HTMLElement>('[data-cell][tabindex="0"]') ??
                        emptyHeading.current
                    }
                    onRemoved={username => {
                        setOpenName(null);
                        const current = latest.current.detail;
                        onDetailPatch({ ...current, members: current.members.filter(m => m.username !== username) });
                        setNotice(fillTemplate(t("classroom.teacher.student.removed"), { name: username }));
                    }}
                />
            </section>
        </>
    );
}

/** What the cells mean, drawn with the cells themselves so the key needs no reading twice. */
function Legend() {
    const { t } = useLanguage();
    return (
        <ul className="text-gm-ink-dim mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <li className="flex items-center gap-2">
                <span
                    className="border-gm-lime-edge bg-gm-lime text-gm-void flex h-5 w-5 items-center justify-center rounded-md border-2"
                    aria-hidden="true">
                    <Check className="h-3 w-3" strokeWidth={3.5} />
                </span>
                {t("classroom.teacher.legend.done")}
            </li>
            <li className="flex items-center gap-2">
                <span className="border-gm-line bg-gm-deep h-5 w-5 rounded-md border-2" aria-hidden="true" />
                {t("classroom.teacher.legend.open")}
            </li>
            <li className="flex items-center gap-2">
                <span
                    className="bg-gm-lime text-gm-void rounded-[5px] px-1 [font-family:var(--font-code)] text-[9px] leading-[14px] font-bold"
                    aria-hidden="true">
                    HEAD
                </span>
                {t("classroom.teacher.legend.head")}
            </li>
            <li className="flex items-center gap-2">
                <Star className="fill-gm-gold text-gm-gold h-3.5 w-3.5" aria-hidden="true" />
                {t("classroom.teacher.legend.stars")}
            </li>
        </ul>
    );
}
