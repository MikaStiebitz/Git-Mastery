"use client";

import { useOptionalAccount } from "@mastery/account/AuthProvider";
import { BookOpen, Coins, FlaskConical, GitBranch, GraduationCap, Home, School } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "~/contexts/LanguageContext";
import { coursePath, findLevel } from "~/content";
import { LANGUAGES } from "~/lib/languages";
import { summary, useHydrated, useProgress } from "~/lib/progress";
import { useCoins } from "~/lib/shopStore";
import { GIT_MASTERY_URL } from "~/lib/site";

import { AccountButton } from "./AccountButton";
import { Brand } from "./Brand";

/**
 * A lean version of Git Mastery's bar: the same sticky void strip with a 2px rule, the keycap, the
 * pill-shaped chips. SQL Mastery has four destinations, so there is no drawer: on a phone they
 * shrink to icons and stay where they are.
 */
export function Navbar() {
    const { t, language, setLanguage } = useI18n();
    const pathname = usePathname();
    const progress = useProgress();
    const hydrated = useHydrated();
    const { xp } = summary(progress);
    const { balance: coins } = useCoins();
    const shownXp = hydrated ? xp : 0;
    const shownCoins = hydrated ? coins : 0;

    // On a level page, "Courses" leads back to that level's course; elsewhere to the current one.
    const levelId = /^\/levels\/([^/]+)/.exec(pathname)?.[1];
    const levelCourse = levelId ? findLevel(levelId)?.course : undefined;
    const accountsOn = useOptionalAccount()?.enabled === true;

    const links = [
        {
            href: "/",
            label: t("nav.home"),
            icon: Home,
            current: pathname === "/",
            // With the Class link and the account button, a phone has no room for five links. The
            // logo leads home as well, so Home is the one that steps aside there.
            phoneHidden: accountsOn,
        },
        {
            href: levelCourse ? coursePath(levelCourse.id) : "/#course",
            label: t("courses.nav"),
            icon: BookOpen,
            current: pathname.startsWith("/levels"),
        },
        { href: "/learn/", label: t("learn.nav"), icon: GraduationCap, current: pathname.startsWith("/learn") },
        {
            href: "/playground/",
            label: t("nav.playground"),
            icon: FlaskConical,
            current: pathname.startsWith("/playground"),
        },
        // Classes need an account, so the link exists only in builds that have one.
        ...(accountsOn
            ? [
                  {
                      href: "/classroom/",
                      label: t("classroom.nav"),
                      icon: School,
                      current: pathname.startsWith("/classroom"),
                  },
              ]
            : []),
    ];

    return (
        <header className="border-gm-line bg-gm-void sticky top-0 z-(--z-sticky) border-b-2">
            <nav
                className="container mx-auto flex min-h-16 items-center gap-1.5 px-4 sm:gap-3"
                aria-label={t("nav.main")}>
                <Brand className="sm:me-3" compact />

                {/* With the Class link a phone needs every pixel, so the links lose their padding
                    there; a build without accounts keeps the roomier links it always had. */}
                <ul className={`flex min-w-0 items-center ${accountsOn ? "gap-0 sm:gap-1" : "gap-1"}`}>
                    {links.map(({ href, label, icon: Icon, current, phoneHidden }) => (
                        <li key={href} className={phoneHidden ? "hidden sm:block" : undefined}>
                            <Link
                                href={href}
                                aria-current={current ? "page" : undefined}
                                title={label}
                                className={`focus-visible:outline-gm-cyan flex h-10 items-center gap-2 rounded-full text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                    accountsOn ? "min-w-8 justify-center px-0 sm:min-w-9 sm:px-3" : "px-3"
                                } ${
                                    current
                                        ? "bg-gm-deep text-gm-ink"
                                        : "text-gm-ink-dim hover:bg-gm-night hover:text-gm-ink"
                                }`}>
                                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="sr-only md:not-sr-only">{label}</span>
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                    {/* XP and coins in one link to the shop. On a phone it drops the pill and stacks
                        the numbers over small labels, so it fits next to the language switch. */}
                    <Link
                        href="/shop/"
                        aria-current={pathname.startsWith("/shop") ? "page" : undefined}
                        title={t("shop.nav")}
                        className="text-gm-gold sm:border-gm-gold-edge sm:bg-gm-night focus-visible:outline-gm-cyan hover:text-gm-ink flex shrink-0 items-center gap-2 px-1 text-xs font-bold tabular-nums focus-visible:outline-3 focus-visible:outline-offset-2 sm:h-10 sm:rounded-full sm:border-2 sm:px-3">
                        <span className="flex flex-col gap-0.5 text-[10px] leading-none sm:hidden" aria-hidden="true">
                            <span className="flex items-center justify-end gap-0.5">
                                <span>{shownXp.toLocaleString(language)}</span>
                                <span className="w-3 text-[8px]">XP</span>
                            </span>
                            <span className="flex items-center justify-end gap-0.5">
                                <span>{shownCoins.toLocaleString(language)}</span>
                                <Coins className="h-3 w-3" />
                            </span>
                        </span>
                        <span className="hidden items-center gap-2 sm:flex" aria-hidden="true">
                            <span>{t("nav.xp", { xp: shownXp })}</span>
                            <span className="bg-gm-line h-4 w-px" />
                            <Coins className="h-4 w-4" />
                            <span>{shownCoins.toLocaleString(language)}</span>
                        </span>
                        <span className="sr-only" aria-live="polite">
                            {t("shop.nav.readout", { xp: shownXp, coins: shownCoins })}
                        </span>
                    </Link>

                    <div
                        role="group"
                        aria-label={t("nav.language")}
                        className="gm-inset flex items-center gap-0.5 rounded-full p-0.5">
                        {LANGUAGES.map(option => (
                            <button
                                key={option.code}
                                type="button"
                                lang={option.code}
                                aria-pressed={language === option.code}
                                title={option.nativeName}
                                onClick={() => setLanguage(option.code)}
                                className={`focus-visible:outline-gm-cyan h-8 min-w-8 cursor-pointer rounded-full px-2 text-xs font-bold uppercase transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 sm:min-w-9 ${
                                    language === option.code
                                        ? "bg-gm-grape text-gm-ink"
                                        : "text-gm-ink-dim hover:text-gm-ink"
                                }`}>
                                {option.code}
                            </button>
                        ))}
                    </div>

                    <AccountButton />

                    <a
                        href={GIT_MASTERY_URL}
                        title={t("nav.sisterHint")}
                        className="group border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan hidden h-10 items-center gap-2 rounded-full border-2 px-3 text-xs font-bold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 lg:flex">
                        <GitBranch className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        {t("nav.sister")}
                    </a>
                </div>
            </nav>
        </header>
    );
}
