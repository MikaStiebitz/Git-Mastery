"use client";

import type { ApiFailure, MemberProgress, TeacherClassDetail } from "@mastery/account";
import { RotateCw, UserMinus } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { levelPath } from "~/content";
import { classCourses, classroomApi, memberCourseStats, relativeTime } from "~/lib/classroom";

import { ConfirmDialog, useClassroomAccount } from "./shared";

/**
 * The teacher's sheet: one row per learner, one course at a time. The summary columns (done, stars,
 * where they are now, when they last finished a level) come first; then one narrow column per level
 * of the course, holding the stars or a dot. Wide courses scroll sideways inside the sheet, with the
 * names pinned, so the page itself never does.
 */
export function Roster({
    detail,
    loadedAt,
    onReload,
    onRemoved,
}: {
    detail: TeacherClassDetail;
    loadedAt: number;
    onReload: () => void;
    onRemoved: (username: string) => void;
}) {
    const { t, pick, language } = useI18n();
    const { authed } = useClassroomAccount()!;
    const groups = useMemo(() => classCourses(detail.levels), [detail.levels]);
    const [courseId, setCourseId] = useState(groups[0]?.course.id);
    const group = groups.find(item => item.course.id === courseId) ?? groups[0];
    // Kept after the dialog closes, so its text does not go blank while it animates out.
    const [removing, setRemoving] = useState<MemberProgress | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    // Set when a removal succeeded: its row, and the button that opened the dialog, are gone, so
    // focus goes to the sheet's title instead of falling back to the top of the page.
    const removedRef = useRef(false);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const members = detail.members;

    const time = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" }).format(loadedAt);

    const remove = async (): Promise<ApiFailure | null> => {
        if (!removing) return null;
        const result = await authed(token => classroomApi.removeMember(token, detail.id, removing.username));
        // Someone who is already gone is the outcome that was wanted.
        if (result.ok || result.code === "member_not_found") {
            removedRef.current = true;
            onRemoved(removing.username);
            return null;
        }
        return result;
    };

    return (
        <section aria-labelledby="roster-title" className="sheet min-w-0 shadow-[0_6px_0_var(--color-gm-line)]">
            <div className="sheet-head flex-wrap">
                <span className="sheet-tab">{t("classroom.roster.tab")}</span>
                <h2
                    id="roster-title"
                    ref={titleRef}
                    tabIndex={-1}
                    className="sheet-title focus-visible:outline-gm-cyan rounded focus-visible:outline-3 focus-visible:outline-offset-2">
                    {t("classroom.roster.title")}
                </h2>
                <span className="sheet-meta">
                    {members.length === 1
                        ? t("classroom.roster.countOne")
                        : t("classroom.roster.count", { count: members.length })}
                </span>
            </div>

            <div className="border-gm-rule flex flex-wrap items-center gap-3 border-b px-4 py-3">
                {groups.length > 1 && (
                    <div role="group" aria-label={t("classroom.roster.courses")} className="gm-inset flex gap-1 p-1">
                        {groups.map(item => (
                            <button
                                key={item.course.id}
                                type="button"
                                aria-pressed={item.course.id === group?.course.id}
                                onClick={() => setCourseId(item.course.id)}
                                className={`focus-visible:outline-gm-cyan min-h-9 cursor-pointer rounded-[0.6rem] px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                    item.course.id === group?.course.id
                                        ? "bg-gm-grape text-gm-ink"
                                        : "text-gm-ink-dim hover:text-gm-ink"
                                }`}>
                                {pick(item.course.title)}
                            </button>
                        ))}
                    </div>
                )}
                <span className="text-gm-ink-dim ms-auto [font-family:var(--font-code)] text-xs">
                    {t("classroom.roster.updated", { time })}
                </span>
                <button
                    type="button"
                    onClick={onReload}
                    className="border-gm-line text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[0.6rem] border-2 px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("classroom.roster.refresh")}
                </button>
            </div>

            {members.length === 0 || !group ? (
                <p className="text-gm-ink-soft p-5 leading-relaxed">{t("classroom.roster.empty")}</p>
            ) : (
                <>
                    <div
                        className="scroll-frame gm-scroll relative"
                        role="region"
                        tabIndex={0}
                        // Named after the course on show, so it differs from the section around it.
                        aria-label={`${t("classroom.roster.title")}: ${pick(group.course.title)}`}>
                        <table className="sql-grid w-full min-w-max">
                            <caption className="sr-only">
                                {t("classroom.roster.title")}: {pick(group.course.title)}
                            </caption>
                            <thead>
                                <tr className="bg-gm-deep/50 text-gm-ink-dim text-xs">
                                    <th
                                        scope="col"
                                        className="bg-gm-deep border-gm-line sticky start-0 z-[1] border-e-2 border-b-2 px-3 py-2 text-start font-semibold">
                                        {t("classroom.roster.colName")}
                                    </th>
                                    <th
                                        scope="col"
                                        className="border-gm-line border-b-2 px-3 py-2 text-end font-semibold">
                                        {t("classroom.roster.colDone")}
                                    </th>
                                    <th
                                        scope="col"
                                        className="border-gm-line border-b-2 px-3 py-2 text-end font-semibold">
                                        {t("classroom.roster.colStars")}
                                    </th>
                                    <th
                                        scope="col"
                                        className="border-gm-line border-b-2 px-3 py-2 text-start font-semibold">
                                        {t("classroom.roster.colNow")}
                                    </th>
                                    <th
                                        scope="col"
                                        className="border-gm-line border-b-2 px-3 py-2 text-start font-semibold">
                                        {t("classroom.roster.colActive")}
                                    </th>
                                    {group.entries.map((entry, index) => (
                                        <th
                                            key={entry.level.id}
                                            scope="col"
                                            className={`border-gm-line border-b-2 px-0 py-2 text-center font-semibold ${index === 0 ? "border-s-2" : ""}`}>
                                            <Link
                                                href={levelPath(entry.level.id)}
                                                title={pick(entry.level.title)}
                                                aria-label={`${t("level.level")} ${entry.number}: ${pick(entry.level.title)}`}
                                                className="hover:text-gm-cyan focus-visible:outline-gm-cyan inline-flex h-7 min-w-7 items-center justify-center rounded px-1 focus-visible:outline-2">
                                                {entry.number}
                                            </Link>
                                        </th>
                                    ))}
                                    <th scope="col" className="border-gm-line border-b-2 px-2 py-2">
                                        <span className="sr-only">{t("classroom.roster.removeConfirm")}</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map(member => {
                                    const stats = memberCourseStats(member, group);
                                    return (
                                        <tr
                                            key={member.username}
                                            className="group/row border-gm-rule border-b last:border-b-0">
                                            <th
                                                scope="row"
                                                className="bg-gm-night group-hover/row:bg-gm-deep border-gm-line sticky start-0 z-[1] max-w-[11rem] truncate border-e-2 px-3 py-2.5 text-start font-sans text-sm font-semibold">
                                                {member.username}
                                            </th>
                                            <td className="px-3 py-2.5 text-end">
                                                <span
                                                    className={
                                                        stats.done === stats.total ? "text-gm-lime" : "text-gm-ink"
                                                    }>
                                                    {stats.done}
                                                </span>
                                                <span className="text-gm-ink-dim">/{stats.total}</span>
                                            </td>
                                            <td className="text-gm-gold px-3 py-2.5 text-end">
                                                {stats.stars}
                                                <span className="text-gm-ink-dim">/{stats.total * 3}</span>
                                            </td>
                                            <td className="max-w-[12rem] truncate px-3 py-2.5 font-sans text-sm">
                                                {stats.current ? (
                                                    <span title={pick(stats.current.level.title)}>
                                                        <span className="text-gm-cyan [font-family:var(--font-code)]">
                                                            {stats.current.number}
                                                        </span>{" "}
                                                        {pick(stats.current.level.title)}
                                                    </span>
                                                ) : (
                                                    <span className="text-gm-ink-dim">–</span>
                                                )}
                                            </td>
                                            <td className="text-gm-ink-soft px-3 py-2.5 font-sans text-sm whitespace-nowrap">
                                                {member.lastActiveAt ? (
                                                    <time
                                                        dateTime={member.lastActiveAt}
                                                        title={new Date(member.lastActiveAt).toLocaleString(language)}>
                                                        {relativeTime(member.lastActiveAt, loadedAt, language)}
                                                    </time>
                                                ) : (
                                                    <span className="text-gm-ink-dim">
                                                        {t("classroom.roster.never")}
                                                    </span>
                                                )}
                                            </td>
                                            {group.entries.map((entry, index) => {
                                                const record = member.completed[entry.level.id];
                                                const here = member.current === entry.level.id;
                                                const state = record
                                                    ? t("classroom.roster.starsState", { count: record.stars })
                                                    : t("classroom.roster.notDone");
                                                return (
                                                    <td
                                                        key={entry.level.id}
                                                        className={`h-9 min-w-8 px-1 text-center ${index === 0 ? "border-gm-line border-s-2" : ""} ${here ? "mark-amber" : record ? "mark-mint" : ""}`}>
                                                        <span
                                                            aria-hidden="true"
                                                            className={
                                                                record ? "text-gm-gold font-semibold" : "text-gm-line"
                                                            }>
                                                            {record ? record.stars : "·"}
                                                        </span>
                                                        <span className="sr-only">
                                                            {t("classroom.roster.levelCell", {
                                                                number: entry.number,
                                                                title: pick(entry.level.title),
                                                                state,
                                                            })}
                                                        </span>
                                                    </td>
                                                );
                                            })}
                                            <td className="px-2 py-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setRemoving(member);
                                                        setConfirmOpen(true);
                                                    }}
                                                    title={t("classroom.roster.remove", { username: member.username })}
                                                    aria-label={t("classroom.roster.remove", {
                                                        username: member.username,
                                                    })}
                                                    className="text-gm-ink-dim hover:bg-gm-deep hover:text-gm-coral focus-visible:outline-gm-cyan flex h-9 w-9 cursor-pointer items-center justify-center rounded-[0.6rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2">
                                                    <UserMinus className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <p className="sheet-caption border-gm-rule border-t px-4 py-2.5">{t("classroom.roster.legend")}</p>
                </>
            )}

            <ConfirmDialog
                open={confirmOpen}
                title={t("classroom.roster.removeTitle", { username: removing?.username ?? "" })}
                text={t("classroom.roster.removeText", { username: removing?.username ?? "" })}
                confirmLabel={t("classroom.roster.removeConfirm")}
                danger
                onConfirm={remove}
                onClose={() => setConfirmOpen(false)}
                returnFocus={() => {
                    if (!removedRef.current) return null;
                    removedRef.current = false;
                    return titleRef.current;
                }}
            />
        </section>
    );
}
