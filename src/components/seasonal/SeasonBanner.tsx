"use client";

import { ArrowRight, ShoppingCart, Timer } from "lucide-react";
import { useShop } from "~/components/Shop";
import { SeasonTerminalPreview } from "~/components/seasonal/SeasonTerminalPreview";
import {
    Prose,
    SEASON_ICONS,
    SeasonBranchPill,
    eventName,
    eventPitch,
    themeName,
    timeLeftLabel,
} from "~/components/seasonal/seasonMeta";
import { useLanguage } from "~/contexts/LanguageContext";
import { useSeasonalEvent } from "~/hooks/useSeasonalEvent";
import { textDirection } from "~/lib/languages";
import {
    SEASONAL_COIN_MULTIPLIER,
    formatEventDate,
    formatMultiplier,
    formatTimeLeft,
    lastDayOf,
    windowProgress,
} from "~/lib/seasonalEvents";

/**
 * The home page's announcement of a running event, drawn as what it is in this game's vocabulary: a
 * short-lived branch off main. The branch pill heads it, the rail along the bottom is that branch —
 * forked off the grape main line on the first day, merging back into it on the last, HEAD where
 * today is — and the right side is the limited theme itself, already wearing its material.
 *
 * Renders nothing until the clock has been read after hydration (see useSeasonalEvent). The page
 * mounts it below the player HUD, so it appears off screen without moving anything the player is
 * looking at, and never pushes a returning player's stats and Continue button further down.
 */
export function SeasonBanner() {
    const { live, now, ready } = useSeasonalEvent();
    const { t, language } = useLanguage();
    const { openShop } = useShop();

    if (!ready || !live) return null;

    const { event, window } = live;
    const Icon = SEASON_ICONS[event.id];
    const name = eventName(t, event.id);
    const start = formatEventDate(window.start, language);
    const end = formatEventDate(lastDayOf(window), language);
    const progress = windowProgress(window, now).toFixed(4);
    const railLabel = t("season.rail")
        .replace("{event}", name)
        .replace("{start}", start)
        .replace("{end}", end)
        .replace("{time}", formatTimeLeft(window.end - now, language));

    // A supporting band, not a second hero: its heading stays below the learning path's, and it is
    // kept short (no large preview on a phone, tight padding) so the stage map is not pushed a
    // screen further down for the weeks an event runs. In Persian it reads right to left, the rail
    // included: the season runs from the first day on the right to the last day on the left.
    return (
        <section
            aria-labelledby="season-banner-title"
            dir={textDirection(language)}
            className="border-gm-line bg-gm-night mb-16 border-y-2 sm:mb-20">
            <div className="container mx-auto px-4 py-10 sm:py-12">
                <div className="grid items-center gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <SeasonBranchPill id={event.id} />
                            <span className="gm-chip border-gm-line text-gm-ink-soft">
                                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                                <Prose text={timeLeftLabel(t, live, now, language)} language={language} />
                            </span>
                        </div>

                        <h2
                            id="season-banner-title"
                            className="font-display text-gm-ink mt-5 flex items-center gap-3 text-[clamp(1.5rem,3.2vw,2.5rem)] leading-[1.05] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                            <Icon className="text-gm-cyan h-[0.8em] w-[0.8em] shrink-0" aria-hidden="true" />
                            <span className="min-w-0 [text-wrap:balance]">{name}</span>
                        </h2>

                        <p className="text-gm-ink-soft mt-3 max-w-[36rem] leading-relaxed text-pretty sm:text-lg">
                            <Prose text={eventPitch(t, live, language)} language={language} />
                        </p>

                        <div className="mt-5 flex max-w-[36rem] items-start gap-4">
                            {/* The one loud thing in the band, and it is gold because it is coins. */}
                            <span
                                className="bg-gm-gold text-gm-void flex h-12 min-w-14 shrink-0 items-center justify-center rounded-xl px-2 text-2xl font-extrabold tabular-nums shadow-[0_4px_0_var(--color-gm-gold-edge)]"
                                aria-hidden="true">
                                {formatMultiplier(SEASONAL_COIN_MULTIPLIER, language)}
                            </span>
                            <div className="min-w-0">
                                <p className="text-gm-ink font-semibold">{t("season.doubleCoins")}</p>
                                <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed text-pretty">
                                    <Prose text={t("season.doubleCoinsDetail")} language={language} />
                                </p>
                                <p className="text-gm-ink-dim mt-1 text-sm leading-relaxed text-pretty">
                                    <Prose text={t("season.noStack")} language={language} />
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* The theme on sale, and under it the way to buy it. Git prints left to right
                        in every language, so the preview keeps that direction. A phone skips the
                        preview (the shop shows it), which keeps the band short before the map. */}
                    <div className="flex w-full min-w-0 flex-col items-center gap-7 lg:ms-auto lg:max-w-[30rem]">
                        <div dir="ltr" className="hidden w-full max-w-[30rem] sm:block">
                            <SeasonTerminalPreview event={event} className="rotate-2" />
                        </div>
                        {/* Wraps rather than truncates: a theme name in German is long, and a cut-off
                            label on the one button in the band is worse than a two-line one. On a
                            phone it is full width and set in the reading face, as the small arcade
                            buttons are, so the label fits one line instead of a two-line marquee. */}
                        <button
                            type="button"
                            onClick={openShop}
                            className="btn-arcade btn-arcade-grape h-auto max-w-full py-3 leading-tight max-sm:w-full max-sm:[font-family:var(--font-sans)] max-sm:text-[0.9375rem] max-sm:font-semibold max-sm:tracking-normal">
                            <ShoppingCart className="text-gm-gold h-5 w-5 shrink-0" aria-hidden="true" />
                            <span className="min-w-0 text-start [text-wrap:balance]">
                                {t("season.shopCta").replace("{theme}", themeName(t, event.themeId))}
                            </span>
                            <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <SeasonRail progress={progress} label={railLabel} start={start} end={end} language={language} />
            </div>
        </section>
    );
}

/**
 * The event as a commit graph: a grape `main` running the full width, the season forking off it on
 * the first day and merging back on the last, with HEAD on today. The branch is solid cyan where
 * it has run and dashed where it has yet to, the merge still dashed because it has not happened.
 *
 * Drawn with absolutely placed lines and two small curve SVGs, all on logical properties, so the
 * graph mirrors in a right-to-left layout and stretches to any width without distorting the
 * curves. One picture, so it is one image to assistive tech, with the dates in words.
 */
function SeasonRail({
    progress,
    label,
    start,
    end,
    language,
}: {
    progress: string;
    label: string;
    start: string;
    end: string;
    language: string;
}) {
    // Geometry, in px: where main and the season lane run, where the fork and merge commits sit on
    // main, and how far a curve travels sideways while it climbs between the two lanes.
    const MAIN_Y = 58;
    const LANE_Y = 28;
    const NODE = 28;
    const CURVE = 44;
    const laneStart = NODE + CURVE;
    // Where HEAD sits along the season lane: `progress` of the way from the fork to the merge.
    const head = `calc(${laneStart}px + (100% - ${2 * laneStart}px) * ${progress})`;

    return (
        <div role="img" aria-label={label} className="mt-8 sm:mt-12">
            <div className="relative h-[4.5rem]">
                {/* main, past both ends: it was there before the season and carries on after. */}
                <span
                    className="bg-gm-grape-hi absolute inset-x-0 h-[3px] -translate-y-1/2 rounded-full"
                    style={{ top: MAIN_Y }}
                />

                {/* The fork, already taken: main up to the season lane. */}
                <svg
                    className="absolute overflow-visible rtl:-scale-x-100"
                    style={{ insetInlineStart: NODE, top: LANE_Y }}
                    width={CURVE}
                    height={MAIN_Y - LANE_Y}
                    viewBox={`0 0 ${CURVE} ${MAIN_Y - LANE_Y}`}
                    fill="none"
                    aria-hidden="true">
                    <path
                        d={`M0 ${MAIN_Y - LANE_Y} C${CURVE / 2} ${MAIN_Y - LANE_Y} ${CURVE / 2} 0 ${CURVE} 0`}
                        stroke="var(--color-gm-cyan)"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                </svg>

                {/* The season lane: dashed all the way, solid over the part that has run. */}
                <span
                    className="border-gm-cyan-edge absolute -translate-y-1/2 border-t-2 border-dashed"
                    style={{ top: LANE_Y, insetInlineStart: laneStart, insetInlineEnd: laneStart }}
                />
                <span
                    className="bg-gm-cyan absolute h-[3px] -translate-y-1/2"
                    style={{
                        top: LANE_Y,
                        insetInlineStart: laneStart,
                        width: `calc((100% - ${2 * laneStart}px) * ${progress})`,
                    }}
                />

                {/* The merge, still to come: the season lane back down into main. */}
                <svg
                    className="absolute overflow-visible rtl:-scale-x-100"
                    style={{ insetInlineEnd: NODE, top: LANE_Y }}
                    width={CURVE}
                    height={MAIN_Y - LANE_Y}
                    viewBox={`0 0 ${CURVE} ${MAIN_Y - LANE_Y}`}
                    fill="none"
                    aria-hidden="true">
                    <path
                        d={`M0 0 C${CURVE / 2} 0 ${CURVE / 2} ${MAIN_Y - LANE_Y} ${CURVE} ${MAIN_Y - LANE_Y}`}
                        stroke="var(--color-gm-cyan-edge)"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                    />
                </svg>

                {/* The fork commit (made) and the merge commit (to come), both on main. */}
                <span
                    className="border-gm-grape-hi bg-gm-night absolute flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] rtl:translate-x-1/2"
                    style={{ top: MAIN_Y, insetInlineStart: NODE }}>
                    <span className="bg-gm-grape-hi h-1 w-1 rounded-full" />
                </span>
                <span
                    className="border-gm-grape-hi bg-gm-night absolute h-4 w-4 translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] rtl:-translate-x-1/2"
                    style={{ top: MAIN_Y, insetInlineEnd: NODE }}
                />

                {/* HEAD: today, on the branch. */}
                <span
                    className="bg-gm-lime border-gm-night absolute h-5 w-5 -translate-y-1/2 rounded-full border-[3px]"
                    style={{ top: LANE_Y, insetInlineStart: `calc(${head} - 0.625rem)` }}
                />
                {/* Clamped so the tag never hangs past either end of the rail. */}
                <span
                    className="text-gm-lime absolute top-0 w-12 text-center [font-family:var(--font-code)] text-xs leading-4 font-semibold"
                    style={{ insetInlineStart: `clamp(0rem, calc(${head} - 1.5rem), calc(100% - 3rem))` }}>
                    HEAD
                </span>
            </div>
            <div className="text-gm-ink-dim mt-2 flex justify-between gap-4 text-xs">
                <span>
                    <Prose text={start} language={language} />
                </span>
                <span>
                    <Prose text={end} language={language} />
                </span>
            </div>
        </div>
    );
}
