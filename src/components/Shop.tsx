"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "~/components/ui/dialog";
import {
    ShoppingCart,
    Star,
    Zap,
    Trophy,
    Coins,
    Sparkles,
    Gamepad2,
    Lightbulb,
    Check,
    Ban,
    Snowflake,
    Cake,
    GitPullRequestArrow,
    Timer,
    Lock,
    CalendarClock,
} from "lucide-react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { getRandomGitTip } from "~/lib/ProGitTips";
import { useSeasonalEvent } from "~/hooks/useSeasonalEvent";
import {
    SEASONAL_COIN_MULTIPLIER,
    eventForTheme,
    formatEventDate,
    lastDayOf,
    nextWindow,
    seasonalOffer,
    type SeasonalEvent,
    type SeasonalOffer,
} from "~/lib/seasonalEvents";
import { CoinMultiplierMark } from "~/components/seasonal/CoinMultiplierMark";
import { SeasonTerminalPreview } from "~/components/seasonal/SeasonTerminalPreview";
import { Prose, SEASON_ICONS, SeasonBranchPill, eventName, timeLeftLabel } from "~/components/seasonal/seasonMeta";

interface ShopItem {
    id: string;
    name: string;
    description: string;
    price: number;
    icon: React.ReactNode;
    category: "cosmetic" | "utility" | "achievement" | "special";
    rarity: "common" | "rare" | "epic" | "legendary";
}

/** A limited theme, with the event that sells it and how the shop offers it right now. */
interface LimitedItem {
    item: ShopItem;
    event: SeasonalEvent;
    offer: SeasonalOffer;
}

interface ShopProps {
    isOpen: boolean;
    onClose: () => void;
}

/**
 * Rarity is a shop concept, not a Git one, so it rides the neutral / info / brand / reward
 * end of the palette. Lime and coral stay reserved for "owned" and "can't afford", which are
 * the two states a player actually acts on.
 */
const rarityBadgeVariant = {
    common: "outline",
    rare: "info",
    epic: "secondary",
    legendary: "reward",
} as const;

const rarityIconColor = {
    common: "text-gm-ink-dim",
    rare: "text-gm-cyan",
    epic: "text-gm-grape-hi",
    legendary: "text-gm-gold",
} as const;

export function Shop({ isOpen, onClose }: ShopProps) {
    const { progressManager } = useGameContext();
    const { t, language } = useLanguage();
    const { live, now, ready } = useSeasonalEvent();

    // State für force re-render nach Käufen
    const [, forceUpdate] = useState({});
    const [showProTip, setShowProTip] = useState(false);
    const [currentTip, setCurrentTip] = useState("");
    const [proTipsEnabled, setProTipsEnabled] = useState(true);
    // What the polite live region says after a purchase, and the item whose "Purchased" badge
    // takes focus once it has replaced the Buy button that had it.
    const [announcement, setAnnouncement] = useState("");
    const [justBought, setJustBought] = useState<string | null>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    // The Buy button that had focus is gone once the item is owned, which would drop focus onto the
    // dialog itself. Its "Purchased" badge sits exactly where it was, so focus moves there.
    useEffect(() => {
        if (justBought) document.getElementById(ownedBadgeId(justBought))?.focus();
    }, [justBought]);

    // Load Pro Tips enabled state
    useEffect(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("proTipsEnabled");
            if (saved !== null) {
                setProTipsEnabled(saved === "true");
            }
        }
    }, []);

    // Force re-render when dialog opens to show latest progress
    useEffect(() => {
        // Component will re-render when isOpen changes
    }, [isOpen]);

    // Get fresh data on each render to ensure updates are reflected
    const progress = progressManager.getProgress();
    const playerCoins = progress.coins; // Use coins instead of score
    const purchasedItems = progressManager.getPurchasedItems();

    // Define shop items with translations
    const shopItems: ShopItem[] = [
        {
            id: "dark-terminal",
            name: t("shop.item.darkTerminal.name"),
            description: t("shop.item.darkTerminal.description"),
            price: 25,
            icon: <Star className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "common",
        },
        {
            id: "matrix-terminal",
            name: t("shop.item.matrixTerminal.name"),
            description: t("shop.item.matrixTerminal.description"),
            price: 50,
            icon: <Zap className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "rare",
        },
        {
            id: "golden-terminal",
            name: t("shop.item.goldenTerminal.name"),
            description: t("shop.item.goldenTerminal.description"),
            price: 100,
            icon: <Trophy className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "legendary",
        },
        {
            id: "git-mascot",
            name: t("shop.item.gitMascot.name"),
            description: t("shop.item.gitMascot.description"),
            price: 75,
            icon: <Sparkles className="h-6 w-6" />,
            category: "special",
            rarity: "rare",
        },
        {
            id: "victory-sound",
            name: t("shop.item.victorySound.name"),
            description: t("shop.item.victorySound.description"),
            price: 40,
            icon: <Gamepad2 className="h-6 w-6" />,
            category: "special",
            rarity: "common",
        },
        {
            id: "double-xp",
            name: t("shop.item.doubleXp.name"),
            description: t("shop.item.doubleXp.description"),
            price: 120,
            icon: <Zap className="h-6 w-6" />,
            category: "utility",
            rarity: "epic",
        },
        {
            id: "emoji-commits",
            name: t("shop.item.emojiCommits.name"),
            description: t("shop.item.emojiCommits.description"),
            price: 35,
            icon: <Sparkles className="h-6 w-6" />,
            category: "special",
            rarity: "common",
        },
        {
            id: "pro-tips",
            name: t("shop.item.proTips.name"),
            description: t("shop.item.proTips.description"),
            price: 60,
            icon: <Lightbulb className="h-6 w-6" />,
            category: "utility",
            rarity: "rare",
        },
        {
            id: "git-legend",
            name: t("shop.item.gitLegend.name"),
            description: t("shop.item.gitLegend.description"),
            price: 300,
            icon: <Trophy className="h-6 w-6" />,
            category: "achievement",
            rarity: "legendary",
        },
        // The limited themes. Each is on sale only while its seasonal event runs, and once bought it
        // is a theme like any other, all year. Which event sells which one is the calendar's call
        // (SEASONAL_EVENTS in src/lib/seasonalEvents.ts), not something repeated here.
        {
            id: "frost-terminal",
            name: t("season.theme.frost-terminal.name"),
            description: t("season.theme.frost-terminal.description"),
            price: 80,
            icon: <Snowflake className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "epic",
        },
        {
            id: "confetti-terminal",
            name: t("season.theme.confetti-terminal.name"),
            description: t("season.theme.confetti-terminal.description"),
            price: 80,
            icon: <Cake className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "epic",
        },
        {
            id: "lantern-terminal",
            name: t("season.theme.lantern-terminal.name"),
            description: t("season.theme.lantern-terminal.description"),
            price: 80,
            icon: <GitPullRequestArrow className="h-6 w-6" />,
            category: "cosmetic",
            rarity: "epic",
        },
    ];

    // The year-round stock, the limited theme on sale this week (if an event is running), and the
    // other limited themes, which show as owned or as a teaser saying when they come back. Until the
    // clock has been read after hydration `now` is 0, which offers every unowned one as a teaser:
    // nothing limited is ever for sale on a guess.
    const regularItems = shopItems.filter(item => !eventForTheme(item.id));
    const limitedItems: LimitedItem[] = shopItems.flatMap(item => {
        const event = eventForTheme(item.id);
        return event ? [{ item, event, offer: seasonalOffer(event, purchasedItems.includes(item.id), now) }] : [];
    });
    const featured = live ? limitedItems.find(limited => limited.event.id === live.event.id) : undefined;
    const featuredItem = featured?.item;
    const shelfItems = limitedItems.filter(limited => limited !== featured);

    const FeaturedIcon = live ? SEASON_ICONS[live.event.id] : Sparkles;

    /** A limited item can only be bought while its event runs; the dialog may outlive the event. */
    const isOnSale = (item: ShopItem) => limitedItems.find(limited => limited.item === item)?.offer !== "teaser";

    const handlePurchase = (item: ShopItem) => {
        if (isOnSale(item) && playerCoins >= item.price && !purchasedItems.includes(item.id)) {
            // Spend coins and purchase item
            if (progressManager.spendPoints(item.price)) {
                progressManager.purchaseItem(item.id);

                // Handle special item effects
                if (item.id === "double-xp") {
                    progressManager.activateDoubleXp();
                    console.log("Double XP activated for 7 days!");
                }

                // Handle pro-tips item
                if (item.id === "pro-tips") {
                    setCurrentTip(getRandomGitTip());
                    setShowProTip(true);
                }

                // Force component re-render to show updated state
                forceUpdate({});
                setJustBought(item.id);
                setAnnouncement(
                    t("season.purchased")
                        .replace("{item}", item.name)
                        .replace("{coins}", String(progressManager.getCoins())),
                );

                // Show success message
                console.log(`Successfully purchased ${item.name}!`);
            }
        }
    };

    // `muted` for a price that cannot be paid today (a limited theme waiting for its event): still
    // written out so a player can save up, but not in full gold beside the things on sale now.
    const priceTag = (item: ShopItem, muted = false) => (
        <p className={`inline-flex items-center gap-1.5 font-semibold ${muted ? "text-gm-ink-soft" : "text-gm-gold"}`}>
            <Coins className={`h-4 w-4 shrink-0 ${muted ? "text-gm-gold-edge" : ""}`} aria-hidden="true" />
            <span>{item.price}</span>
            <span className="sr-only">{t("shop.coins")}</span>
        </p>
    );

    const purchaseAction = (item: ShopItem) => {
        if (purchasedItems.includes(item.id)) {
            return (
                /* Owned never rides on colour alone: lime chip + check + the word. Focusable from
                   script only, so focus has somewhere to land when it replaces the Buy button. */
                <Badge id={ownedBadgeId(item.id)} tabIndex={-1} className="self-start sm:self-auto">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("shop.purchased")}
                </Badge>
            );
        }

        const canAfford = playerCoins >= item.price;
        return (
            <Button
                onClick={() => handlePurchase(item)}
                disabled={!canAfford}
                size="sm"
                variant={canAfford ? "secondary" : "destructive"}
                className="w-full sm:w-auto">
                {canAfford ? (
                    <>
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                        {t("shop.buy")}
                    </>
                ) : (
                    <>
                        <Ban className="h-4 w-4" aria-hidden="true" />
                        {t("shop.insufficient")}
                    </>
                )}
            </Button>
        );
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent
                    className="sm:max-w-3xl"
                    closeLabel={t("minigame.close")}
                    // Radix would focus the first tabbable element, which is a Buy button — the
                    // featured one during an event. Opened from the event banner with Enter, a
                    // second Enter (a double press, a held key) would then spend 80 coins with no
                    // confirmation. The title is where reading starts and presses nothing.
                    onOpenAutoFocus={event => {
                        event.preventDefault();
                        titleRef.current?.focus();
                        // A fresh visit starts with nothing to announce.
                        setAnnouncement("");
                        setJustBought(null);
                    }}>
                    <DialogHeader>
                        <DialogTitle ref={titleRef} tabIndex={-1} className="flex items-center gap-2 self-start">
                            <ShoppingCart className="text-gm-gold h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden="true" />
                            {t("shop.title")}
                        </DialogTitle>
                        <DialogDescription>{t("shop.subtitle")}</DialogDescription>
                        <p className="border-gm-gold-edge text-gm-gold mt-1 inline-flex items-center gap-2 self-start rounded-full border-2 px-3 py-1 text-sm font-semibold">
                            <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                                {t("shop.balance")}: {playerCoins} {t("shop.coins")}
                            </span>
                        </p>
                        {/* Says what a purchase did, since the press itself only swaps a button for a
                            badge: the item and the balance left. Always mounted, so it is listening
                            before the first message arrives. */}
                        <p role="status" aria-live="polite" className="sr-only">
                            {announcement}
                        </p>
                    </DialogHeader>

                    {/* The running event's limited theme, ahead of the year-round stock: it is the
                        only thing in the shop with a deadline. The strip on top says which event,
                        for how long, and what it does to coins. */}
                    {live && featuredItem && (
                        <section
                            aria-labelledby="shop-season-event"
                            className={`gm-inset mt-5 flex min-w-0 flex-col gap-4 p-4 sm:p-5 ${
                                purchasedItems.includes(featuredItem.id) ? "border-gm-lime-edge" : "border-gm-cyan-edge"
                            }`}>
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                <p
                                    id="shop-season-event"
                                    className="text-gm-ink flex min-w-0 items-center gap-2 font-bold">
                                    <FeaturedIcon className="text-gm-cyan h-5 w-5 shrink-0" aria-hidden="true" />
                                    <span className="min-w-0">{eventName(t, live.event.id)}</span>
                                </p>
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <SeasonBranchPill id={live.event.id} />
                                    <span className="gm-chip border-gm-line text-gm-ink-soft">
                                        <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                                        <Prose text={timeLeftLabel(t, live, now, language)} language={language} />
                                    </span>
                                </div>
                            </div>
                            <p className="text-gm-ink-soft flex items-start gap-2 text-sm leading-relaxed">
                                <CoinMultiplierMark
                                    multiplier={SEASONAL_COIN_MULTIPLIER}
                                    label={t("season.doubleCoins")}
                                    className="mt-0.5"
                                />
                                <span className="min-w-0 text-pretty">
                                    <Prose text={t("season.doubleCoinsDetail")} language={language} />
                                </span>
                            </p>

                            <div className="border-gm-line grid grid-cols-1 gap-4 border-t-2 pt-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-center">
                                <SeasonTerminalPreview event={live.event} compact />
                                <div className="flex min-w-0 flex-col gap-2">
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="text-gm-ink min-w-0 text-base font-bold [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                            {featuredItem.name}
                                        </h3>
                                        {/* A time fact, not a rarity tier and not a branch, so it is
                                            drawn like the other time chip on this card: a neutral
                                            outline with a timer. Cyan stays the season's branch. */}
                                        <span className="gm-chip border-gm-line text-gm-ink-soft shrink-0">
                                            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                                            {t("season.limited")}
                                        </span>
                                    </div>
                                    <p className="text-gm-ink-soft text-sm leading-relaxed text-pretty">
                                        {featuredItem.description}
                                    </p>
                                    {purchasedItems.includes(featuredItem.id) ? (
                                        <p className="text-gm-ink-soft text-xs leading-relaxed">
                                            {t("season.ownedNote")}
                                        </p>
                                    ) : (
                                        <>
                                            <p className="text-gm-ink-dim flex items-center gap-1.5 text-xs">
                                                <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                                {t("season.onSaleUntil").replace(
                                                    "{date}",
                                                    formatEventDate(lastDayOf(live.window), language),
                                                )}
                                            </p>
                                            <p className="text-gm-ink-dim text-xs leading-relaxed text-pretty">
                                                {t("season.keepsForever")}
                                            </p>
                                        </>
                                    )}
                                    <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        {priceTag(featuredItem)}
                                        {purchaseAction(featuredItem)}
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    <ul className="mt-5 grid list-none grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                        {regularItems.map(item => {
                            const isPurchased = purchasedItems.includes(item.id);

                            return (
                                <li
                                    key={item.id}
                                    className={`gm-inset flex min-w-0 flex-col gap-3 p-4 transition-colors duration-200 ease-[var(--ease-out-expo)] ${
                                        isPurchased ? "border-gm-lime-edge" : ""
                                    }`}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span
                                                className={`shrink-0 ${rarityIconColor[item.rarity]}`}
                                                aria-hidden="true">
                                                {item.icon}
                                            </span>
                                            <h3 className="text-gm-ink min-w-0 text-base font-bold [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                                {item.name}
                                            </h3>
                                        </div>
                                        <Badge variant={rarityBadgeVariant[item.rarity]} className="shrink-0">
                                            {t(`shop.rarity.${item.rarity}`)}
                                        </Badge>
                                    </div>

                                    <p className="text-gm-ink-soft text-sm leading-relaxed">{item.description}</p>

                                    <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        {priceTag(item)}

                                        {item.id === "pro-tips" && isPurchased ? (
                                            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                                                <Button
                                                    onClick={() => {
                                                        setCurrentTip(getRandomGitTip());
                                                        setShowProTip(true);
                                                    }}
                                                    size="sm"
                                                    variant="secondary"
                                                    className="w-full sm:w-auto">
                                                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                                                    {t("shop.showTip")}
                                                </Button>
                                                <Button
                                                    onClick={() => {
                                                        const newState = !proTipsEnabled;
                                                        setProTipsEnabled(newState);
                                                        localStorage.setItem("proTipsEnabled", String(newState));
                                                        forceUpdate({});
                                                    }}
                                                    size="sm"
                                                    variant="outline"
                                                    aria-pressed={proTipsEnabled}
                                                    className="w-full sm:w-auto">
                                                    {proTipsEnabled
                                                        ? t("shop.proTip.disable")
                                                        : t("shop.proTip.enable")}
                                                </Button>
                                            </div>
                                        ) : (
                                            purchaseAction(item)
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Every other limited theme: owned ones stay listed so a player can see they
                        have them, and the rest are locked teasers that say when they come back. */}
                    {ready && shelfItems.length > 0 && (
                        <section aria-labelledby="shop-seasonal-heading" className="mt-6">
                            <h3
                                id="shop-seasonal-heading"
                                className="text-gm-ink flex items-center gap-2 text-base font-bold">
                                <CalendarClock className="text-gm-cyan h-5 w-5 shrink-0" aria-hidden="true" />
                                {t("season.seasonalHeading")}
                            </h3>
                            <p className="text-gm-ink-dim mt-1 text-sm">{t("season.seasonalNote")}</p>
                            {/* Columns follow the count: two during an event, three the rest of the year,
                                so the row is always full and never ends in an empty slot. */}
                            <ul
                                className={`mt-3 grid list-none grid-cols-1 gap-3 ${
                                    shelfItems.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
                                }`}>
                                {shelfItems.map(({ item, event, offer }) => {
                                    const owned = offer === "owned";
                                    const Icon = SEASON_ICONS[event.id];

                                    return (
                                        <li
                                            key={item.id}
                                            className={`gm-inset flex min-w-0 flex-col gap-2 p-4 ${
                                                owned ? "border-gm-lime-edge" : ""
                                            }`}>
                                            <div className="flex min-w-0 items-center gap-2">
                                                <Icon
                                                    className={`h-5 w-5 shrink-0 ${owned ? "text-gm-cyan" : "text-gm-ink-dim"}`}
                                                    aria-hidden="true"
                                                />
                                                <h4 className="text-gm-ink min-w-0 text-sm font-bold [overflow-wrap:anywhere]">
                                                    {item.name}
                                                </h4>
                                            </div>
                                            <p className="text-gm-ink-dim text-xs">{eventName(t, event.id)}</p>
                                            {owned ? (
                                                <>
                                                    <Badge className="mt-auto self-start">
                                                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {t("shop.purchased")}
                                                    </Badge>
                                                    <p className="text-gm-ink-soft text-xs">{t("season.ownedNote")}</p>
                                                </>
                                            ) : (
                                                /* The price is shown ahead of time, so a player can
                                                   save up for the day it comes back. Stacked, so every
                                                   teaser keeps the same two rows whatever the date's
                                                   length, like the owned card's badge and note. */
                                                <div className="mt-auto flex flex-col items-start gap-1">
                                                    <p className="text-gm-ink-soft flex min-w-0 items-center gap-1.5 text-sm">
                                                        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                        {t("season.returnsOn").replace(
                                                            "{date}",
                                                            formatEventDate(nextWindow(event, now).start, language),
                                                        )}
                                                    </p>
                                                    {priceTag(item, true)}
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}

                    <DialogFooter>
                        <Button onClick={onClose} variant="outline" className="w-full sm:w-auto">
                            {t("minigame.close")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Pro Tip Dialog */}
            <Dialog open={showProTip} onOpenChange={setShowProTip}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Lightbulb className="text-gm-gold h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden="true" />
                            {t("shop.proTip.title")}
                        </DialogTitle>
                        <DialogDescription>{t("shop.proTip.subtitle")}</DialogDescription>
                    </DialogHeader>

                    <div className="gm-inset mt-4 p-4">
                        <p className="text-gm-ink-soft leading-relaxed">{currentTip}</p>
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setShowProTip(false)} variant="outline" className="w-full sm:w-auto">
                            {t("minigame.close")}
                        </Button>
                        <Button
                            onClick={() => {
                                setCurrentTip(getRandomGitTip());
                            }}
                            variant="secondary"
                            className="w-full sm:w-auto">
                            <Lightbulb className="h-4 w-4" aria-hidden="true" />
                            {t("shop.proTip.another")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

/** The id of an owned item's "Purchased" badge, where focus lands right after buying it. */
function ownedBadgeId(itemId: string): string {
    return `shop-owned-${itemId}`;
}

interface ShopContextValue {
    openShop: () => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

/** Opens the shop from anywhere inside the layout (navbar purse, landing page, level pages). */
export function useShop(): ShopContextValue {
    const context = useContext(ShopContext);
    if (!context) {
        throw new Error("useShop must be used inside <ShopProvider>");
    }
    return context;
}

/**
 * Mounts the shop once for the whole app.
 *
 * It used to live only on the landing page, so the coin balance in the navbar was a dead end on
 * every other route: the number told you what you could spend without offering anywhere to spend
 * it. One provider keeps a single dialog instance no matter who opens it.
 */
export function ShopProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <ShopContext.Provider value={{ openShop: () => setIsOpen(true) }}>
            {children}
            <Shop isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </ShopContext.Provider>
    );
}
