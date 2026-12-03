"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, Star } from "lucide-react";

import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel, levelCompletionCounts, memberDoneCount } from "~/lib/classroom";
import type { LevelRef, MemberProgress } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { formatDate, relativeTime } from "./format";
import { fillTemplate } from "~/lib/fillTemplate";

/**
 * Who has done what: one row per student, one column per class level, in the class's order.
 *
 * It is a real table with `role="grid"`, so a screen reader announces the student and the level
 * as focus moves, and it takes one Tab stop: the arrow keys move between cells (mirrored in a
 * right-to-left page), Home/End jump within a row, Ctrl+Home/End to the corners, and Enter on any
 * cell opens that student. The first column stays put while the levels scroll sideways inside
 * the panel, so a class of 40 levels never widens the page.
 */
export function ProgressMatrix({
    levels,
    members,
    now,
    onOpenMember,
    labelledBy,
}: {
    /** Known refs only, in class order. */
    levels: readonly LevelRef[];
    /** Already sorted. */
    members: readonly MemberProgress[];
    now: number;
    onOpenMember: (username: string) => void;
    labelledBy?: string;
}) {
    const { t, language } = useLanguage();
    const tableRef = useRef<HTMLTableElement>(null);
    const [focus, setFocus] = useState({ row: 0, col: 0 });

    const counts = useMemo(() => levelCompletionCounts(levels, members), [levels, members]);
    const rows = members.length;
    const cols = levels.length + 1;
    // Clamped while rendering, so a removed student or level never leaves the grid without a stop.
    const stop = { row: Math.min(focus.row, rows - 1), col: Math.min(focus.col, cols - 1) };

    const focusCell = (row: number, col: number) => {
        const next = { row: Math.max(0, Math.min(row, rows - 1)), col: Math.max(0, Math.min(col, cols - 1)) };
        setFocus(next);
        tableRef.current?.querySelector<HTMLElement>(`[data-cell="${next.row}:${next.col}"]`)?.focus();
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
        if (!cell?.dataset.cell) return;
        const [row, col] = cell.dataset.cell.split(":").map(Number) as [number, number];
        const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;

        switch (event.key) {
            case "ArrowRight":
                focusCell(row, col + forward);
                break;
            case "ArrowLeft":
                focusCell(row, col - forward);
                break;
            case "ArrowDown":
                focusCell(row + 1, col);
                break;
            case "ArrowUp":
                focusCell(row - 1, col);
                break;
            case "Home":
                focusCell(event.ctrlKey ? 0 : row, 0);
                break;
            case "End":
                focusCell(event.ctrlKey ? rows - 1 : row, cols - 1);
                break;
            case "Enter":
            case " ":
                // The name column is a real button and clicks itself; a level cell opens its student.
                if (col === 0) return;
                onOpenMember(members[row]!.username);
                break;
            default:
                return;
        }
        event.preventDefault();
    };

    const levelInfo = levels.map(ref => {
        const level = catalogLevel(ref);
        return { ref, icon: level?.icon ?? "", name: level ? t(level.nameKey) : ref };
    });

    return (
        <div className="gm-scroll isolate [scroll-padding-inline-start:11.5rem] overflow-x-auto sm:[scroll-padding-inline-start:14.5rem]">
            <table
                ref={tableRef}
                role="grid"
                aria-labelledby={labelledBy}
                aria-rowcount={rows + 1}
                aria-colcount={cols}
                onKeyDown={onKeyDown}
                className="w-max min-w-full border-separate border-spacing-0">
                <thead>
                    <tr>
                        <th
                            scope="col"
                            className="bg-gm-deep border-gm-line text-gm-ink-dim sticky start-0 z-(--z-sticky) border-e-2 border-b-2 px-3 pb-2.5 text-start align-bottom text-xs font-semibold">
                            {t("classroom.teacher.matrix.student")}
                        </th>
                        {levelInfo.map((level, index) => {
                            const done = counts[level.ref] ?? 0;
                            const ratio = rows === 0 ? 0 : done / rows;
                            return (
                                <th
                                    key={level.ref}
                                    scope="col"
                                    title={`${level.name} · ${level.ref}`}
                                    className="bg-gm-deep border-gm-line border-b-2 px-1 pt-3 pb-2.5 align-bottom font-normal">
                                    <span className="flex flex-col items-center gap-2" aria-hidden="true">
                                        <span className="text-gm-ink-dim [font-family:var(--font-code)] text-[10px] leading-none tabular-nums">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <span className="text-[15px] leading-none">{level.icon}</span>
                                        <span
                                            dir="ltr"
                                            className="text-gm-ink-soft rotate-180 [font-family:var(--font-code)] text-[11px] leading-none whitespace-nowrap [writing-mode:vertical-rl]">
                                            {level.ref}
                                        </span>
                                        <span className="bg-gm-void h-1.5 w-8 overflow-hidden rounded-full">
                                            <span
                                                className="bg-gm-lime block h-full rounded-full"
                                                style={{ width: `${Math.round(ratio * 100)}%` }}
                                            />
                                        </span>
                                    </span>
                                    <span className="sr-only">
                                        {fillTemplate(
                                            t("classroom.teacher.matrix.column"),
                                            {
                                                level: level.name,
                                                ref: level.ref,
                                                done,
                                                total: rows,
                                            },
                                            language,
                                        )}
                                    </span>
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {members.map((member, row) => {
                        const done = memberDoneCount(member, levels);
                        const total = levels.length;
                        const lastActive = member.lastActiveAt
                            ? fillTemplate(t("classroom.teacher.matrix.active"), {
                                  time: relativeTime(member.lastActiveAt, now, language),
                              })
                            : t("classroom.teacher.matrix.neverActive");
                        const isStop = (col: number) => stop.row === row && stop.col === col;

                        return (
                            <tr key={member.username} className="group/row">
                                <th
                                    scope="row"
                                    className="bg-gm-night border-gm-line border-b-gm-deep sticky start-0 z-(--z-sticky) border-e-2 border-b-2 p-0 text-start font-normal">
                                    <button
                                        type="button"
                                        data-cell={`${row}:0`}
                                        tabIndex={isStop(0) ? 0 : -1}
                                        onFocus={() => setFocus({ row, col: 0 })}
                                        onClick={() => onOpenMember(member.username)}
                                        aria-label={fillTemplate(
                                            t("classroom.teacher.matrix.studentLabel"),
                                            {
                                                name: member.username,
                                                done,
                                                total,
                                                active: lastActive,
                                            },
                                            language,
                                        )}
                                        className="group-hover/row:bg-gm-deep focus-visible:outline-gm-cyan flex w-[11rem] cursor-pointer flex-col gap-1.5 px-3 py-2.5 text-start transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-[3px] sm:w-[14rem]">
                                        <span className="text-gm-ink truncate text-sm font-semibold">
                                            {member.username}
                                        </span>
                                        <span className="flex items-center gap-2">
                                            <span
                                                dir="ltr"
                                                className="text-gm-ink-soft [font-family:var(--font-code)] text-xs tabular-nums">
                                                {done}/{total}
                                            </span>
                                            <span className="bg-gm-void h-1.5 min-w-0 flex-1 overflow-hidden rounded-full">
                                                <span
                                                    className="bg-gm-lime block h-full rounded-full"
                                                    style={{
                                                        width: `${total === 0 ? 0 : Math.round((done / total) * 100)}%`,
                                                    }}
                                                />
                                            </span>
                                        </span>
                                        <span className="text-gm-ink-dim truncate text-xs">{lastActive}</span>
                                    </button>
                                </th>
                                {levelInfo.map((level, index) => (
                                    <MatrixCell
                                        key={level.ref}
                                        username={member.username}
                                        levelName={level.name}
                                        completed={member.completed[level.ref] ?? null}
                                        current={member.current === level.ref}
                                        cell={`${row}:${index + 1}`}
                                        tabbable={isStop(index + 1)}
                                        onFocus={() => setFocus({ row, col: index + 1 })}
                                        onOpen={() => onOpenMember(member.username)}
                                        language={language}
                                    />
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function MatrixCell({
    username,
    levelName,
    completed,
    current,
    cell,
    tabbable,
    onFocus,
    onOpen,
    language,
}: {
    username: string;
    levelName: string;
    completed: { at: string; stars: number } | null;
    current: boolean;
    cell: string;
    tabbable: boolean;
    onFocus: () => void;
    onOpen: () => void;
    language: string;
}) {
    const { t } = useLanguage();
    const stars = completed ? Math.min(3, Math.max(1, completed.stars)) : 0;

    const state = completed
        ? fillTemplate(t("classroom.teacher.matrix.cellDone"), {
              date: formatDate(completed.at, language),
              stars: fillTemplate(t("stars.count"), { count: stars }, language),
          })
        : t("classroom.teacher.matrix.cellOpen");
    const label = `${username} · ${levelName}: ${state}${current ? ` · ${t("classroom.teacher.matrix.cellHead")}` : ""}`;

    return (
        <td
            role="gridcell"
            data-cell={cell}
            tabIndex={tabbable ? 0 : -1}
            aria-label={label}
            title={label}
            onFocus={onFocus}
            onClick={onOpen}
            className="group/cell group-hover/row:bg-gm-deep/45 border-b-gm-deep cursor-pointer border-b-2 px-1.5 py-3 text-center align-middle transition-colors duration-150 focus-visible:outline-none">
            <span
                aria-hidden="true"
                className={cn(
                    "relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl border-2 transition-[filter] duration-150",
                    "group-focus-visible/cell:outline-gm-cyan group-hover/cell:brightness-110 group-focus-visible/cell:outline-3 group-focus-visible/cell:outline-offset-2",
                    completed
                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                        : current
                          ? "border-gm-lime bg-gm-deep"
                          : "border-gm-line bg-gm-deep",
                )}>
                {completed && <Check className="h-5 w-5" strokeWidth={3} />}
                {current && (
                    <span className="bg-gm-lime text-gm-void absolute start-1/2 -top-2 -translate-x-1/2 rounded-[5px] px-1 [font-family:var(--font-code)] text-[9px] leading-[14px] font-bold shadow-[0_0_0_2px_var(--color-gm-night)] rtl:translate-x-1/2">
                        HEAD
                    </span>
                )}
                {completed && (
                    <span className="border-gm-line bg-gm-void absolute start-1/2 -bottom-2 flex -translate-x-1/2 gap-px rounded-full border px-1 py-0.5 rtl:translate-x-1/2">
                        {[1, 2, 3].map(n => (
                            <Star
                                key={n}
                                className={cn("h-2 w-2", n <= stars ? "fill-gm-gold text-gm-gold" : "text-gm-ink-dim")}
                            />
                        ))}
                    </span>
                )}
            </span>
        </td>
    );
}
