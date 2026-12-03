"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, BarChart3, CalendarClock, Eye, ListOrdered, Settings2, Users } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { useLanguage } from "~/contexts/LanguageContext";
import { classHref, cleanLevelRefs, dueState } from "~/lib/classroom";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { ConfirmDialog } from "./ConfirmDialog";
import { formatDate } from "./format";
import { useLeaveGuard, useNow, usePlural, useUnsavedChangesWarning } from "./hooks";
import { InvitePanel } from "./InvitePanel";
import { LevelsTab } from "./LevelsTab";
import { samePlan, type Plan } from "./planList";
import type { MemberSort } from "./progress";
import { ProgressTab } from "./ProgressTab";
import {
    parseSettingsEdits,
    settingsEdits,
    settingsFromDetail,
    withEdits,
    type SettingsEdits,
    type SettingsValues,
} from "./settings";
import { SettingsTab } from "./SettingsTab";

type Tab = "progress" | "levels" | "settings";
const TABS: readonly Tab[] = ["progress", "levels", "settings"];
const TAB_ICONS = { progress: BarChart3, levels: ListOrdered, settings: Settings2 } as const;

interface Drafts {
    /** The class these drafts belong to; a different class starts clean. */
    id: number;
    plan: Plan | null;
    /**
     * Only the settings the teacher changed, never a copy of the whole form: laid over the class
     * as it is now, a setting changed elsewhere since (another tab, another device) shows its new
     * value and is not sent back on the next save.
     */
    settings: SettingsEdits | null;
}

/** A new value, or a function of the current one, the way React's `setState` takes it. */
export type DraftUpdate<T> = T | null | ((current: T | null) => T | null);

const DRAFTS_KEY = (id: number) => `gm-class-drafts:${id}`;

/**
 * Unsaved edits kept for this tab, so the browser's Back button (which nothing can hold back in a
 * client-side app) and an accidental trip elsewhere cost nothing: coming back to the class brings
 * the draft back, with the save bar showing it. sessionStorage, so it never outlives the tab.
 */
function readStoredDrafts(id: number): Drafts {
    const empty: Drafts = { id, plan: null, settings: null };
    try {
        const raw = sessionStorage.getItem(DRAFTS_KEY(id));
        if (!raw) return empty;
        const parsed = JSON.parse(raw) as { plan?: unknown; settings?: unknown };
        const plan =
            Array.isArray(parsed.plan) && parsed.plan.every(ref => typeof ref === "string")
                ? cleanLevelRefs(parsed.plan as string[])
                : null;
        return { id, plan, settings: parseSettingsEdits(parsed.settings) };
    } catch {
        return empty;
    }
}

function storeDrafts(drafts: Drafts): void {
    try {
        if (drafts.plan === null && drafts.settings === null) sessionStorage.removeItem(DRAFTS_KEY(drafts.id));
        else
            sessionStorage.setItem(
                DRAFTS_KEY(drafts.id),
                JSON.stringify({ plan: drafts.plan, settings: drafts.settings }),
            );
    } catch {
        // Without storage the drafts live as long as the page, as before.
    }
}

/**
 * The owner's view of one class: who is in it and how far they got, which levels it holds, and
 * its settings, under a header that always shows how to invite people.
 *
 * Unsaved edits to the plan and the settings live here rather than in their tabs, because the
 * tabs unmount when hidden. Switching to Progress to check something and back to Levels keeps the
 * half-built plan, and leaving the page with edits pending asks first.
 */
export function ClassDashboard({
    detail,
    loadedAt,
    onDetailChange,
    initialTab,
}: {
    detail: TeacherClassDetail;
    /**
     * When `detail` was last read from the Worker. Kept by the page, which outlives this dashboard
     * (the student view replaces it for a while), so data read long ago is never taken for fresh.
     */
    loadedAt: number;
    /**
     * A new class to show. `patch` marks a change made here without reading the class again (a
     * removed student, a new join code): the progress in it is as old as it was.
     */
    onDetailChange: (detail: TeacherClassDetail, options?: { patch?: boolean }) => void;
    initialTab?: "progress" | "levels" | "settings";
}) {
    const { t, language } = useLanguage();
    const plural = usePlural();
    const now = useNow(60_000);
    const baseId = useId();

    const [tab, setTab] = useState<Tab>(initialTab ?? "progress");
    const triggers = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
    const [sort, setSort] = useState<MemberSort>("name");
    const [leave, setLeave] = useState<{ proceed: () => void } | null>(null);

    const [stored, setDrafts] = useState<Drafts>(() => readStoredDrafts(detail.id));
    const forClass = (current: Drafts): Drafts =>
        current.id === detail.id ? current : { id: detail.id, plan: null, settings: null };
    const drafts = forClass(stored);

    const baseline = useMemo(() => cleanLevelRefs(detail.levels), [detail.levels]);
    const plan = drafts.plan ?? baseline;
    const planDirty = drafts.plan !== null && !samePlan(drafts.plan, baseline);

    const savedSettings = useMemo(() => settingsFromDetail(detail), [detail]);
    // A change that now matches the class (saved meanwhile, or made the same elsewhere) is none.
    const settingsChanges = drafts.settings
        ? settingsEdits(withEdits(savedSettings, drafts.settings), savedSettings)
        : null;
    const settingsDraft = settingsChanges ? withEdits(savedSettings, settingsChanges) : null;
    const settingsDirty = settingsChanges !== null;
    const dirty = planDirty || settingsDirty;

    // Functional, like `setState`: a save that comes back after its tab was swapped for another
    // one (and the teacher kept editing there) works on the live draft, not on what it last saw.
    const changePlan = (next: DraftUpdate<Plan>) =>
        setDrafts(current => {
            const base = forClass(current);
            return { ...base, plan: typeof next === "function" ? next(base.plan) : next };
        });
    const changeSettings = (next: DraftUpdate<SettingsValues>) =>
        setDrafts(current => {
            const base = forClass(current);
            const shown = base.settings ? withEdits(savedSettings, base.settings) : null;
            const values = typeof next === "function" ? next(shown) : next;
            return { ...base, settings: values ? settingsEdits(values, savedSettings) : null };
        });

    useUnsavedChangesWarning(dirty);

    const patchDetail = (next: TeacherClassDetail) => onDetailChange(next, { patch: true });
    // Every in-site link while edits are pending (the top bar, the footer, "All classes", the
    // student view) asks first, the same way.
    useLeaveGuard(dirty, proceed => setLeave({ proceed }));

    // Only what is really unsaved is kept: a draft that matches the saved class is no draft.
    const keepPlan = planDirty ? drafts.plan : null;
    const keepSettings = settingsChanges ? JSON.stringify(settingsChanges) : null;
    useEffect(() => {
        storeDrafts({
            id: detail.id,
            plan: keepPlan,
            settings: keepSettings === null ? null : (JSON.parse(keepSettings) as SettingsEdits),
        });
    }, [detail.id, keepPlan, keepSettings]);

    /** Switch tabs from inside a panel ("pick levels"): the same path as a click on the tab itself. */
    const goTo = (next: Tab) => {
        const trigger = triggers.current[next];
        trigger?.click();
        trigger?.focus();
    };

    /** Arrow keys move between tabs (mirrored in RTL), Home and End jump to the ends. */
    const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const index = TABS.indexOf(tab);
        const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
        const target =
            event.key === "ArrowRight"
                ? index + forward
                : event.key === "ArrowLeft"
                  ? index - forward
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? TABS.length - 1
                      : null;
        if (target === null) return;
        event.preventDefault();
        goTo(TABS[(target + TABS.length) % TABS.length]!);
    };

    const due = dueState(detail.dueAt, new Date(now));
    const memberCount = detail.members.length;

    return (
        <div className="min-w-0">
            <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <Link
                        href="/classroom"
                        className="text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan -ms-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3">
                        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                        {t("classroom.teacher.back")}
                    </Link>
                    <h1 className="font-display text-gm-ink mt-1 text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                        {detail.name}
                    </h1>
                    <p className="text-gm-ink-soft mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                        <span className="inline-flex items-center gap-1.5">
                            <Users className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                            <span className="tabular-nums">{plural("classroom.teacher.students", memberCount)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ListOrdered className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                            <span className="tabular-nums">{plural("classroom.teacher.levels", baseline.length)}</span>
                        </span>
                        {detail.dueAt && due !== "none" && (
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1.5",
                                    due === "overdue" && "text-gm-coral",
                                    due === "soon" && "text-gm-ink",
                                )}>
                                {due === "overdue" ? (
                                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                    <CalendarClock className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                                )}
                                {t(due === "overdue" ? "classroom.teacher.duePast" : "classroom.teacher.due").replace(
                                    "{date}",
                                    formatDate(detail.dueAt, language),
                                )}
                            </span>
                        )}
                        {detail.sequential && (
                            <span className="gm-chip border-gm-line text-gm-ink-soft">
                                {t("classroom.teacher.sequentialChip")}
                            </span>
                        )}
                    </p>
                </div>

                <Button asChild variant="outline" className="self-start">
                    <Link href={classHref(detail.id, { preview: "1" })}>
                        <Eye className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.preview")}
                    </Link>
                </Button>
            </header>

            {/* Always here, whatever the tab: inviting is the one thing a teacher needs from every view. */}
            <section aria-label={t("classroom.teacher.invite.label")} className="gm-panel mt-6 p-4 sm:p-5">
                <InvitePanel code={detail.code} joinOpen={detail.joinOpen} />
            </section>

            <Tabs defaultValue={tab} className="mt-8">
                <TabsList
                    role="tablist"
                    aria-label={t("classroom.teacher.tabsLabel")}
                    onKeyDown={onTabKeyDown}
                    className="max-w-full overflow-x-auto">
                    {TABS.map(value => {
                        const Icon = TAB_ICONS[value];
                        const selected = tab === value;
                        const unsaved = (value === "levels" && planDirty) || (value === "settings" && settingsDirty);
                        return (
                            <TabsTrigger
                                key={value}
                                value={value}
                                ref={node => {
                                    triggers.current[value] = node;
                                }}
                                role="tab"
                                id={`${baseId}-tab-${value}`}
                                aria-selected={selected}
                                aria-controls={selected ? `${baseId}-panel-${value}` : undefined}
                                tabIndex={selected ? 0 : -1}
                                onClickCapture={() => setTab(value)}
                                className="min-h-11 sm:min-h-0">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                                {t(`classroom.teacher.tab.${value}`)}
                                {unsaved && (
                                    <>
                                        <span className="bg-gm-gold h-2 w-2 rounded-full" aria-hidden="true" />
                                        <span className="sr-only">{t("classroom.teacher.tab.unsaved")}</span>
                                    </>
                                )}
                            </TabsTrigger>
                        );
                    })}
                </TabsList>

                {TABS.map(value => (
                    <TabsContent
                        key={value}
                        value={value}
                        role="tabpanel"
                        id={`${baseId}-panel-${value}`}
                        aria-labelledby={`${baseId}-tab-${value}`}
                        className="mt-6">
                        {value === "progress" && (
                            <ProgressTab
                                detail={detail}
                                loadedAt={loadedAt}
                                onDetailChange={onDetailChange}
                                onDetailPatch={patchDetail}
                                sort={sort}
                                onSortChange={setSort}
                                onGoTo={goTo}
                            />
                        )}
                        {value === "levels" && (
                            <LevelsTab
                                detail={detail}
                                plan={plan}
                                baseline={baseline}
                                onPlanChange={changePlan}
                                onDetailChange={onDetailChange}
                            />
                        )}
                        {value === "settings" && (
                            <SettingsTab
                                detail={detail}
                                onDetailChange={onDetailChange}
                                onDetailPatch={patchDetail}
                                draft={settingsDraft}
                                onDraftChange={changeSettings}
                            />
                        )}
                    </TabsContent>
                ))}
            </Tabs>

            <ConfirmDialog
                open={leave !== null}
                onOpenChange={open => !open && setLeave(null)}
                title={t("classroom.teacher.leave.title")}
                description={<p>{t("classroom.teacher.leave.body")}</p>}
                confirmLabel={t("classroom.teacher.leave.confirm")}
                onConfirm={() => {
                    const proceed = leave?.proceed;
                    setLeave(null);
                    proceed?.();
                }}
            />
        </div>
    );
}
