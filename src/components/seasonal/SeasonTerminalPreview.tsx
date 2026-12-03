import { getTerminalTheme } from "~/contexts/TerminalThemeContext";
import { SEASON_COMPACT_LINES, SEASON_PREVIEW_LINES } from "~/components/seasonal/seasonMeta";
import { cn } from "~/lib/utils";
import type { SeasonalEvent } from "~/lib/seasonalEvents";

interface SeasonTerminalPreviewProps {
    event: SeasonalEvent;
    /** Compact drops the bloom and tightens the type, for the shop dialog's tighter grid. */
    compact?: boolean;
    className?: string;
}

/**
 * The event's limited theme, wearing its real material: the same frame class, colours and effect
 * layer the terminal itself uses, so what the banner and the shop show is exactly what the coins
 * buy. Decorative — the theme's name and description are always written out next to it.
 */
export function SeasonTerminalPreview({ event, compact = false, className }: SeasonTerminalPreviewProps) {
    const theme = getTerminalTheme(event.themeId);
    if (!theme) return null;

    const { colors } = theme;
    // Both sizes wrap like a terminal does rather than cut a line short. The compact one has its
    // own shorter session, so at the shop's width it wraps a line at most once.
    const lineClass = "[overflow-wrap:anywhere]";
    const lines = (compact ? SEASON_COMPACT_LINES : SEASON_PREVIEW_LINES)[event.id];

    return (
        <div
            aria-hidden="true"
            className={cn(
                // Clipped like the real terminal, so Frost's snow layer stays inside the glass.
                "gm-term-frame overflow-hidden border-2 [font-family:var(--font-code)]",
                compact
                    ? "gm-term-preview rounded-[0.7rem] p-3 text-xs leading-relaxed"
                    : "rounded-[1.4rem] p-5 text-[13px] leading-[1.8] sm:p-6 sm:text-sm",
                theme.frameClass,
                className,
            )}
            style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.text }}>
            {theme.frameClass && (
                <span className="gm-term-fx">
                    <span className="gm-term-fx__ring">
                        <span className="gm-term-fx__sweep" />
                    </span>
                </span>
            )}
            {lines.map((line, i) =>
                line.kind === "command" ? (
                    <p key={i} className={cn(lineClass, i > 0 && "mt-1")}>
                        <span style={{ color: colors.prompt }}>$ </span>
                        {line.text}
                    </p>
                ) : (
                    <p key={i} className={lineClass} style={{ color: colors[line.tone] }}>
                        {line.text}
                    </p>
                ),
            )}
            <p className="mt-1">
                <span style={{ color: colors.prompt }}>$ </span>
                <span
                    className="animate-caret inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] motion-reduce:animate-none"
                    style={{ backgroundColor: colors.prompt }}
                />
            </p>
        </div>
    );
}
