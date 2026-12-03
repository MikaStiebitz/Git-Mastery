"use client";

import { BookOpen, FlaskConical, GitBranch, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "~/contexts/LanguageContext";
import { LANGUAGES } from "~/lib/languages";
import { summary, useHydrated, useProgress } from "~/lib/progress";
import { GIT_MASTERY_URL } from "~/lib/site";

import { Brand } from "./Brand";

/**
 * A lean version of Git Mastery's bar: the same sticky void strip with a 2px rule, the keycap, the
 * pill-shaped chips. SQL Mastery has three destinations, so there is no drawer: on a phone they
 * shrink to icons and stay where they are.
 */
export function Navbar() {
    const { t, language, setLanguage } = useI18n();
    const pathname = usePathname();
    const progress = useProgress();
    const hydrated = useHydrated();
    const { xp } = summary(progress);

    const links = [
        { href: "/", label: t("nav.home"), icon: Home, current: pathname === "/" },
        { href: "/#course", label: t("nav.course"), icon: BookOpen, current: pathname.startsWith("/levels") },
        {
            href: "/playground/",
            label: t("nav.playground"),
            icon: FlaskConical,
            current: pathname.startsWith("/playground"),
        },
    ];

    return (
        <header className="border-gm-line bg-gm-void sticky top-0 z-(--z-sticky) border-b-2">
            <nav
                className="container mx-auto flex min-h-16 items-center gap-2 px-4 sm:gap-3"
                aria-label={t("nav.main")}>
                <Brand className="me-1 sm:me-3" compact />

                <ul className="flex min-w-0 items-center gap-1">
                    {links.map(({ href, label, icon: Icon, current }) => (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={current ? "page" : undefined}
                                title={label}
                                className={`focus-visible:outline-gm-cyan flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 ${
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

                <div className="ms-auto flex shrink-0 items-center gap-2">
                    <span
                        className="border-gm-gold-edge bg-gm-night text-gm-gold hidden h-10 items-center rounded-full border-2 px-3 text-xs font-bold tabular-nums sm:flex"
                        aria-live="polite">
                        {t("nav.xp", { xp: hydrated ? xp : 0 })}
                    </span>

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
                                className={`focus-visible:outline-gm-cyan h-8 min-w-9 cursor-pointer rounded-full px-2 text-xs font-bold uppercase transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                    language === option.code
                                        ? "bg-gm-grape text-gm-ink"
                                        : "text-gm-ink-dim hover:text-gm-ink"
                                }`}>
                                {option.code}
                            </button>
                        ))}
                    </div>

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
