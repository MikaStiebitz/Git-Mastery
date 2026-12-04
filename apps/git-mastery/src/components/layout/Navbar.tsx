import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import {
    Coins,
    Heart,
    Trophy,
    GitBranch,
    Terminal,
    BookCopy,
    Home,
    Code,
    Languages,
    Menu,
    X,
    Github,
    Star,
    Download,
    HelpCircle,
    Settings,
    Check,
    Gamepad2,
    ShoppingCart,
    UserRound,
    ListOrdered,
    LifeBuoy,
    School,
    MessagesSquare,
    Database,
} from "lucide-react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { LANGUAGES, textDirection, type Language } from "~/lib/languages";
import { ClientOnly } from "~/components/ClientOnly";
import { BadgeDisplay } from "~/components/BadgeDisplay";
import { DebugModal } from "~/components/DebugModal";
import { cn } from "~/lib/utils";
import { useSponsor } from "~/components/SponsorDialog";
import { useSupporter } from "~/lib/supporter/store";
import { useShop } from "~/components/Shop";
import { useAuth } from "~/contexts/AuthContext";
import { useAccountDialog } from "~/components/account/AccountDialog";
import { ProgressManager } from "~/models/ProgressManager";
import { useSeasonalEvent } from "~/hooks/useSeasonalEvent";
import { CoinMultiplierMark } from "~/components/seasonal/CoinMultiplierMark";
import { eventName } from "~/components/seasonal/seasonMeta";
import { SEASONAL_COIN_MULTIPLIER } from "~/lib/seasonalEvents";
import { env } from "~/env";
import { OfflineNotice } from "~/components/pwa/OfflineNotice";
import { SQL_MASTERY_NAME, SQL_MASTERY_URL } from "~/lib/site";

interface NavbarProps {
    showLevelInfo?: boolean;
}

export function Navbar({ showLevelInfo = false }: NavbarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const {
        currentStage,
        currentLevel,
        progressManager,
        debugGiveMoney,
        debugUnlockAllLevels,
        debugLockAllLevels,
        debugCompleteCurrentLevel,
    } = useGameContext();
    const { language, setLanguage, t } = useLanguage();
    const { openSponsor } = useSponsor();
    // A supporter's heart is filled, and its label says thanks instead of asking.
    const isSupporter = useSupporter() !== null;
    const sponsorLabel = isSupporter ? t("support.badge.label") : t("sponsor.action");
    const { openShop } = useShop();
    const auth = useAuth();
    const { openAccount } = useAccountDialog();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [repoStars, setRepoStars] = useState<number | null>(null);
    const [debugModalOpen, setDebugModalOpen] = useState(false);
    const [languageDialogOpen, setLanguageDialogOpen] = useState(false);
    const [purse, setPurse] = useState({ score: 0, coins: 0 });
    const { live: season } = useSeasonalEvent();
    const seasonMarker = season ? t("season.marker").replace("{event}", eventName(t, season.event.id)) : null;
    // Where "Start learning" goes: the level the player is on. A real link, read from the save
    // after mount like the purse, so it opens in a new tab too and the classroom's unsaved-changes
    // guard sees it like every other link in the bar.
    const [learnHref, setLearnHref] = useState("/intro?stage=Intro&level=1");

    // Determine which page we're on
    const normalizedPathname = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
    const isHomePage = normalizedPathname === "/";
    const isPlaygroundPage = normalizedPathname === "/playground";
    const isInstallationPage = normalizedPathname === "/installation";
    const isFaqPage = normalizedPathname === "/faq";
    const isRescuePage = normalizedPathname === "/rescue" || normalizedPathname.startsWith("/rescue/");
    const isArcadePage = normalizedPathname === "/arcade";
    const isLeaderboardPage = normalizedPathname === "/leaderboard";
    // The hub and everything under it: a class page or an invite is still "in the classroom".
    const isClassroomPage = normalizedPathname === "/classroom" || normalizedPathname.startsWith("/classroom/");
    const isSimulationPage = normalizedPathname === "/simulation" || normalizedPathname.startsWith("/simulation/");
    const isExamPage = normalizedPathname.startsWith("/exam/");

    const handleLanguageSelect = (langCode: Language) => {
        setLanguage(langCode);
        setLanguageDialogOpen(false);
    };

    // Toggle mobile menu
    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    // The arcade readout: points earned and coins left to spend. ProgressManager announces
    // every write, so clearing a level or buying in the shop updates the bar immediately.
    useEffect(() => {
        const read = () => {
            const progress = progressManager.getProgress();
            setPurse({ score: progress.score, coins: progressManager.getCoins() });
            setLearnHref(
                `/${progress.currentStage.toLowerCase()}?stage=${progress.currentStage}&level=${progress.currentLevel}`,
            );
        };
        read();
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        window.addEventListener("storage", read);
        return () => {
            window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
            window.removeEventListener("storage", read);
        };
    }, [progressManager, pathname]);

    // A route change always closes the drawer; otherwise it stays open over the new page.
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [pathname]);

    // Escape closes the drawer, like every other dismissible surface in the app.
    useEffect(() => {
        if (!mobileMenuOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileMenuOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [mobileMenuOpen]);

    // Debug functions
    const handleDebugNavigateToLevel = (stage: string, level: number) => {
        // Convert stage names to lowercase for URL routing
        const stageMap: { [key: string]: string } = {
            Intro: "intro",
            Files: "files",
            Branches: "branches",
            Workflow: "workflow",
            TeamWork: "teamwork",
            Merge: "merge",
            Reset: "reset",
            Stash: "stash",
            Advanced: "advanced",
            Archaeology: "archaeology",
            Mastery: "mastery",
        };

        const urlStage = stageMap[stage] || stage.toLowerCase();
        router.push(`/${urlStage}?stage=${stage}&level=${level}`);
    };

    const handleDebugGiveMoney = (amount: number) => {
        debugGiveMoney(amount);
    };

    const handleDebugUnlockAllLevels = () => {
        debugUnlockAllLevels();
    };

    const handleDebugLockAllLevels = () => {
        debugLockAllLevels();
    };

    const handleDebugResetProgress = () => {
        progressManager.resetProgress();
        console.log("Debug: Reset all progress");
    };

    const handleDebugCompleteCurrentLevel = () => {
        debugCompleteCurrentLevel();
    };

    // Fetch GitHub star count for repository chip
    useEffect(() => {
        const controller = new AbortController();

        const fetchStars = async () => {
            // Offline (the installed app on a train) the request can only fail, and Chrome logs every
            // failed request as a console error. The chip simply shows no count then.
            if (!navigator.onLine) return;
            try {
                const response = await fetch("https://api.github.com/repos/MikaStiebitz/Dev-Mastery", {
                    signal: controller.signal,
                    headers: {
                        Accept: "application/vnd.github+json",
                    },
                });

                if (!response.ok) {
                    return;
                }

                const data: { stargazers_count?: number } = await response.json();

                if (typeof data.stargazers_count === "number") {
                    setRepoStars(data.stargazers_count);
                }
            } catch {
                // Keep chip usable even if API call fails/rate-limits.
            }
        };

        void fetchStars();

        return () => {
            controller.abort();
        };
    }, []);

    const formattedRepoStars =
        repoStars === null
            ? "--"
            : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(repoStars);

    const pageLabel = isPlaygroundPage
        ? t("nav.playground")
        : isInstallationPage
          ? t("nav.installation")
          : isFaqPage
            ? t("nav.faq")
            : isRescuePage
              ? t("nav.rescue")
              : isArcadePage
                ? t("nav.arcade")
                : isLeaderboardPage
                  ? t("nav.leaderboard")
                  : isClassroomPage
                    ? t("classroom.nav")
                    : isSimulationPage
                      ? t("nav.simulation")
                      : isExamPage
                        ? t("exam.title")
                        : null;

    // One definition per destination, so the desktop bar and the mobile drawer can never
    // drift apart.
    //
    // The split is by kind, not by importance alone: the first three are places you play and carry
    // labels as soon as they fit, while the rest are reference pages that stay icon-only and sit
    // with the other utilities. Five equally-weighted icons in a row read as a wall of glyphs with
    // nothing to tell them apart — which is what this bar used to be between 1024px and 1536px.
    const primaryLinks = [
        { href: "/", label: t("nav.home"), icon: Home, current: isHomePage },
        { href: "/playground", label: t("nav.playground"), icon: BookCopy, current: isPlaygroundPage },
        { href: "/arcade", label: t("nav.arcade"), icon: Gamepad2, current: isArcadePage },
        { href: "/simulation", label: t("nav.simulation"), icon: MessagesSquare, current: isSimulationPage },
    ];

    const referenceLinks = [
        { href: "/installation", label: t("nav.installation"), icon: Download, current: isInstallationPage },
        { href: "/faq", label: t("nav.faq"), icon: HelpCircle, current: isFaqPage },
        { href: "/rescue", label: t("nav.rescue"), icon: LifeBuoy, current: isRescuePage },
        // The board needs accounts, so it only exists in builds that have them. Icon-only like the
        // other reference pages: a fourth labelled destination does not fit the bar at xl.
        ...(auth.enabled
            ? [{ href: "/leaderboard", label: t("nav.leaderboard"), icon: ListOrdered, current: isLeaderboardPage }]
            : []),
        // Classes live on accounts too, so the same rule applies, and the same place in the bar:
        // icon-only beside the board, with its label in the drawer and on hover.
        ...(auth.enabled
            ? [{ href: "/classroom", label: t("classroom.nav"), icon: School, current: isClassroomPage }]
            : []),
    ];

    const navLinks = [...primaryLinks, ...referenceLinks];

    const starChip = (className = "") => (
        <a
            href="https://github.com/MikaStiebitz/Dev-Mastery"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                "group border-gm-line bg-gm-night text-gm-ink hover:border-gm-grape-hi inline-flex h-10 shrink-0 items-center gap-2 rounded-full border-2 px-3 transition-colors duration-150",
                className,
            )}
            aria-label={t("nav.starOnGithub")}>
            <Github
                className="text-gm-ink-soft group-hover:text-gm-ink h-4 w-4 transition-colors duration-150"
                aria-hidden="true"
            />
            <span className="flex items-center gap-1 text-xs font-bold tabular-nums">
                {formattedRepoStars}
                <Star className="fill-gm-gold text-gm-gold h-3.5 w-3.5" aria-hidden="true" />
            </span>
        </a>
    );

    /**
     * The way over to SQL Mastery, the sister game, which links back here from its own bar.
     *
     * On a desktop it is a round icon chip at the end of the utility icons, next to the GitHub chip:
     * an account build has no room for a label (measured signed in, in Spanish and Turkish: before
     * the chip 59px were spare at xl and 21px at 2xl; "SQL Mastery" with its icon needs about 120).
     * The border and the lime glyph set it apart from the borderless page icons, the title names it
     * on hover, and the drawer and the footer carry the full name. Same tab, like SQL Mastery's link
     * to Git Mastery, so both directions behave alike.
     */
    const sqlChip = (className = "") => (
        <a
            href={SQL_MASTERY_URL}
            title={`${SQL_MASTERY_NAME} · ${t("nav.sqlMasteryHint")}`}
            className={cn(
                "border-gm-line bg-gm-night hover:border-gm-grape-hi hover:bg-gm-deep focus-visible:outline-gm-cyan inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2",
                className,
            )}>
            <Database className="text-gm-lime h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{SQL_MASTERY_NAME}</span>
        </a>
    );

    /**
     * The cabinet readout, and the way into the shop.
     *
     * Coins are the spendable currency and carry the gold; points are the running total and stay
     * quiet. It used to be an inert div, which made the balance a dead end — the one number telling
     * you what you can spend was the one thing you could not click. Opening the shop from here is
     * the obvious next move, so the chip is a button everywhere the bar appears.
     */
    /**
     * The way in to an optional account.
     *
     * Absent entirely when this build has no account API configured, rather than present and
     * broken. Signed in, it shows the name; signed out, it is an icon that says "save your
     * progress" on hover — never a wall, and never in the way of playing.
     */
    const accountButton = (className = "") => {
        if (!auth.enabled) return null;

        return (
            <ClientOnly fallback={<div className={cn("h-10 w-10 shrink-0", className)} aria-hidden="true" />}>
                <button
                    type="button"
                    onClick={openAccount}
                    title={auth.signedIn ? (auth.username ?? t("account.account")) : t("account.title")}
                    aria-label={auth.signedIn ? `${t("account.account")}: ${auth.username}` : t("account.signIn")}
                    className={cn(
                        "border-gm-line bg-gm-night hover:border-gm-grape-hi hover:bg-gm-deep focus-visible:outline-gm-cyan flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 px-3 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2",
                        className,
                    )}>
                    <UserRound
                        className={cn("h-4 w-4 shrink-0", auth.signedIn ? "text-gm-lime" : "text-gm-ink-dim")}
                        aria-hidden="true"
                    />
                    {/* The name steps aside from xl to 2xl, where the destinations take their labels
                        and the bar has no width left for it (measured: up to 56px too wide in Turkish
                        at 1280px). The lime icon still says you're signed in. */}
                    {auth.signedIn && (
                        <span className="text-gm-ink-soft hidden max-w-[10ch] truncate text-xs font-semibold lg:block xl:hidden 2xl:block">
                            {auth.username}
                        </span>
                    )}
                </button>
            </ClientOnly>
        );
    };

    const purseChip = (className = "") => (
        <ClientOnly
            fallback={<div className={cn("h-10 w-[92px] shrink-0 sm:w-[140px]", className)} aria-hidden="true" />}>
            <button
                type="button"
                onClick={openShop}
                title={t("shop.title")}
                aria-label={`${t("shop.title")} — ${purse.coins} ${t("shop.coins")}${seasonMarker ? ` — ${seasonMarker}` : ""}`}
                className={cn(
                    "border-gm-gold-edge bg-gm-night hover:border-gm-gold hover:bg-gm-deep focus-visible:outline-gm-gold relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 px-3 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2",
                    className,
                )}>
                <span className="text-gm-gold flex items-center gap-1.5 text-xs font-bold tabular-nums">
                    <Coins className="h-4 w-4" aria-hidden="true" />
                    {purse.coins}
                    <span className="sr-only">{t("shop.coins")}</span>
                </span>
                {/* While a seasonal event runs, the purse says so: every coin pays double. A sticker
                    on the corner, out of the flow, because the season is only known after hydration
                    and an inline mark would shove the whole right side of the bar sideways. */}
                {seasonMarker && (
                    <CoinMultiplierMark
                        multiplier={SEASONAL_COIN_MULTIPLIER}
                        label={seasonMarker}
                        variant="corner"
                        className="pointer-events-none absolute -end-2 -top-2"
                    />
                )}
                {/* Coins are the actionable number, so they stay on a phone; the running
                    total joins them once there is room. An account build's desktop bar has none
                    to spare below 2xl: it also carries the board, the classroom and the account. */}
                <span
                    className={cn(
                        "bg-gm-line hidden h-4 w-px shrink-0 sm:block",
                        auth.enabled && "lg:hidden 2xl:block",
                    )}
                    aria-hidden="true"></span>
                <span
                    className={cn(
                        "text-gm-ink-soft hidden items-center gap-1 text-xs font-semibold sm:flex",
                        auth.enabled && "lg:hidden 2xl:flex",
                    )}>
                    <Trophy className="text-gm-ink-dim h-3.5 w-3.5" aria-hidden="true" />
                    <span className="tabular-nums">{purse.score}</span>
                    <span className="text-gm-ink-dim" aria-hidden="true">
                        XP
                    </span>
                    <span className="sr-only">{t("home.points")}</span>
                </span>
                {/* The cart is what says "this opens something" — it stays at every width, because
                    a phone needs the affordance more than a desktop does, not less. */}
                <ShoppingCart className="text-gm-gold-edge h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
        </ClientOnly>
    );

    return (
        <header className="border-gm-line bg-gm-void sticky top-0 z-(--z-sticky) border-b-2">
            <nav className="container mx-auto flex min-h-16 items-center gap-3 px-4" aria-label={t("nav.home")}>
                {/* Logo and brand */}
                <Link
                    href="/"
                    className="group focus-visible:outline-gm-cyan flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4">
                    <span className="border-gm-grape-edge bg-gm-grape text-gm-ink group-hover:border-gm-lime-edge group-hover:bg-gm-lime group-hover:text-gm-void flex h-9 w-9 items-center justify-center rounded-[0.7rem] border-2 transition-colors duration-150">
                        <GitBranch className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-gm-ink hidden text-lg sm:inline">GitMastery</span>
                </Link>

                {/* Which page you're on. The level you're playing is deliberately NOT repeated here:
                    the level page's own header already states "Level 4 · Remote Repositories" directly
                    above the content, and a second truncated copy of it ("L4 Remote Repositori…") only
                    cost the bar its scarcest resource — width — to say something already on screen.
                    For the same reason the label shows whole or not at all: it takes the room the
                    links leave, and a word cut to "Leaderb…" or a sliver says nothing. The empty
                    first item is the trick: a label wider than the room wraps onto a second line,
                    which the one-line box clips, so no width has to be measured in any language. */}
                {!showLevelInfo && pageLabel && (
                    <span className="hidden h-5 min-w-0 flex-1 flex-wrap overflow-hidden md:flex">
                        <span className="h-5" aria-hidden="true"></span>
                        <span className="text-gm-ink-soft text-sm leading-5 font-semibold whitespace-nowrap">
                            {pageLabel}
                        </span>
                    </span>
                )}

                {/* Account builds carry three more controls (board, classroom, account); they only fit
                    up to 2xl with the tighter lg spacing and padding, measured at 1280 to 1440px with
                    a signed-in user in Spanish and Turkish, the longest languages. At 2xl the gaps are
                    10px, not 12: the SQL Mastery chip costs the row 10px, and with two badges (500 XP
                    and ten levels, a common state) that tipped a signed-in bar at 1536px into sideways
                    scrolling even in English and German. */}
                <div className={cn("ms-auto flex items-center gap-2", auth.enabled ? "2xl:gap-2.5" : "xl:gap-3")}>
                    {/* Empty until the first badge is earned, and an empty box would still take a gap
                        of the row: 10px that the SQL Mastery chip needs at 2xl in Spanish and Turkish. */}
                    <div className="hidden 2xl:block 2xl:empty:hidden">
                        <BadgeDisplay />
                    </div>

                    {/* Where you can go. Labelled as soon as they fit (measured: the full set needs
                        more room than 1280px leaves, three fit from xl), and the page you're on stays
                        in the bar as a pressed key instead of disappearing. Home is the logo here, so
                        the bar keeps its three places to play; the mobile menu still lists Home. */}
                    <ul className="hidden items-center gap-1 lg:flex">
                        {primaryLinks
                            .filter(link => link.href !== "/")
                            .map(({ href, label, icon: Icon, current }) => (
                                <li key={href}>
                                    <Button
                                        variant={current ? "secondary" : "ghost"}
                                        className={cn("px-3", auth.enabled ? "2xl:px-4" : "xl:px-4")}
                                        asChild>
                                        <Link href={href} aria-current={current ? "page" : undefined} title={label}>
                                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span className="hidden xl:inline">{label}</span>
                                            <span className="sr-only xl:hidden">{label}</span>
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                    </ul>

                    {/* Reference pages and settings. Deliberately quieter than the destinations
                        above — same icons, smaller and without labels — so the row reads as two
                        groups rather than one undifferentiated strip of glyphs. The buttons are 32px
                        wide, not 36: the 28px that saves in an account build is what lets the SQL
                        Mastery chip fit at xl with a four- or five-digit coin balance in es/tr. */}
                    <div className="hidden items-center gap-0.5 lg:flex">
                        <span className="bg-gm-line me-1.5 h-6 w-px shrink-0" aria-hidden="true" />

                        {referenceLinks.map(({ href, label, icon: Icon, current }) => (
                            <Button
                                key={href}
                                variant={current ? "secondary" : "ghost"}
                                size="icon"
                                className="h-9 w-8"
                                asChild>
                                <Link href={href} aria-current={current ? "page" : undefined} title={label}>
                                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span className="sr-only">{label}</span>
                                </Link>
                            </Button>
                        ))}

                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-8"
                            onClick={() => setLanguageDialogOpen(true)}
                            title={t("nav.language")}
                            aria-label={t("nav.language")}>
                            <Languages className="h-4 w-4" aria-hidden="true" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-8"
                            onClick={openSponsor}
                            title={sponsorLabel}
                            aria-label={sponsorLabel}>
                            <Heart
                                className={`text-gm-gold h-4 w-4 ${isSupporter ? "fill-current" : ""}`}
                                aria-hidden="true"
                            />
                        </Button>

                        {sqlChip()}

                        {starChip("hidden 2xl:inline-flex")}
                    </div>

                    {/* What you have, and what to do next. */}
                    <span className="bg-gm-line hidden h-6 w-px shrink-0 lg:block" aria-hidden="true" />

                    {purseChip()}

                    {accountButton()}

                    {/* Phones: keep the language switch in the header, not only inside the menu */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="inline-flex lg:hidden"
                        onClick={() => setLanguageDialogOpen(true)}
                        title={t("nav.language")}
                        aria-label={t("nav.language")}>
                        <Languages className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="inline-flex sm:hidden"
                        onClick={openSponsor}
                        title={sponsorLabel}
                        aria-label={sponsorLabel}>
                        <Heart
                            className={`text-gm-gold h-4 w-4 ${isSupporter ? "fill-current" : ""}`}
                            aria-hidden="true"
                        />
                    </Button>

                    <Button asChild className="hidden px-3 lg:inline-flex xl:px-4">
                        <Link href={learnHref}>
                            <Code className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="hidden xl:inline">{t("nav.startLearning")}</span>
                            <span className="sr-only xl:hidden">{t("nav.startLearning")}</span>
                        </Link>
                    </Button>

                    {/* Mobile menu button */}
                    <Button
                        variant="outline"
                        size="icon"
                        className="lg:hidden"
                        onClick={toggleMobileMenu}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-nav"
                        aria-label={t("nav.language") && mobileMenuOpen ? "Close menu" : "Menu"}>
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        )}
                    </Button>
                </div>
            </nav>

            <OfflineNotice stripHidden={mobileMenuOpen} />

            {/* Mobile navigation menu */}
            {mobileMenuOpen && (
                <div
                    id="mobile-nav"
                    className={`gm-scroll border-gm-line bg-gm-void max-h-[calc(100svh-4rem)] overflow-y-auto border-t-2 lg:hidden`}>
                    <div className="container mx-auto flex flex-col gap-2 px-4 py-4">
                        <div className="mb-1 flex flex-wrap items-center justify-center gap-2">
                            <BadgeDisplay className="justify-center" />
                            {starChip("sm:hidden")}
                        </div>

                        <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => {
                                setLanguageDialogOpen(true);
                                setMobileMenuOpen(false);
                            }}>
                            <Languages className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                            {t("nav.language")}:{" "}
                            {LANGUAGES.find(l => l.code === language)?.nativeName ?? language.toUpperCase()}
                        </Button>

                        {navLinks.map(({ href, label, icon: Icon, current: isCurrent }) => (
                            <Button
                                key={href}
                                variant={isCurrent ? "secondary" : "ghost"}
                                className="w-full justify-start"
                                asChild>
                                <Link
                                    href={href}
                                    aria-current={isCurrent ? "page" : undefined}
                                    onClick={() => setMobileMenuOpen(false)}>
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                    {label}
                                </Link>
                            </Button>
                        ))}

                        <Button variant="ghost" className="w-full justify-start" asChild>
                            <Link href="/level" onClick={() => setMobileMenuOpen(false)}>
                                <Terminal className="h-4 w-4" aria-hidden="true" />
                                {t("nav.terminal")}
                            </Link>
                        </Button>

                        {/* The sister game, set apart from this app's own pages by its border and the
                            line that says what it is. */}
                        <Button variant="outline" className="h-auto min-h-11 w-full justify-start py-2" asChild>
                            <a href={SQL_MASTERY_URL} onClick={() => setMobileMenuOpen(false)}>
                                <Database className="text-gm-lime h-4 w-4" aria-hidden="true" />
                                <span className="flex min-w-0 flex-col items-start leading-tight">
                                    <span>{SQL_MASTERY_NAME}</span>
                                    {/* Its own direction, so "SQL" ends a Persian line instead of opening it. */}
                                    <span
                                        dir={textDirection(language)}
                                        className="text-gm-ink-dim text-xs font-medium whitespace-normal">
                                        {t("nav.sqlMasteryHint")}
                                    </span>
                                </span>
                            </a>
                        </Button>

                        <Button
                            variant="ghost"
                            className="w-full justify-start"
                            onClick={() => {
                                openSponsor();
                                setMobileMenuOpen(false);
                            }}>
                            <Heart
                                className={`text-gm-gold h-4 w-4 ${isSupporter ? "fill-current" : ""}`}
                                aria-hidden="true"
                            />
                            {sponsorLabel}
                        </Button>

                        <Button asChild className="mt-2 w-full">
                            <Link href={learnHref} onClick={() => setMobileMenuOpen(false)}>
                                <Code className="h-4 w-4" aria-hidden="true" />
                                {t("nav.startLearning")}
                            </Link>
                        </Button>
                    </div>
                </div>
            )}

            {/* Debug Modal - only show in debug mode */}
            {env.NEXT_PUBLIC_DEBUG_MODE && (
                <>
                    {/* Debug Button - fixed position */}
                    <Button
                        onClick={() => setDebugModalOpen(true)}
                        variant="secondary"
                        size="icon"
                        className="fixed end-4 bottom-4 z-(--z-dropdown)"
                        aria-label="Debug menu">
                        <Settings className="h-4 w-4" aria-hidden="true" />
                    </Button>

                    {/* Debug Modal */}
                    <DebugModal
                        isOpen={debugModalOpen}
                        onClose={() => setDebugModalOpen(false)}
                        onNavigateToLevel={handleDebugNavigateToLevel}
                        onGiveMoney={handleDebugGiveMoney}
                        onUnlockAllLevels={handleDebugUnlockAllLevels}
                        onLockAllLevels={handleDebugLockAllLevels}
                        onResetProgress={handleDebugResetProgress}
                        onCompleteCurrentLevel={handleDebugCompleteCurrentLevel}
                        currentStage={currentStage}
                        currentLevel={currentLevel}
                        availableStages={[
                            "Intro",
                            "Files",
                            "Branches",
                            "Workflow",
                            "TeamWork",
                            "Merge",
                            "Reset",
                            "Stash",
                            "Advanced",
                            "Archaeology",
                            "Mastery",
                        ]}
                        availableLevels={{
                            Intro: [1, 2, 3, 4, 5],
                            Files: [1, 2, 3, 4, 5],
                            Branches: [1, 2, 3, 4, 5],
                            Workflow: [1, 2, 3, 4, 5],
                            TeamWork: [1, 2, 3, 4, 5],
                            Merge: [1, 2, 3, 4, 5],
                            Reset: [1, 2, 3, 4, 5],
                            Stash: [1, 2, 3, 4, 5],
                            Advanced: [1, 2, 3, 4, 5],
                            Archaeology: [1, 2, 3, 4, 5],
                            Mastery: [1, 2, 3, 4, 5],
                        }}
                    />
                </>
            )}

            {/* Language Selection Dialog */}
            <Dialog open={languageDialogOpen} onOpenChange={setLanguageDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("nav.language")}</DialogTitle>
                        <DialogDescription>{t("nav.selectLanguage")}</DialogDescription>
                    </DialogHeader>
                    <div className="mt-5 flex flex-col gap-2">
                        {LANGUAGES.map(lang => {
                            const isActive = language === lang.code;
                            return (
                                <Button
                                    key={lang.code}
                                    variant={isActive ? "default" : "outline"}
                                    onClick={() => handleLanguageSelect(lang.code)}
                                    aria-current={isActive}
                                    className="h-auto w-full justify-between py-3">
                                    <span className="flex flex-col items-start gap-0.5">
                                        <span className="font-bold">{lang.nativeName}</span>
                                        <span className="text-xs font-medium opacity-80">{lang.name}</span>
                                    </span>
                                    {isActive && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                                </Button>
                            );
                        })}
                    </div>
                </DialogContent>
            </Dialog>
        </header>
    );
}
