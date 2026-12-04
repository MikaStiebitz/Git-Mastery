"use client";

import { AlertTriangle, CalendarClock } from "lucide-react";

import { useLanguage } from "~/contexts/LanguageContext";
import { dueState } from "~/lib/classroom";
import { cn } from "~/lib/utils";
import { formatDay } from "./hooks";
import { fillTemplate } from "~/lib/fillTemplate";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole calendar days from today to the deadline's day, in the reader's time zone. */
function daysUntil(due: number, now: Date): number {
    const start = (time: number) => {
        const date = new Date(time);
        return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    };
    return Math.round((start(due) - start(now.getTime())) / DAY_MS);
}

/**
 * The class deadline as a chip: quiet while it is far off, brighter in its last three days
 * ("due tomorrow" says more than a date then), coral once it has passed. Each state says so in
 * words and carries its own icon, so none of it depends on telling the colours apart.
 */
export function DueChip({
    dueAt,
    now = new Date(),
    className,
}: {
    dueAt: string | null;
    now?: Date;
    className?: string;
}) {
    const { t, language } = useLanguage();
    const state = dueState(dueAt, now);
    if (!dueAt || state === "none") return null;

    const due = Date.parse(dueAt);
    let text: string;
    if (state === "overdue") {
        text = fillTemplate(t("classroom.due.overdue"), { date: formatDay(dueAt, language) });
    } else if (state === "soon") {
        let when: string;
        try {
            when = new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(daysUntil(due, now), "day");
        } catch {
            when = formatDay(dueAt, language);
        }
        text = fillTemplate(t("classroom.due.soon"), { when });
    } else {
        text = fillTemplate(t("classroom.due.upcoming"), { date: formatDay(dueAt, language) });
    }

    const Icon = state === "overdue" ? AlertTriangle : CalendarClock;

    return (
        <span
            className={cn(
                "gm-chip",
                state === "overdue"
                    ? "border-gm-coral-edge text-gm-coral"
                    : state === "soon"
                      ? "border-gm-ink-soft text-gm-ink"
                      : "border-gm-line text-gm-ink-soft",
                className,
            )}>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {text}
        </span>
    );
}
