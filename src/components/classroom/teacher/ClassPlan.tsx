"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical, ListOrdered, X } from "lucide-react";

import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel } from "~/lib/classroom";
import type { LevelRef } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import type { Plan } from "./planList";
import { fillTemplate } from "~/lib/fillTemplate";

/** dnd-kit ids for plan items, and for the plan as a whole (the target of a drop into an empty plan). */
export const PLAN_PREFIX = "plan:";
export const PLAN_DROP_ID = "plan-drop";

export interface PlanDragData {
    kind: "plan";
    ref: LevelRef;
}

export type PlanControl = "handle" | "up" | "down" | "remove";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The class plan, drawn as the stage map draws a course: a lane down the start edge with a
 * numbered station per level. Every item can be dragged by its handle (mouse, touch, or the
 * keyboard: Space, arrows, Space), nudged with the up/down keys beside it, or removed.
 *
 * While a level is dragged in from the library the items stay put and a cyan marker shows where
 * it will land; cyan because that is the second line of history being merged into this one.
 */
export function ClassPlan({
    plan,
    numbers,
    dropIndex,
    acceptingDrop,
    isOver,
    fresh,
    onMove,
    onRemove,
    empty,
}: {
    plan: Plan;
    /** The number each station shows; while a plan item is dragged these are the projected positions. */
    numbers: ReadonlyMap<LevelRef, number>;
    /** Where a level dragged in from the library would land, or `null`. */
    dropIndex: number | null;
    /** A library level is being dragged, so the plan is a drop target. */
    acceptingDrop: boolean;
    /** That level is over the plan right now. */
    isOver: boolean;
    /** Levels that just arrived and get a moment of lime. */
    fresh: ReadonlySet<LevelRef>;
    onMove: (ref: LevelRef, delta: number) => void;
    onRemove: (ref: LevelRef) => void;
    /** What to say while the plan is empty. */
    empty: ReactNode;
}) {
    return (
        <div className="min-h-0">
            {plan.length === 0 ? (
                <div
                    className={cn(
                        "flex flex-col items-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors duration-150",
                        isOver ? "border-gm-cyan bg-gm-cyan/10" : "border-gm-line",
                    )}>
                    <span
                        className={cn(
                            "flex h-12 w-12 items-center justify-center rounded-full border-[3px] transition-colors duration-150",
                            acceptingDrop ? "border-gm-cyan text-gm-cyan" : "border-gm-line text-gm-ink-dim",
                        )}
                        aria-hidden="true">
                        <ListOrdered className="h-5 w-5" />
                    </span>
                    {empty}
                </div>
            ) : (
                <SortableContext items={plan.map(ref => `${PLAN_PREFIX}${ref}`)} strategy={verticalListSortingStrategy}>
                    <ol className="space-y-2">
                        {plan.map((ref, index) => (
                            <PlanItem
                                key={ref}
                                levelRef={ref}
                                index={index}
                                total={plan.length}
                                number={numbers.get(ref) ?? index + 1}
                                edge={
                                    dropIndex === null
                                        ? null
                                        : dropIndex === index
                                          ? "before"
                                          : dropIndex === plan.length && index === plan.length - 1
                                            ? "after"
                                            : null
                                }
                                fresh={fresh.has(ref)}
                                onMove={onMove}
                                onRemove={onRemove}
                            />
                        ))}
                    </ol>
                </SortableContext>
            )}
        </div>
    );
}

function PlanItem({
    levelRef,
    index,
    total,
    number,
    edge,
    fresh,
    onMove,
    onRemove,
}: {
    levelRef: LevelRef;
    index: number;
    total: number;
    number: number;
    edge: "before" | "after" | null;
    fresh: boolean;
    onMove: (ref: LevelRef, delta: number) => void;
    onRemove: (ref: LevelRef) => void;
}) {
    const { t, language } = useLanguage();
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
        id: `${PLAN_PREFIX}${levelRef}`,
        data: { kind: "plan", ref: levelRef } satisfies PlanDragData,
        attributes: { roleDescription: t("classroom.teacher.plan.handleRole") },
    });

    const level = catalogLevel(levelRef);
    const name = level ? t(level.nameKey) : levelRef;
    const first = index === 0;
    const last = index === total - 1;
    const label = (key: string) => fillTemplate(t(key), { level: name });

    return (
        <li
            ref={setNodeRef}
            style={{ transform: CSS.Translate.toString(transform), transition }}
            className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-x-3">
            {/* The lane from this station's centre to the next one's (6px offset + half a station,
                then the 8px gap and the same again), so it never runs past the last station. */}
            {!last && (
                <span
                    className="bg-gm-grape-edge absolute start-[22px] top-7 -bottom-9 w-1.5 -translate-x-1/2 rtl:translate-x-1/2"
                    aria-hidden="true"
                />
            )}

            <span
                className={cn(
                    "relative mt-1.5 flex h-11 w-11 items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-sm font-semibold tabular-nums transition-colors duration-500",
                    isDragging
                        ? "border-gm-grape-hi bg-gm-night text-gm-ink-dim border-dashed"
                        : fresh
                          ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                          : "border-gm-grape-hi bg-gm-void text-gm-ink",
                )}
                aria-hidden="true">
                {pad(number)}
            </span>

            <div
                className={cn(
                    "flex min-h-14 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 rounded-xl border-2 p-1 transition-colors duration-500",
                    isDragging
                        ? "border-gm-grape-hi border-dashed bg-transparent"
                        : fresh
                          ? "border-gm-lime-edge bg-gm-void"
                          : "border-gm-line bg-gm-void",
                )}>
                <PlanIconButton
                    ref={setActivatorNodeRef}
                    {...attributes}
                    {...listeners}
                    data-plan-control="handle"
                    data-plan-ref={levelRef}
                    aria-label={fillTemplate(
                        t("classroom.teacher.plan.handle"),
                        {
                            level: name,
                            position: index + 1,
                            total,
                        },
                        language,
                    )}
                    className="w-9 cursor-grab touch-none active:cursor-grabbing">
                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                </PlanIconButton>

                <span
                    className={cn(
                        "flex min-w-0 flex-1 basis-40 items-center gap-2.5 py-1",
                        isDragging && "opacity-30",
                    )}>
                    <span className="text-base leading-none" aria-hidden="true">
                        {level?.icon}
                    </span>
                    <span className="min-w-0">
                        <span className="text-gm-ink block truncate text-sm font-semibold" title={name}>
                            {name}
                        </span>
                        <span dir="ltr" className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                            {levelRef}
                        </span>
                    </span>
                </span>

                <span className={cn("ms-auto flex items-center", isDragging && "invisible")}>
                    <PlanIconButton
                        data-plan-control="up"
                        data-plan-ref={levelRef}
                        aria-label={label("classroom.teacher.plan.moveUp")}
                        title={label("classroom.teacher.plan.moveUp")}
                        aria-disabled={first || undefined}
                        onClick={() => !first && onMove(levelRef, -1)}>
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </PlanIconButton>
                    <PlanIconButton
                        data-plan-control="down"
                        data-plan-ref={levelRef}
                        aria-label={label("classroom.teacher.plan.moveDown")}
                        title={label("classroom.teacher.plan.moveDown")}
                        aria-disabled={last || undefined}
                        onClick={() => !last && onMove(levelRef, 1)}>
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </PlanIconButton>
                    <PlanIconButton
                        data-plan-control="remove"
                        data-plan-ref={levelRef}
                        tone="danger"
                        aria-label={label("classroom.teacher.plan.remove")}
                        title={label("classroom.teacher.plan.remove")}
                        onClick={() => onRemove(levelRef)}>
                        <X className="h-4 w-4" aria-hidden="true" />
                    </PlanIconButton>
                </span>
            </div>

            {edge && <DropMarker edge={edge} />}
        </li>
    );
}

/** Where a level from the library will land: a cyan station on the lane and a line across. */
function DropMarker({ edge }: { edge: "before" | "after" }) {
    return (
        <span
            className={cn(
                "pointer-events-none absolute inset-x-0 flex items-center",
                edge === "before" ? "-top-[11px]" : "-bottom-[11px]",
            )}
            aria-hidden="true">
            <span className="border-gm-cyan bg-gm-void ms-[15px] h-3.5 w-3.5 shrink-0 rounded-full border-[3px]" />
            <span className="bg-gm-cyan ms-[27px] h-[3px] flex-1 rounded-full" />
        </span>
    );
}

/**
 * The plan's small controls: flat until hovered so a long plan does not turn into a wall of
 * keycaps, with a full 44px target. `aria-disabled` rather than `disabled` at the ends of the
 * list, so the button that was just used keeps focus instead of dropping it on the page.
 */
const PlanIconButton = forwardRef<
    HTMLButtonElement,
    ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "neutral" | "danger"; [data: `data-${string}`]: string }
>(({ tone = "neutral", className, ...props }, ref) => (
    <button
        ref={ref}
        type="button"
        className={cn(
            "text-gm-ink-dim focus-visible:outline-gm-cyan flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[0.7rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2",
            "hover:bg-gm-deep aria-disabled:hover:text-gm-ink-dim aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent",
            tone === "danger" ? "hover:text-gm-coral" : "hover:text-gm-ink",
            className,
        )}
        {...props}
    />
));
PlanIconButton.displayName = "PlanIconButton";

/** What follows the pointer while a level is dragged: the item, lifted and tilted like a sticker. */
export function DragTicket({ levelRef, number }: { levelRef: LevelRef; number: number | null }) {
    const { t } = useLanguage();
    const level = catalogLevel(levelRef);
    const name = level ? t(level.nameKey) : levelRef;

    const ticket = (
        <div className="border-gm-grape-hi bg-gm-night flex h-full min-h-14 min-w-0 items-center gap-2.5 rounded-xl border-2 px-2.5 py-1 shadow-[6px_6px_0_0_var(--color-gm-grape)]">
            <GripVertical className="text-gm-ink-soft h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-base leading-none" aria-hidden="true">
                {level?.icon}
            </span>
            <span className="min-w-0">
                <span className="text-gm-ink block truncate text-sm font-semibold">{name}</span>
                <span dir="ltr" className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                    {levelRef}
                </span>
            </span>
        </div>
    );

    return (
        // The tilt lives on a custom property so the drop animation can straighten it as it lands.
        <div className="h-full [rotate:var(--gm-tilt,-1.5deg)] cursor-grabbing transition-[rotate] duration-200 ease-[var(--ease-out-expo)] motion-reduce:[rotate:0deg] rtl:[rotate:var(--gm-tilt,1.5deg)] motion-reduce:rtl:[rotate:0deg]">
            {number === null ? (
                ticket
            ) : (
                <div className="grid h-full grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-x-3">
                    <span className="border-gm-grape-hi bg-gm-void text-gm-ink mt-1.5 flex h-11 w-11 items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-sm font-semibold tabular-nums">
                        {pad(number)}
                    </span>
                    {ticket}
                </div>
            )}
        </div>
    );
}
