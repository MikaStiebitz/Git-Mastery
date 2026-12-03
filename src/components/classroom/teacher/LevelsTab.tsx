"use client";

import {
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    closestCenter,
    pointerWithin,
    useDroppable,
    useSensor,
    useSensors,
    type Active,
    type Announcements,
    type CollisionDetection,
    type DragEndEvent,
    type DragMoveEvent,
    type DragOverEvent,
    type DragStartEvent,
    type DropAnimation,
    type Over,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { getEventCoordinates } from "@dnd-kit/utilities";
import { Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { useClassError } from "~/components/classroom/useClassError";
import type { DraftUpdate } from "./ClassDashboard";
import { useReturnFocus } from "~/components/classroom/useReturnFocus";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel, type CatalogStage } from "~/lib/classroom";
import { CLASS_LIMITS, updateClass, type LevelRef, type TeacherClassDetail } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { ClassPlan, DragTicket, PLAN_DROP_ID, PLAN_PREFIX, type PlanControl, type PlanDragData } from "./ClassPlan";
import { ConfirmDialog } from "./ConfirmDialog";
import { useMediaQuery, usePlural, usePrefersReducedMotion } from "./hooks";
import { LevelLibrary, type LibraryDragData } from "./LevelLibrary";
import {
    insertLevel,
    insertLevels,
    isPlanFull,
    moveLevel,
    moveLevelBy,
    planDiff,
    removeLevel,
    samePlan,
    type Plan,
} from "./planList";
import { fillTemplate } from "~/lib/fillTemplate";

type DragData = LibraryDragData | PlanDragData;
type DragState = { kind: DragData["kind"]; ref: LevelRef } | null;

const noSubscribe = () => () => {};

function dataOf(item: Active | Over | null | undefined): DragData | undefined {
    const data = item?.data.current as Partial<DragData> | undefined;
    return data && (data.kind === "library" || data.kind === "plan") && typeof data.ref === "string"
        ? (data as DragData)
        : undefined;
}

/**
 * From the library, a level only targets the plan while the pointer is over the plan pane, and
 * then the nearest item decides where it lands. Within the plan, the nearest item's centre wins,
 * the usual rule for a vertical sortable list.
 */
const collisionDetection: CollisionDetection = args => {
    const items = args.droppableContainers.filter(container => String(container.id).startsWith(PLAN_PREFIX));
    if (dataOf(args.active)?.kind === "plan") return closestCenter({ ...args, droppableContainers: items });
    const within = pointerWithin(args);
    if (within.length === 0) return [];
    return items.length > 0 ? closestCenter({ ...args, droppableContainers: items }) : within;
};

/**
 * The Levels tab: the library and the class plan side by side from `lg`, and below that the
 * plan alone with the library one button away in a dialog. Edits are a draft held by the
 * dashboard (so switching tabs keeps them) until the save bar sends them.
 */
export function LevelsTab({
    detail,
    plan,
    baseline,
    onPlanChange,
    onDetailChange,
}: {
    detail: TeacherClassDetail;
    /** The draft, or the saved plan when there is no draft. */
    plan: Plan;
    /** The saved plan (known refs only), to compare against. */
    baseline: Plan;
    /** `null` drops the draft. A function gets the live draft, the way `setState` does. */
    onPlanChange: (plan: DraftUpdate<Plan>) => void;
    onDetailChange: (detail: TeacherClassDetail) => void;
}) {
    const { t, language } = useLanguage();
    const plural = usePlural();
    const auth = useAuth();
    const describe = useClassError();
    const reducedMotion = usePrefersReducedMotion();
    const wide = useMediaQuery("(min-width: 1024px)");
    const mounted = useSyncExternalStore(
        noSubscribe,
        () => true,
        () => false,
    );
    const libraryId = useId();
    const planId = useId();

    const [drag, setDrag] = useState<DragState>(null);
    const [dropIndex, setDropIndex] = useState<number | null>(null);
    const [overRef, setOverRef] = useState<LevelRef | null>(null);
    const [libraryOpen, setLibraryOpen] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const [fresh, setFresh] = useState<ReadonlySet<LevelRef>>(() => new Set());

    const freshTimer = useRef<number | undefined>(undefined);
    const noticeFrame = useRef<number | undefined>(undefined);
    const planRegion = useRef<HTMLDivElement>(null);
    const planHeading = useRef<HTMLHeadingElement>(null);
    const pendingFocus = useRef<{ ref: LevelRef | null; control: PlanControl } | null>(null);
    useEffect(
        () => () => {
            window.clearTimeout(freshTimer.current);
            cancelAnimationFrame(noticeFrame.current ?? 0);
        },
        [],
    );

    // Keyboard focus follows the item the teacher just moved, or lands on a neighbour when the
    // item is gone, instead of falling back to the top of the page.
    useLayoutEffect(() => {
        const target = pendingFocus.current;
        if (!target) return;
        pendingFocus.current = null;
        const element =
            target.ref === null
                ? planHeading.current
                : planRegion.current?.querySelector<HTMLElement>(
                      `[data-plan-control="${target.control}"][data-plan-ref="${target.ref}"]`,
                  );
        if (element && document.activeElement !== element) element.focus();
    }, [plan]);

    const dirty = !samePlan(plan, baseline);
    const full = isPlanFull(plan);
    const diff = planDiff(baseline, plan);
    // The dialog only exists below `lg`; growing the window closes it rather than stacking two libraries.
    const libraryDialogOpen = libraryOpen && !wide;
    const returnFromLibrary = useReturnFocus(libraryDialogOpen);

    const nameOf = (ref: LevelRef) => {
        const level = catalogLevel(ref);
        return level ? t(level.nameKey) : ref;
    };

    /** Polite announcements; cleared first so the same sentence twice is still heard twice. */
    const announce = (message: string) => {
        setNotice("");
        cancelAnimationFrame(noticeFrame.current ?? 0);
        noticeFrame.current = requestAnimationFrame(() => setNotice(message));
    };

    const flash = (refs: readonly LevelRef[]) => {
        if (refs.length === 0) return;
        setFresh(new Set(refs));
        window.clearTimeout(freshTimer.current);
        freshTimer.current = window.setTimeout(() => setFresh(new Set()), 1_200);
    };

    const change = (next: Plan, message?: string) => {
        if (next === plan) return;
        onPlanChange(samePlan(next, baseline) ? null : next);
        setError(null);
        if (message) announce(message);
    };

    const add = (ref: LevelRef, at?: number, quiet = false) => {
        const result = insertLevel(plan, ref, at);
        if (result.added.length === 0) {
            if (result.overflow > 0) announce(t("classroom.teacher.plan.full"));
            return;
        }
        change(
            result.plan,
            quiet
                ? undefined
                : fillTemplate(
                      t("classroom.teacher.plan.added"),
                      {
                          level: nameOf(ref),
                          position: result.plan.indexOf(ref) + 1,
                      },
                      language,
                  ),
        );
        flash(result.added);
    };

    /**
     * Takes a level out. Only the plan's own × hands focus on to a neighbour's ×, since the button
     * that was pressed is gone; the library's toggle stays where it is, and pressing it again must
     * put the level back rather than remove the next one.
     */
    const remove = (ref: LevelRef, fromPlan: boolean) => {
        const index = plan.indexOf(ref);
        const next = removeLevel(plan, ref);
        if (fromPlan) pendingFocus.current = { ref: next[index] ?? next[index - 1] ?? null, control: "remove" };
        change(next, fillTemplate(t("classroom.teacher.plan.removed"), { level: nameOf(ref) }));
    };

    const toggle = (ref: LevelRef) => (plan.includes(ref) ? remove(ref, false) : add(ref));

    const addStage = (stage: CatalogStage) => {
        const result = insertLevels(
            plan,
            stage.levels.map(level => level.ref),
        );
        if (result.added.length === 0) {
            if (result.overflow > 0) announce(t("classroom.teacher.plan.full"));
            return;
        }
        const message = fillTemplate(plural("classroom.teacher.plan.stageAdded", result.added.length), {
            stage: t(stage.nameKey),
        });
        change(result.plan, result.overflow > 0 ? `${message} ${t("classroom.teacher.plan.full")}` : message);
        flash(result.added);
    };

    const move = (ref: LevelRef, delta: number) => {
        const next = moveLevelBy(plan, ref, delta);
        if (next === plan) return;
        pendingFocus.current = { ref, control: delta < 0 ? "up" : "down" };
        change(
            next,
            fillTemplate(
                t("classroom.teacher.plan.moved"),
                {
                    level: nameOf(ref),
                    position: next.indexOf(ref) + 1,
                    total: next.length,
                },
                language,
            ),
        );
    };

    const save = async () => {
        setSaving(true);
        setError(null);
        const levels = [...plan];
        const result = await auth.authed(token => updateClass(token, detail.id, { levels }));
        setSaving(false);
        if (!result.ok) {
            setError(describe(result));
            return;
        }
        onDetailChange(result.class);
        // Edits made while the save was on its way stay a draft, now against the saved plan, so
        // the save bar keeps offering them instead of the answer quietly overwriting them. Read
        // from the live draft: this tab may have been swapped for another one in the meantime.
        onPlanChange(current =>
            current === null || samePlan(current, levels) || samePlan(current, result.class.levels) ? null : current,
        );
        announce(t("classroom.teacher.plan.saved"));
    };

    const discard = () => {
        onPlanChange(null);
        setError(null);
        announce(t("classroom.teacher.plan.discarded"));
    };

    // ── Dragging ─────────────────────────────────────────────────────────────

    const sensors = useSensors(
        // A click on + or a handle stays a click until the pointer has really moved.
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        // A short press, so a finger can still scroll the library without picking anything up.
        useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    // The pointer's own viewport position during a drag. dnd-kit's delta also counts what the page
    // and its scroll containers scrolled since the drag began, while `over.rect` is in viewport
    // coordinates, so after any scroll mid-drag start + delta lands below the real pointer.
    const pointerY = useRef<number | null>(null);
    const stopTracking = useRef<(() => void) | null>(null);
    const trackPointer = () => {
        stopTracking.current?.();
        const onPointer = (event: PointerEvent) => {
            pointerY.current = event.clientY;
        };
        const onTouch = (event: TouchEvent) => {
            const touch = event.touches[0];
            if (touch) pointerY.current = touch.clientY;
        };
        // Capture on the window runs before dnd-kit's own document listener, so the position is
        // already current when it reports the move.
        window.addEventListener("pointermove", onPointer, { passive: true, capture: true });
        window.addEventListener("touchmove", onTouch, { passive: true, capture: true });
        stopTracking.current = () => {
            window.removeEventListener("pointermove", onPointer, { capture: true });
            window.removeEventListener("touchmove", onTouch, { capture: true });
            stopTracking.current = null;
            pointerY.current = null;
        };
    };
    useEffect(() => () => stopTracking.current?.(), []);

    /** Where a library level would land: before or after the item under the pointer. */
    const insertionIndex = (event: DragMoveEvent | DragEndEvent): number | null => {
        const { active, over } = event;
        if (!over || dataOf(active)?.kind !== "library") return null;
        if (over.id === PLAN_DROP_ID) return plan.length;
        const target = dataOf(over);
        const index = target?.kind === "plan" ? plan.indexOf(target.ref) : -1;
        if (index === -1) return null;
        const start = event.activatorEvent ? getEventCoordinates(event.activatorEvent) : null;
        const rect = active.rect.current.translated;
        const y = pointerY.current ?? (start ? start.y + event.delta.y : rect ? rect.top + rect.height / 2 : null);
        if (y === null) return index;
        return y > over.rect.top + over.rect.height / 2 ? index + 1 : index;
    };

    const resetDrag = () => {
        stopTracking.current?.();
        setDrag(null);
        setDropIndex(null);
        setOverRef(null);
    };

    const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
        const data = dataOf(active);
        // A keyboard drag has no pointer; its position comes from the dragged rect instead.
        if (data?.kind === "library" && !(activatorEvent instanceof KeyboardEvent)) trackPointer();
        setDrag(data ? { kind: data.kind, ref: data.ref } : null);
        setDropIndex(null);
        setOverRef(null);
    };

    const onDragMove = (event: DragMoveEvent) => {
        if (dataOf(event.active)?.kind === "library") setDropIndex(insertionIndex(event));
    };

    const onDragOver = (event: DragOverEvent) => {
        const target = dataOf(event.over);
        if (dataOf(event.active)?.kind === "plan") setOverRef(target?.kind === "plan" ? target.ref : null);
        else setDropIndex(insertionIndex(event));
    };

    const onDragEnd = (event: DragEndEvent) => {
        const data = dataOf(event.active);
        const index = insertionIndex(event);
        resetDrag();
        if (!data) return;

        // Screen readers already hear dnd-kit's own announcement for a drag, so no second one here.
        if (data.kind === "library") {
            if (index !== null) add(data.ref, index, true);
            return;
        }
        const target = dataOf(event.over);
        if (target?.kind !== "plan" || target.ref === data.ref) return;
        change(moveLevel(plan, plan.indexOf(data.ref), plan.indexOf(target.ref)));
    };

    /** While a plan item is dragged, every station shows the number it will have after the drop. */
    const numbers = useMemo(() => {
        let order = plan;
        if (drag?.kind === "plan" && overRef) {
            const from = plan.indexOf(drag.ref);
            const to = plan.indexOf(overRef);
            if (from !== -1 && to !== -1) order = moveLevel(plan, from, to);
        }
        return new Map(order.map((ref, index) => [ref, index + 1]));
    }, [plan, drag, overRef]);

    // Read out in the language's own digits, like every other number on the page.
    const position = (ref: LevelRef) => (plan.indexOf(ref) + 1).toLocaleString(language);
    const total = plan.length.toLocaleString(language);
    const announcements: Announcements = {
        onDragStart({ active }) {
            const data = dataOf(active);
            if (!data) return undefined;
            return data.kind === "plan"
                ? fillTemplate(t("classroom.teacher.dnd.pickedUp"), {
                      level: nameOf(data.ref),
                      position: position(data.ref),
                      total,
                  })
                : fillTemplate(t("classroom.teacher.dnd.pickedUpLibrary"), { level: nameOf(data.ref) });
        },
        onDragOver({ active, over }) {
            const data = dataOf(active);
            if (!data) return undefined;
            const target = dataOf(over);
            if (!over) return fillTemplate(t("classroom.teacher.dnd.outside"), { level: nameOf(data.ref) });
            if (data.kind === "plan") {
                if (target?.kind !== "plan") return undefined;
                return fillTemplate(t("classroom.teacher.dnd.over"), {
                    level: nameOf(data.ref),
                    position: position(target.ref),
                    total,
                });
            }
            return fillTemplate(t("classroom.teacher.dnd.overLibrary"), {
                level: nameOf(data.ref),
                position: target?.kind === "plan" ? position(target.ref) : (plan.length + 1).toLocaleString(language),
            });
        },
        onDragEnd({ active, over }) {
            const data = dataOf(active);
            if (!data) return undefined;
            const target = dataOf(over);
            if (data.kind === "library") {
                return over
                    ? fillTemplate(t("classroom.teacher.dnd.added"), { level: nameOf(data.ref) })
                    : fillTemplate(t("classroom.teacher.dnd.notAdded"), { level: nameOf(data.ref) });
            }
            if (target?.kind !== "plan") {
                return fillTemplate(t("classroom.teacher.dnd.cancelled"), {
                    level: nameOf(data.ref),
                    position: position(data.ref),
                });
            }
            return fillTemplate(t("classroom.teacher.dnd.dropped"), {
                level: nameOf(data.ref),
                position: position(target.ref),
                total,
            });
        },
        onDragCancel({ active }) {
            const data = dataOf(active);
            if (!data) return undefined;
            return data.kind === "library"
                ? fillTemplate(t("classroom.teacher.dnd.notAdded"), { level: nameOf(data.ref) })
                : fillTemplate(t("classroom.teacher.dnd.cancelled"), {
                      level: nameOf(data.ref),
                      position: position(data.ref),
                  });
        },
    };

    // A level dropped into the plan should not fly back to the library first, and reduced motion
    // means no flight at all. Otherwise the overlay settles into place and straightens as it lands.
    const dropAnimation: DropAnimation | null =
        reducedMotion || (drag?.kind === "library" && dropIndex !== null)
            ? null
            : {
                  duration: 220,
                  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                  sideEffects: ({ active, dragOverlay }) => {
                      // The source hides while the overlay lands on it, and the overlay straightens.
                      const opacity = active.node.style.opacity;
                      active.node.style.opacity = "0";
                      dragOverlay.node.style.setProperty("--gm-tilt", "0deg");
                      return () => {
                          active.node.style.opacity = opacity;
                      };
                  },
              };

    const emptyPlan = (
        <>
            <p className="text-gm-ink mt-4 text-sm font-semibold">{t("classroom.teacher.plan.emptyTitle")}</p>
            <p className="text-gm-ink-soft mt-1 hidden max-w-[36ch] text-sm leading-relaxed lg:block">
                {t("classroom.teacher.plan.emptyWide")}
            </p>
            <p className="text-gm-ink-soft mt-1 max-w-[36ch] text-sm leading-relaxed lg:hidden">
                {t("classroom.teacher.plan.emptyNarrow")}
            </p>
        </>
    );

    return (
        <div>
            <DndContext
                sensors={sensors}
                collisionDetection={collisionDetection}
                onDragStart={onDragStart}
                onDragMove={onDragMove}
                onDragOver={onDragOver}
                onDragEnd={onDragEnd}
                onDragCancel={resetDrag}
                accessibility={{
                    announcements,
                    screenReaderInstructions: { draggable: t("classroom.teacher.dnd.instructions") },
                }}>
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <section
                        aria-labelledby={libraryId}
                        className="gm-panel hidden min-h-0 flex-col p-4 sm:p-5 lg:sticky lg:top-[5.5rem] lg:flex lg:max-h-[calc(100svh-7rem)] lg:self-start">
                        <h2 id={libraryId} className="text-gm-ink text-base font-semibold">
                            {t("classroom.teacher.library.title")}
                        </h2>
                        <p className="text-gm-ink-dim mt-1 text-xs">{t("classroom.teacher.library.hintWide")}</p>
                        <LevelLibrary
                            className="mt-4 flex-1"
                            listClassName="gm-scroll -me-2 overflow-y-auto pe-2 pb-1"
                            plan={plan}
                            full={full}
                            draggable
                            onToggle={toggle}
                            onAddStage={addStage}
                        />
                    </section>

                    <PlanPanel accepting={drag?.kind === "library"} labelledBy={planId}>
                        {isOver => (
                            <>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    <h2
                                        id={planId}
                                        ref={planHeading}
                                        tabIndex={-1}
                                        className="text-gm-ink text-base font-semibold focus:outline-none">
                                        {t("classroom.teacher.plan.title")}
                                    </h2>
                                    <span
                                        dir="ltr"
                                        className={cn(
                                            "gm-chip [font-family:var(--font-code)] tabular-nums",
                                            full
                                                ? "border-gm-coral-edge text-gm-coral"
                                                : "border-gm-line text-gm-ink-soft",
                                        )}>
                                        {plan.length}/{CLASS_LIMITS.levelsMax}
                                        <span className="sr-only">
                                            {" "}
                                            {fillTemplate(
                                                t("classroom.teacher.plan.countLabel"),
                                                {
                                                    count: plan.length,
                                                    max: CLASS_LIMITS.levelsMax,
                                                },
                                                language,
                                            )}
                                        </span>
                                    </span>
                                    <div className="ms-auto flex items-center gap-1">
                                        {plan.length > 0 && (
                                            <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)}>
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                {t("classroom.teacher.plan.clear")}
                                            </Button>
                                        )}
                                        <Button
                                            variant={plan.length === 0 ? "default" : "outline"}
                                            size="sm"
                                            className="lg:hidden"
                                            onClick={() => setLibraryOpen(true)}>
                                            <Plus className="h-4 w-4" aria-hidden="true" />
                                            {t("classroom.teacher.plan.addLevels")}
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-gm-ink-dim mt-1 text-xs">
                                    {t(
                                        detail.sequential
                                            ? "classroom.teacher.plan.hintSequential"
                                            : "classroom.teacher.plan.hintFree",
                                    )}
                                </p>
                                {full && (
                                    <p className="text-gm-coral mt-2 text-xs">{t("classroom.teacher.plan.full")}</p>
                                )}

                                <div ref={planRegion} className="mt-5 flex-1">
                                    <ClassPlan
                                        plan={plan}
                                        numbers={numbers}
                                        dropIndex={drag?.kind === "library" ? dropIndex : null}
                                        acceptingDrop={drag?.kind === "library"}
                                        isOver={isOver}
                                        fresh={fresh}
                                        onMove={move}
                                        onRemove={ref => remove(ref, true)}
                                        empty={emptyPlan}
                                    />
                                </div>
                            </>
                        )}
                    </PlanPanel>
                </div>

                {mounted &&
                    createPortal(
                        <DragOverlay dropAnimation={dropAnimation} style={{ zIndex: "var(--z-tooltip)" }}>
                            {drag && (
                                <DragTicket
                                    levelRef={drag.ref}
                                    number={drag.kind === "plan" ? (numbers.get(drag.ref) ?? null) : null}
                                />
                            )}
                        </DragOverlay>,
                        document.body,
                    )}
            </DndContext>

            <p role="status" className="sr-only">
                {notice}
            </p>

            {dirty && (
                <SaveBar
                    added={diff.added}
                    removed={diff.removed}
                    reordered={diff.reordered}
                    saving={saving}
                    error={error}
                    onSave={() => void save()}
                    onDiscard={discard}
                />
            )}

            <Dialog open={libraryDialogOpen} onOpenChange={setLibraryOpen}>
                <DialogContent className="sm:max-w-xl" onCloseAutoFocus={returnFromLibrary}>
                    <DialogHeader>
                        <DialogTitle>{t("classroom.teacher.plan.addLevels")}</DialogTitle>
                        <DialogDescription>
                            {plural("classroom.teacher.plan.inPlan", plan.length)} ·{" "}
                            {t("classroom.teacher.library.hintNarrow")}
                        </DialogDescription>
                    </DialogHeader>
                    <LevelLibrary
                        className="mt-4"
                        plan={plan}
                        full={full}
                        draggable={false}
                        onToggle={toggle}
                        onAddStage={addStage}
                    />
                    {/* The page's own status line is hidden from screen readers while a modal is open. */}
                    <p role="status" className="sr-only">
                        {notice}
                    </p>
                    <DialogFooter>
                        <Button onClick={() => setLibraryOpen(false)}>{t("classroom.teacher.library.done")}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={confirmClear}
                onOpenChange={setConfirmClear}
                title={t("classroom.teacher.plan.clearTitle")}
                description={<p>{plural("classroom.teacher.plan.clearBody", plan.length)}</p>}
                confirmLabel={t("classroom.teacher.plan.clearConfirm")}
                onConfirm={() => {
                    pendingFocus.current = { ref: null, control: "remove" };
                    change([], t("classroom.teacher.plan.cleared"));
                }}
            />
        </div>
    );
}

/**
 * The plan's panel, which is also the drop target for levels from the library: the whole panel,
 * not just the list, so a short plan is still easy to hit.
 */
function PlanPanel({
    accepting,
    labelledBy,
    children,
}: {
    accepting: boolean;
    labelledBy: string;
    children: (isOver: boolean) => ReactNode;
}) {
    const { setNodeRef, isOver } = useDroppable({ id: PLAN_DROP_ID, disabled: !accepting });
    return (
        <section
            ref={setNodeRef}
            aria-labelledby={labelledBy}
            className={cn(
                "gm-panel flex min-w-0 flex-col p-4 transition-colors duration-150 sm:p-5 lg:min-h-[28rem]",
                accepting && "border-gm-cyan",
            )}>
            {children(accepting && isOver)}
        </section>
    );
}

/**
 * Unsaved changes, summed up like `git diff --stat` (+added −removed, ↕ when the order moved), with
 * the one decision to make. It rides along the bottom of the viewport while the plan scrolls.
 */
function SaveBar({
    added,
    removed,
    reordered,
    saving,
    error,
    onSave,
    onDiscard,
}: {
    added: number;
    removed: number;
    reordered: boolean;
    saving: boolean;
    error: string | null;
    onSave: () => void;
    onDiscard: () => void;
}) {
    const { t, language } = useLanguage();
    const summary = [
        added > 0 ? fillTemplate(t("classroom.teacher.savebar.added"), { count: added }, language) : null,
        removed > 0 ? fillTemplate(t("classroom.teacher.savebar.removed"), { count: removed }, language) : null,
        reordered ? t("classroom.teacher.savebar.reordered") : null,
    ]
        .filter(Boolean)
        .join(", ");

    return (
        <div className="sticky bottom-3 z-(--z-sticky) mt-6 sm:bottom-5">
            <div
                role="region"
                aria-label={t("classroom.teacher.savebar.label")}
                className="gm-panel border-gm-grape-hi flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 shadow-[0_6px_0_var(--color-gm-grape-edge)] transition-[translate,opacity] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none sm:px-5 starting:translate-y-3 starting:opacity-0">
                <p className="flex min-w-0 flex-1 basis-48 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="text-gm-ink font-semibold">{t("classroom.teacher.savebar.unsaved")}</span>
                    <span
                        dir="ltr"
                        className="flex items-center gap-2 [font-family:var(--font-code)] text-sm"
                        aria-hidden="true">
                        {added > 0 && <span className="text-gm-lime">+{added}</span>}
                        {removed > 0 && <span className="text-gm-coral">−{removed}</span>}
                        {reordered && <span className="text-gm-ink-soft">↕</span>}
                    </span>
                    <span className="sr-only">{summary}</span>
                </p>
                <div className="ms-auto flex items-center gap-2">
                    <Button variant="ghost" onClick={onDiscard} disabled={saving}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.savebar.discard")}
                    </Button>
                    <Button onClick={onSave} disabled={saving}>
                        {saving ? (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        ) : (
                            <Save className="h-4 w-4" aria-hidden="true" />
                        )}
                        {t("classroom.teacher.savebar.save")}
                    </Button>
                </div>
                {error && (
                    <p role="alert" className="text-gm-coral basis-full text-sm">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
}
