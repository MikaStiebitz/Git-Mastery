import { Cake, GitBranch, GitPullRequestArrow, Snowflake, type LucideIcon } from "lucide-react";
import {
    GIT_FIRST_COMMIT,
    formatCount,
    formatEventDate,
    formatTimeLeft,
    gitAgeAt,
    lastDayOf,
    type LiveEvent,
    type SeasonalEventId,
} from "~/lib/seasonalEvents";

/**
 * One glyph per event, shared by the banner, the shop and the theme switcher so an event is
 * recognisable at a glance wherever it shows up. Git Birthday is a cake rather than a Git glyph
 * because it is the one event about Git itself; Open Source October is the pull request it asks for.
 */
export const SEASON_ICONS: Record<SeasonalEventId, LucideIcon> = {
    "code-freeze": Snowflake,
    "git-birthday": Cake,
    "open-source-october": GitPullRequestArrow,
};

/** Languages written right to left. The app's layout itself stays left to right in every language. */
const RTL_LANGUAGES: ReadonlySet<string> = new Set(["fa"]);

/**
 * A sentence in the player's language, kept in its own reading order.
 *
 * The app does not set `dir` on <html>, so a Persian sentence with a Latin word in it ("main", "XP",
 * "pull request") is laid out left to right, and its clauses come out in the wrong order — the
 * second sentence before the first, full stops at the wrong end. A label that starts with a Latin
 * digit ("29 روز مانده", "31 دسامبر") has the same problem: the number is read as left-to-right
 * text and ends up on the wrong side. A right-to-left isolate puts both back in order without
 * right-aligning one paragraph inside a left-aligned layout. Every other language gets the text as
 * it is.
 */
export function Prose({ text, language }: { text: string; language: string }) {
    return RTL_LANGUAGES.has(language) ? <bdi dir="rtl">{text}</bdi> : <>{text}</>;
}

/** The event's branch name. Every season is drawn as a short-lived branch off main. */
export function seasonBranch(id: SeasonalEventId): string {
    return `season/${id}`;
}

/**
 * The event's branch as the design system's branch pill: mono 11px, void on a solid cyan pill,
 * because a season is a feature branch off main — the same pill the terminal's statusline draws.
 */
export function SeasonBranchPill({ id }: { id: SeasonalEventId }) {
    return (
        <span className="gm-chip border-gm-cyan-edge bg-gm-cyan text-gm-void max-w-full min-w-0 gap-1 [font-family:var(--font-code)] text-[11px] leading-[18px] font-bold">
            <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{seasonBranch(id)}</span>
        </span>
    );
}

/** One line of a preview terminal: a command at the prompt, or output in one of the theme's roles. */
export type PreviewLine =
    | { kind: "command"; text: string }
    | { kind: "output"; text: string; tone: "accent" | "success" };

/**
 * What the event's limited theme prints in its preview: a few lines of real Git that belong to
 * that week. Git output is never translated in this app — the terminal teaches the real thing.
 */
export const SEASON_PREVIEW_LINES: Record<SeasonalEventId, PreviewLine[]> = {
    "code-freeze": [
        { kind: "command", text: "git switch season/code-freeze" },
        { kind: "output", text: "Switched to branch 'season/code-freeze'", tone: "accent" },
        { kind: "command", text: 'git commit -m "chore: freeze main"' },
        { kind: "output", text: "[season/code-freeze 1ce1c0d] chore: freeze main", tone: "success" },
    ],
    // Git's real first commit: e83c5163, 7 April 2005.
    "git-birthday": [
        { kind: "command", text: "git show -s --format=%s e83c516" },
        { kind: "output", text: 'Initial revision of "git", the information manager from hell', tone: "success" },
        { kind: "command", text: "git log -1 --format=%ad e83c516" },
        { kind: "output", text: "Thu Apr 7 15:13:13 2005 -0700", tone: "accent" },
    ],
    "open-source-october": [
        { kind: "command", text: "git switch -c fix/typo-in-readme" },
        { kind: "command", text: 'git commit -am "docs: fix typo"' },
        { kind: "command", text: "git push -u origin fix/typo-in-readme" },
        { kind: "output", text: "remote: Create a pull request for 'fix/typo-in-readme'", tone: "success" },
    ],
};

/**
 * The same sessions cut down for the shop's small preview, which is about 27 monospace characters
 * wide. Every line is still real Git — a shorter command, never a truncated one — and the odd line
 * that is still too long wraps the way a terminal wraps it, so the item on sale is never shown with
 * an ellipsis through the middle of its own sample.
 */
export const SEASON_COMPACT_LINES: Record<SeasonalEventId, PreviewLine[]> = {
    // A frozen main: already on it, and nothing new to push.
    "code-freeze": [
        { kind: "command", text: "git switch main" },
        { kind: "output", text: "Already on 'main'", tone: "accent" },
        { kind: "command", text: "git push" },
        { kind: "output", text: "Everything up-to-date", tone: "success" },
    ],
    "git-birthday": [
        { kind: "command", text: "git cat-file -t e83c516" },
        { kind: "output", text: "commit", tone: "success" },
        { kind: "command", text: "git log -1 --format=%as e83c516" },
        { kind: "output", text: "2005-04-07", tone: "accent" },
    ],
    "open-source-october": [
        { kind: "command", text: "git switch -c fix/typo" },
        { kind: "command", text: 'git commit -am "typo"' },
        { kind: "command", text: "git push origin fix/typo" },
        { kind: "output", text: "remote: Create a pull request for 'fix/typo'", tone: "success" },
    ],
};

type Translate = (key: string) => string;

/** The event's own name, e.g. "Code Freeze". */
export function eventName(t: Translate, id: SeasonalEventId): string {
    return t(`season.${id}.name`);
}

/** The limited theme's shop name, e.g. "Frost Terminal". */
export function themeName(t: Translate, themeId: string): string {
    return t(`season.theme.${themeId}.name`);
}

/** The event's pitch with its dates and Git's age filled in, in the player's language. */
export function eventPitch(t: Translate, live: LiveEvent, locale: string): string {
    return t(`season.${live.event.id}.pitch`)
        .replace("{end}", formatEventDate(lastDayOf(live.window), locale))
        .replace("{age}", formatCount(gitAgeAt(live.window), locale))
        .replace("{born}", formatEventDate(GIT_FIRST_COMMIT, locale, true));
}

/** "29 days left", "Noch 29 Tage". */
export function timeLeftLabel(t: Translate, live: LiveEvent, now: number, locale: string): string {
    return t("season.timeLeft").replace("{time}", formatTimeLeft(live.window.end - now, locale));
}
