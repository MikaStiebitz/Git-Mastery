"use client";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Palette, Lock, Check } from "lucide-react";
import { useTerminalTheme } from "~/contexts/TerminalThemeContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { useSeasonalEvent } from "~/hooks/useSeasonalEvent";
import { useSponsor } from "~/components/SponsorDialog";
import { supporterCodesConfigured } from "~/lib/supporter/code";
import { eventForTheme, formatEventDate, lastDayOf, seasonalOffer } from "~/lib/seasonalEvents";
import { SEASON_ICONS, themeName } from "~/components/seasonal/seasonMeta";

interface TerminalThemeSwitcherProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TerminalThemeSwitcher({ isOpen, onClose }: TerminalThemeSwitcherProps) {
    const { currentTheme, availableThemes, setTheme, isThemeUnlocked } = useTerminalTheme();
    const { t, language } = useLanguage();
    const { live, now } = useSeasonalEvent();
    const { openSponsor } = useSponsor();

    // A limited theme appears here once it is owned, for good, or while its event is selling it —
    // the same rule the shop uses (`seasonalOffer`). The rest of the year an unowned one would be a
    // locked tile with no way to unlock it; the shop is where it is teased, with the date it comes
    // back.
    const themes = availableThemes.filter(theme => {
        // The supporters' theme is only on offer once supporter codes can be redeemed at all.
        if (theme.supporter) return isThemeUnlocked(theme.id) || supporterCodesConfigured();
        const event = eventForTheme(theme.id);
        return !event || seasonalOffer(event, isThemeUnlocked(theme.id), now) !== "teaser";
    });

    const handleThemeSelect = (themeId: string) => {
        // A locked supporter theme is a door to the sponsor dialog, which says how to get it.
        if (!isThemeUnlocked(themeId) && availableThemes.find(theme => theme.id === themeId)?.supporter) {
            onClose();
            openSponsor();
            return;
        }
        if (isThemeUnlocked(themeId)) {
            setTheme(themeId);
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Palette className="text-gm-grape-hi h-5 w-5 shrink-0" aria-hidden="true" />
                        {t("themes.title")}
                    </DialogTitle>
                    <DialogDescription>{t("themes.subtitle")}</DialogDescription>
                </DialogHeader>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {themes.map((theme, index) => {
                        const isUnlocked = isThemeUnlocked(theme.id);
                        const isActive = currentTheme.id === theme.id;
                        const event = eventForTheme(theme.id);
                        // A limited theme goes by the name the shop sold it under, in the player's
                        // language, with its event's glyph — a German player who bought the
                        // "Laternen-Terminal" should not have to go looking for "Lantern".
                        const name = event ? themeName(t, theme.id) : theme.name;
                        const SeasonIcon = event ? SEASON_ICONS[event.id] : null;
                        const hintId = `theme-hint-${theme.id}`;
                        // Locked tiles dim their title and preview, never the hint: the hint is the
                        // one thing on the tile worth reading, and at 55% it fell below AA.
                        const dim = isUnlocked ? "" : "opacity-55";
                        // An odd last tile (the four base themes plus a limited one) takes the whole
                        // row, preview beside its name, so the grid never ends in an empty slot.
                        const wide = themes.length % 2 === 1 && index === themes.length - 1;

                        return (
                            <button
                                key={theme.id}
                                type="button"
                                aria-pressed={isActive}
                                // aria-disabled rather than disabled, so a locked tile stays in the tab
                                // order and its hint is read out; the click handler ignores it.
                                aria-disabled={(!isUnlocked && !theme.supporter) || undefined}
                                aria-describedby={isUnlocked ? undefined : hintId}
                                onClick={() => handleThemeSelect(theme.id)}
                                className={`gm-inset focus-visible:outline-gm-cyan cursor-pointer p-4 text-start transition-[transform,box-shadow,border-color] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 aria-disabled:cursor-not-allowed motion-reduce:transition-[border-color] ${
                                    wide
                                        ? "sm:col-span-2 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:content-center sm:gap-x-4"
                                        : ""
                                } ${
                                    isActive
                                        ? "border-gm-lime shadow-[0_4px_0_var(--color-gm-lime-edge)]"
                                        : isUnlocked
                                          ? "hover:border-gm-grape-hi shadow-[0_4px_0_var(--color-gm-line)] hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-line)] motion-reduce:hover:translate-y-0"
                                          : "shadow-none"
                                }`}>
                                <div
                                    className={`mb-3 flex items-center justify-between gap-2 ${dim} ${
                                        wide
                                            ? isUnlocked
                                                ? "sm:col-start-1 sm:row-span-2 sm:row-start-1 sm:mb-0 sm:self-center"
                                                : "sm:col-start-1 sm:row-start-1 sm:mb-0 sm:self-end"
                                            : ""
                                    }`}>
                                    <h3 className="text-gm-ink flex min-w-0 items-center gap-2 font-semibold">
                                        {SeasonIcon && (
                                            <SeasonIcon className="text-gm-cyan h-4 w-4 shrink-0" aria-hidden="true" />
                                        )}
                                        <span className="truncate">{name}</span>
                                    </h3>
                                    <div className="flex flex-shrink-0 items-center gap-2">
                                        {isActive && <Check className="text-gm-lime h-4 w-4" aria-hidden="true" />}
                                        {!isUnlocked && <Lock className="text-gm-ink-dim h-4 w-4" aria-hidden="true" />}
                                    </div>
                                </div>

                                {/* Theme Preview — the purchased themes keep their own literal colours,
                                    and carry their material too: a bezel is most of what the price
                                    buys, so a preview without it is selling the wrong thing. The
                                    bloom is dropped via gm-term-preview, because three tiles glowing
                                    into a 16px gutter turns the dialog into a haze. */}
                                <div
                                    className={`gm-term-frame gm-term-preview relative overflow-hidden rounded-[0.7rem] border-2 p-2 [font-family:var(--font-code)] text-xs ${theme.frameClass ?? ""} ${dim} ${
                                        wide ? "sm:col-start-2 sm:row-span-2 sm:row-start-1" : ""
                                    }`}
                                    style={{
                                        backgroundColor: theme.colors.background,
                                        borderColor: theme.colors.border,
                                        color: theme.colors.text,
                                    }}>
                                    {theme.frameClass && (
                                        <span className="gm-term-fx" aria-hidden="true">
                                            <span className="gm-term-fx__ring">
                                                <span className="gm-term-fx__sweep" />
                                            </span>
                                        </span>
                                    )}
                                    <div className="mb-1 flex items-center gap-1 truncate">
                                        <span style={{ color: theme.colors.prompt }}>git-mastery:~$</span>
                                        <span>git status</span>
                                    </div>
                                    <div style={{ color: theme.colors.success }} className="mb-1 truncate">
                                        On branch main
                                    </div>
                                    <div style={{ color: theme.colors.warning }} className="truncate">
                                        Changes not staged for commit:
                                    </div>
                                    <div style={{ color: theme.colors.accent }} className="ms-2 truncate">
                                        modified: README.md
                                    </div>
                                </div>

                                {!isUnlocked && (
                                    <p
                                        id={hintId}
                                        className={`text-gm-ink-dim mt-2 text-xs ${
                                            wide ? "sm:col-start-1 sm:row-start-2 sm:self-start" : ""
                                        }`}>
                                        {theme.supporter
                                            ? t("support.theme.hint")
                                            : event && live?.event.id === event.id
                                              ? t("season.switcherHint").replace(
                                                    "{date}",
                                                    formatEventDate(lastDayOf(live.window), language),
                                                )
                                              : t("themes.unlockHint")}
                                    </p>
                                )}
                            </button>
                        );
                    })}
                </div>

                <DialogFooter className="sm:justify-center">
                    <Button onClick={onClose} variant="outline">
                        {t("themes.close")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
