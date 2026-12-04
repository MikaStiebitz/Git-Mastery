"use client";

import { Check, Coins, Crown, Eye, Palette, Ruler, Rows3, Trophy, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { summary, useHydrated } from "~/lib/progress";
import { getRankStatus, RANKS } from "~/lib/ranks";
import {
    COINS_PER_LEVEL,
    COINS_THREE_STAR_BONUS,
    coinsSpent,
    SHOP_ITEMS,
    type ShopItem,
    type ThemeId,
} from "~/lib/shop";
import { buyItem, setExtra, setTheme, useCoins } from "~/lib/shopStore";

import { PageLayout } from "../layout/PageLayout";

const ICONS: Record<string, LucideIcon> = {
    phosphor: Palette,
    dusk: Palette,
    copper: Palette,
    zebra: Rows3,
    wide: Ruler,
    legend: Crown,
};

/** The colours a theme is previewed in: its three main roles, as written in styles/themes.css. */
const SWATCHES: Record<ThemeId | "standard", readonly [string, string, string]> = {
    standard: ["oklch(0.155 0.035 252)", "oklch(0.5 0.2 264)", "oklch(0.82 0.16 68)"],
    phosphor: ["oklch(0.14 0.03 150)", "oklch(0.46 0.13 155)", "oklch(0.88 0.19 145)"],
    dusk: ["oklch(0.15 0.04 300)", "oklch(0.5 0.21 320)", "oklch(0.84 0.13 195)"],
    copper: ["oklch(0.16 0.025 50)", "oklch(0.5 0.12 45)", "oklch(0.86 0.13 85)"],
};

function Swatch({ id }: { id: ThemeId | "standard" }) {
    const [base, main, signature] = SWATCHES[id];
    return (
        <span
            aria-hidden="true"
            className="border-gm-line inline-flex h-9 w-14 shrink-0 overflow-hidden rounded-[6px] border-2"
            style={{ background: base }}>
            <span className="w-1/3" style={{ background: main }} />
            <span className="ms-auto w-1/4" style={{ background: signature }} />
        </span>
    );
}

/** /shop/: coins, rank, and what the coins buy. */
export function ShopPage() {
    const { t, language } = useI18n();
    const hydrated = useHydrated();
    const { balance, earned, shop, progress } = useCoins();
    const [announcement, setAnnouncement] = useState("");
    const [failed, setFailed] = useState(false);

    const xp = summary(progress).xp;
    const status = getRankStatus(xp);
    const number = (value: number) => (hydrated ? value : 0).toLocaleString(language);

    const buy = (item: ShopItem) => {
        const result = buyItem(item.id, progress);
        setFailed(!result.ok);
        if (result.ok) {
            const left = Math.max(0, balance - item.price);
            setAnnouncement(t("shop.purchased", { item: t(`shop.item.${item.id}.name`), coins: left }));
        }
    };

    const groups: Array<{ kind: ShopItem["kind"]; title: string }> = [
        { kind: "theme", title: t("shop.group.looks") },
        { kind: "extra", title: t("shop.group.extras") },
        { kind: "badge", title: t("shop.group.badge") },
    ];

    return (
        <PageLayout>
            <section className="container mx-auto px-4 pt-10 pb-24 sm:pt-14">
                <div className="mx-auto max-w-4xl space-y-8">
                    <header>
                        <h1 className="font-display text-gm-ink text-[clamp(2rem,5vw,3.25rem)] leading-none tracking-[0.01em]">
                            {t("shop.title")}
                        </h1>
                        <p className="text-gm-ink-soft mt-4 max-w-[42rem] text-lg leading-relaxed text-pretty">
                            {t("shop.lead")}
                        </p>
                    </header>

                    {/* The balance and the rank: one sheet with two cells. */}
                    <section
                        aria-label={t("shop.rank.title")}
                        className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                        <div className="grid divide-y-2 divide-[var(--color-gm-line)] sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0 rtl:sm:divide-x-reverse">
                            <div className="p-5">
                                <p className="sheet-caption">{t("shop.coinsLabel")}</p>
                                <p
                                    className="text-gm-gold mt-1 flex items-center gap-2 text-4xl font-bold tabular-nums"
                                    data-testid="shop-balance">
                                    <Coins className="h-7 w-7 shrink-0" aria-hidden="true" />
                                    {number(balance)}
                                </p>
                                <p className="text-gm-ink-dim mt-2 text-xs leading-relaxed">
                                    {t("shop.earnedLine", {
                                        earned: number(earned),
                                        spent: number(coinsSpent(shop)),
                                    })}
                                    <br />
                                    {t("shop.rule", { perLevel: COINS_PER_LEVEL, bonus: COINS_THREE_STAR_BONUS })}
                                </p>
                            </div>
                            <div className="p-5">
                                <p className="sheet-caption">{t("shop.rank.title")}</p>
                                <p className="text-gm-ink mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold">
                                    <Trophy className="text-gm-cyan h-6 w-6 shrink-0" aria-hidden="true" />
                                    {t(`rank.${hydrated ? status.rank.id : RANKS[0]!.id}`)}
                                    {hydrated && shop.owned.includes("legend") && (
                                        <span className="border-gm-gold-edge text-gm-gold rounded-full border-2 px-2 py-0.5 text-xs font-bold">
                                            {t("shop.legend")}
                                        </span>
                                    )}
                                </p>
                                <div
                                    className="bg-gm-void border-gm-line mt-3 h-2.5 overflow-hidden rounded-full border"
                                    role="progressbar"
                                    aria-label={t("shop.rank.title")}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={hydrated ? Math.round(status.progress * 100) : 0}>
                                    <div
                                        className="bg-gm-cyan h-full"
                                        style={{ width: `${hydrated ? status.progress * 100 : 0}%` }}
                                    />
                                </div>
                                <p className="text-gm-ink-dim mt-2 text-xs">
                                    {number(xp)} XP ·{" "}
                                    {hydrated && status.next
                                        ? t("shop.rank.next", {
                                              xp: status.xpToNext,
                                              rank: t(`rank.${status.next.id}`),
                                          })
                                        : t("shop.rank.top")}
                                </p>
                            </div>
                        </div>
                    </section>

                    {failed && (
                        <p role="alert" className="text-gm-coral text-sm">
                            {t("shop.failed")}
                        </p>
                    )}

                    {groups.map(({ kind, title }) => {
                        const items = SHOP_ITEMS.filter(item => item.kind === kind);
                        return (
                            <section
                                key={kind}
                                aria-labelledby={`shop-${kind}`}
                                className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                                <div className="sheet-head">
                                    <span className="sheet-tab">{String(items.length).padStart(2, "0")}</span>
                                    <h2 id={`shop-${kind}`} className="sheet-title">
                                        {title}
                                    </h2>
                                </div>
                                {kind === "theme" && hydrated && (
                                    <div
                                        role="radiogroup"
                                        aria-label={t("shop.themeGroup")}
                                        className="border-gm-rule flex flex-wrap gap-2 border-b p-3">
                                        {([null, ...items.map(item => item.id as ThemeId)] as const).map(id => {
                                            const owned = id === null || shop.owned.includes(id);
                                            const active = shop.theme === id;
                                            return (
                                                <button
                                                    key={id ?? "standard"}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={active}
                                                    disabled={!owned}
                                                    onClick={() => setTheme(id)}
                                                    className={`focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                                                        active
                                                            ? "border-gm-lime-edge text-gm-ink bg-gm-deep"
                                                            : "border-gm-line text-gm-ink-soft hover:border-gm-grape-hi"
                                                    }`}>
                                                    <Swatch id={id ?? "standard"} />
                                                    {id === null ? t("shop.standard") : t(`shop.item.${id}.name`)}
                                                    {active && <Check className="h-4 w-4" aria-hidden="true" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                <ul>
                                    {items.map(item => {
                                        const Icon = ICONS[item.id] ?? Eye;
                                        const owned = hydrated && shop.owned.includes(item.id);
                                        const missing = item.price - balance;
                                        const extra = item.id === "zebra" || item.id === "wide" ? item.id : null;
                                        return (
                                            <li
                                                key={item.id}
                                                data-testid={`shop-item-${item.id}`}
                                                className="border-gm-rule grid items-center gap-3 border-b px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto]">
                                                <div className="flex min-w-0 items-start gap-3">
                                                    {item.kind === "theme" ? (
                                                        <Swatch id={item.id as ThemeId} />
                                                    ) : (
                                                        <span
                                                            className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border-2"
                                                            aria-hidden="true">
                                                            <Icon className="h-4 w-4" />
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <h3 className="text-gm-ink font-semibold">
                                                            {t(`shop.item.${item.id}.name`)}
                                                        </h3>
                                                        <p className="text-gm-ink-soft mt-0.5 text-sm leading-relaxed">
                                                            {t(`shop.item.${item.id}.text`)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 sm:justify-end">
                                                    {owned ? (
                                                        extra ? (
                                                            <button
                                                                type="button"
                                                                role="switch"
                                                                aria-checked={shop[extra]}
                                                                aria-label={t(`shop.item.${item.id}.name`)}
                                                                onClick={() => setExtra(extra, !shop[extra])}
                                                                className={`focus-visible:outline-gm-cyan min-h-11 min-w-20 cursor-pointer rounded-full border-2 px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                                                    shop[extra]
                                                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                                                        : "border-gm-line text-gm-ink-soft"
                                                                }`}>
                                                                {shop[extra] ? t("shop.extraOn") : t("shop.extraOff")}
                                                            </button>
                                                        ) : (
                                                            <span className="text-gm-lime flex items-center gap-1.5 text-sm font-semibold">
                                                                <Check className="h-4 w-4" aria-hidden="true" />
                                                                {t("shop.owned")}
                                                            </span>
                                                        )
                                                    ) : (
                                                        <>
                                                            <span className="text-gm-gold flex items-center gap-1.5 font-bold tabular-nums">
                                                                <Coins className="h-4 w-4" aria-hidden="true" />
                                                                {item.price}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                disabled={!hydrated || missing > 0}
                                                                onClick={() => buy(item)}
                                                                className="btn-arcade btn-arcade-sm btn-arcade-lime disabled:cursor-not-allowed disabled:opacity-50">
                                                                {hydrated && missing > 0
                                                                    ? t("shop.cantAfford", { missing })
                                                                    : t("shop.buy", { price: item.price })}
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        );
                    })}

                    <p className="text-gm-ink-dim text-xs leading-relaxed">{t("shop.deviceNote")}</p>
                    <p className="sr-only" role="status" aria-live="polite">
                        {announcement}
                    </p>
                </div>
            </section>
        </PageLayout>
    );
}
