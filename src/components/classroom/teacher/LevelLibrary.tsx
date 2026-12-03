"use client";

import { useId, useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Check, ChevronRight, GripVertical, ListPlus, Plus, Search, X } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useLanguage } from "~/contexts/LanguageContext";
import { levelCatalog, type CatalogLevel, type CatalogStage } from "~/lib/classroom";
import type { LevelRef } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { usePlural } from "./hooks";
import { stageCoverage, type Plan } from "./planList";
import { fillTemplate } from "~/lib/fillTemplate";

/** dnd-kit ids for library rows. The plan uses its own prefix, so one ref can be in both at once. */
export const LIBRARY_PREFIX = "lib:";

export interface LibraryDragData {
    kind: "library";
    ref: LevelRef;
}

/** Lowercase, accents folded: "Einführung" is found by "einfuhrung", as people actually type. */
function fold(text: string, language: string): string {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase(language);
}

/**
 * Every level in the game, grouped course → stage the way the game teaches them, to pick from.
 *
 * Levels already in the plan stay in place and show a lime check instead of disappearing, so the
 * library never reshuffles under the pointer and a teacher can see what is left of a stage. On a
 * wide screen each row can be dragged into the plan; everywhere the + key adds it to the end.
 */
export function LevelLibrary({
    plan,
    full,
    draggable,
    onToggle,
    onAddStage,
    className,
    listClassName,
}: {
    plan: Plan;
    /** The plan is at the Worker's limit: nothing more can be added. */
    full: boolean;
    /** Rows can be dragged into the plan (the two-pane layout, not the dialog). */
    draggable: boolean;
    onToggle: (ref: LevelRef) => void;
    onAddStage: (stage: CatalogStage) => void;
    className?: string;
    listClassName?: string;
}) {
    const { t, language } = useLanguage();
    const plural = usePlural();
    const id = useId();
    const [query, setQuery] = useState("");
    // An empty plan opens on the first stage, so the first thing a new class shows is levels to
    // pick, not a wall of closed headings. A plan with levels opens collapsed: the teacher came back
    // to change it and knows where to look.
    const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
        const first = levelCatalog()[0]?.stages[0]?.stageId;
        return new Set(plan.length === 0 && first ? [first] : []);
    });

    const inPlan = useMemo(() => new Set(plan), [plan]);
    const terms = useMemo(() => fold(query, language).split(/\s+/).filter(Boolean), [query, language]);
    const searching = terms.length > 0;

    // Not memoised: 55 short strings fold in well under a millisecond, and `t` is a new function on
    // every provider render, so a memo keyed on it would recompute anyway.
    const groups = levelCatalog()
        .map(course => ({
            course,
            stages: course.stages
                .map(stage => {
                    const stageName = t(stage.nameKey);
                    const levels = !searching
                        ? stage.levels
                        : stage.levels.filter(level => {
                              const haystack = fold(`${t(level.nameKey)} ${stageName} ${level.ref}`, language);
                              return terms.every(term => haystack.includes(term));
                          });
                    return { stage, stageName, levels };
                })
                .filter(entry => entry.levels.length > 0),
        }))
        .filter(group => group.stages.length > 0);
    const matches = groups.reduce((sum, group) => sum + group.stages.reduce((n, s) => n + s.levels.length, 0), 0);

    const toggleStage = (stageId: string) =>
        setExpanded(current => {
            const next = new Set(current);
            if (next.has(stageId)) next.delete(stageId);
            else next.add(stageId);
            return next;
        });

    return (
        <div className={cn("flex min-h-0 flex-col", className)}>
            <div className="relative">
                <label htmlFor={`${id}-search`} className="sr-only">
                    {t("classroom.teacher.library.search")}
                </label>
                <Search
                    className="text-gm-ink-dim pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    aria-hidden="true"
                />
                <Input
                    id={`${id}-search`}
                    type="search"
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder={t("classroom.teacher.library.searchPlaceholder")}
                    autoComplete="off"
                    spellCheck={false}
                    className="ps-10 pe-11 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label={t("classroom.teacher.library.clearSearch")}
                        className="text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[0.6rem] focus-visible:outline-3">
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
            <p role="status" className="sr-only">
                {searching ? plural("classroom.teacher.library.results", matches) : ""}
            </p>

            <div className={cn("mt-4 min-h-0", listClassName)}>
                {groups.length === 0 ? (
                    <div className="border-gm-line rounded-2xl border-2 border-dashed px-4 py-8 text-center">
                        <p className="text-gm-ink-soft text-sm [overflow-wrap:anywhere]">
                            {fillTemplate(t("classroom.teacher.library.noMatch"), { query: query.trim() })}
                        </p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={() => setQuery("")}>
                            {t("classroom.teacher.library.clearSearch")}
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {groups.map(({ course, stages }) => (
                            <section key={course.id} aria-labelledby={`${id}-${course.id}`}>
                                <h3
                                    id={`${id}-${course.id}`}
                                    className="text-gm-ink-soft mb-2 flex items-center gap-2 text-xs font-semibold">
                                    <span className="bg-gm-grape text-gm-ink rounded-full px-2.5 py-0.5">
                                        {t(course.nameKey)}
                                    </span>
                                    <span className="bg-gm-line h-0.5 flex-1 rounded-full" aria-hidden="true" />
                                </h3>
                                <ul className="space-y-1">
                                    {stages.map(({ stage, stageName, levels }) => (
                                        <StageGroup
                                            key={stage.stageId}
                                            stage={stage}
                                            stageName={stageName}
                                            levels={levels}
                                            open={searching || expanded.has(stage.stageId)}
                                            onToggleOpen={() => toggleStage(stage.stageId)}
                                            locked={searching}
                                            plan={plan}
                                            inPlan={inPlan}
                                            full={full}
                                            draggable={draggable}
                                            onToggle={onToggle}
                                            onAddStage={onAddStage}
                                            listId={`${id}-${stage.stageId}`}
                                        />
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function StageGroup({
    stage,
    stageName,
    levels,
    open,
    onToggleOpen,
    locked,
    plan,
    inPlan,
    full,
    draggable,
    onToggle,
    onAddStage,
    listId,
}: {
    stage: CatalogStage;
    stageName: string;
    /** The levels to show: all of them, or the search matches. */
    levels: CatalogLevel[];
    open: boolean;
    onToggleOpen: () => void;
    /** While searching, every stage with a match is open and stays open. */
    locked: boolean;
    plan: Plan;
    inPlan: ReadonlySet<LevelRef>;
    full: boolean;
    draggable: boolean;
    onToggle: (ref: LevelRef) => void;
    onAddStage: (stage: CatalogStage) => void;
    listId: string;
}) {
    const { t, language } = useLanguage();
    const coverage = stageCoverage(
        plan,
        stage.levels.map(level => level.ref),
    );
    const allIn = coverage.inPlan === coverage.total;
    const addDisabled = allIn || full;

    return (
        <li>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={listId}
                    onClick={locked ? undefined : onToggleOpen}
                    aria-disabled={locked || undefined}
                    className="hover:bg-gm-deep focus-visible:outline-gm-cyan flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-start transition-colors duration-150 focus-visible:outline-3 aria-disabled:cursor-default aria-disabled:hover:bg-transparent">
                    <ChevronRight
                        className={cn(
                            "text-gm-ink-dim h-4 w-4 shrink-0 transition-transform duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                            open ? "rotate-90" : "rtl:rotate-180",
                        )}
                        aria-hidden="true"
                    />
                    <span className="text-lg leading-none" aria-hidden="true">
                        {stage.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="text-gm-ink block truncate text-sm font-semibold">{stageName}</span>
                        <span dir="ltr" className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                            {stage.stageId}
                        </span>
                    </span>
                    <span
                        dir="ltr"
                        className={cn(
                            "gm-chip shrink-0 [font-family:var(--font-code)] tabular-nums",
                            allIn
                                ? "bg-gm-lime text-gm-void"
                                : coverage.inPlan > 0
                                  ? "border-gm-lime-edge text-gm-lime bg-transparent"
                                  : "border-gm-line text-gm-ink-dim bg-transparent",
                        )}>
                        {allIn && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
                        {coverage.inPlan}/{coverage.total}
                        <span className="sr-only">
                            {" "}
                            {fillTemplate(
                                t("classroom.teacher.library.coverage"),
                                {
                                    done: coverage.inPlan,
                                    total: coverage.total,
                                },
                                language,
                            )}
                        </span>
                    </span>
                </button>
                <Button
                    variant="outline"
                    size="sm"
                    className="aria-disabled:hover:border-gm-line h-11 shrink-0 px-3 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:translate-y-0 aria-disabled:hover:shadow-[0_4px_0_var(--color-gm-line)]"
                    aria-disabled={addDisabled || undefined}
                    onClick={() => !addDisabled && onAddStage(stage)}
                    aria-label={fillTemplate(
                        allIn
                            ? t("classroom.teacher.library.stageAllIn")
                            : t("classroom.teacher.library.addStageLabel"),
                        { stage: stageName },
                    )}
                    title={fillTemplate(
                        allIn
                            ? t("classroom.teacher.library.stageAllIn")
                            : t("classroom.teacher.library.addStageLabel"),
                        { stage: stageName },
                    )}>
                    {allIn ? (
                        <Check className="text-gm-lime h-4 w-4" aria-hidden="true" />
                    ) : (
                        <ListPlus className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{t("classroom.teacher.library.addStage")}</span>
                </Button>
            </div>

            {open && (
                <ul id={listId} className="mt-1 mb-2 space-y-1.5 ps-6">
                    {levels.map(level =>
                        draggable ? (
                            <DraggableLevelRow
                                key={level.ref}
                                level={level}
                                added={inPlan.has(level.ref)}
                                full={full}
                                onToggle={onToggle}
                            />
                        ) : (
                            <LevelRow
                                key={level.ref}
                                level={level}
                                added={inPlan.has(level.ref)}
                                full={full}
                                onToggle={onToggle}
                            />
                        ),
                    )}
                </ul>
            )}
        </li>
    );
}

interface RowProps {
    level: CatalogLevel;
    added: boolean;
    full: boolean;
    onToggle: (ref: LevelRef) => void;
}

/**
 * The drag source is the row's body and only answers to a mouse or a finger. Keyboard users have
 * the + key right next to it, which does the same thing in one press, so the row is not a second
 * tab stop that would only lead to the same place.
 */
function DraggableLevelRow(props: RowProps) {
    const { listeners, setNodeRef, isDragging } = useDraggable({
        id: `${LIBRARY_PREFIX}${props.level.ref}`,
        data: { kind: "library", ref: props.level.ref } satisfies LibraryDragData,
        disabled: props.added || props.full,
    });
    const pointerOnly = listeners ? { onMouseDown: listeners.onMouseDown, onTouchStart: listeners.onTouchStart } : {};

    return (
        <LevelRow
            {...props}
            rowRef={setNodeRef}
            dragging={isDragging}
            handleProps={pointerOnly}
            canDrag={!props.added && !props.full}
        />
    );
}

function LevelRow({
    level,
    added,
    full,
    onToggle,
    rowRef,
    dragging = false,
    handleProps,
    canDrag = false,
}: RowProps & {
    rowRef?: (node: HTMLElement | null) => void;
    dragging?: boolean;
    handleProps?: Record<string, unknown>;
    canDrag?: boolean;
}) {
    const { t } = useLanguage();
    const name = t(level.nameKey);
    const blocked = full && !added;

    return (
        <li
            ref={rowRef}
            className={cn(
                "flex items-center gap-2 rounded-xl border-2 py-1 ps-2 pe-1 transition-[border-color,opacity] duration-150",
                added ? "border-gm-lime-edge/70 bg-gm-void" : "border-gm-line bg-gm-void",
                canDrag && "hover:border-gm-grape-hi",
                dragging && "border-dashed opacity-40",
            )}>
            <span
                {...handleProps}
                className={cn(
                    "flex min-w-0 flex-1 items-center gap-2.5 py-1 select-none",
                    canDrag && "cursor-grab touch-manipulation active:cursor-grabbing",
                )}>
                {canDrag && <GripVertical className="text-gm-ink-dim h-4 w-4 shrink-0" aria-hidden="true" />}
                <span className="text-base leading-none" aria-hidden="true">
                    {level.icon}
                </span>
                <span className="min-w-0">
                    <span
                        className={cn(
                            "block truncate text-sm font-semibold",
                            added ? "text-gm-ink-soft" : "text-gm-ink",
                        )}>
                        {name}
                    </span>
                    <span dir="ltr" className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                        {level.ref}
                    </span>
                </span>
            </span>
            <button
                type="button"
                aria-pressed={added}
                aria-disabled={blocked || undefined}
                aria-label={fillTemplate(t("classroom.teacher.library.toggle"), { level: name })}
                title={
                    added
                        ? t("classroom.teacher.library.inPlan")
                        : blocked
                          ? t("classroom.teacher.plan.full")
                          : t("classroom.teacher.library.add")
                }
                onClick={() => !blocked && onToggle(level.ref)}
                className={cn(
                    "focus-visible:outline-gm-cyan flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[0.8rem] border-2 transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                    "active:translate-y-[3px] motion-reduce:transition-colors motion-reduce:active:translate-y-0",
                    added
                        ? "border-gm-lime-edge bg-gm-lime text-gm-void shadow-[0_3px_0_var(--color-gm-lime-edge)] active:shadow-[0_0_0_var(--color-gm-lime-edge)]"
                        : "border-gm-line bg-gm-night text-gm-ink hover:border-gm-grape-hi shadow-[0_3px_0_var(--color-gm-line)] active:shadow-[0_0_0_var(--color-gm-line)]",
                    blocked && "cursor-not-allowed opacity-50 active:translate-y-0",
                )}>
                {added ? (
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                ) : (
                    <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                )}
            </button>
        </li>
    );
}
