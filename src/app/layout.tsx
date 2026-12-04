import "~/styles/globals.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Bungee } from "next/font/google";
import { type Metadata, type Viewport } from "next";
import Script from "next/script";
import { GameProvider } from "~/contexts/GameContext";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { TerminalThemeWrapper } from "~/components/TerminalThemeWrapper";
import { SponsorProvider } from "~/components/SponsorDialog";
import { SupportNudge } from "~/components/support/SupportNudge";
import { ShopProvider } from "~/components/Shop";
import { AuthProvider } from "~/contexts/AuthContext";
import { AccountProvider } from "~/components/account/AccountDialog";
import { ReflogDialog } from "~/components/ReflogDialog";
import { PwaRoot } from "~/components/pwa/PwaRoot";
import { APP_BACKGROUND } from "~/lib/pwa/webManifest";
import { OFFLINE_FLAG_SCRIPT } from "~/lib/pwa/offlineFlag";
import { env } from "~/env";
import { getPageUrl, getSiteUrl } from "~/lib/site";

// Arcade-marquee display face for the landing page headlines.
const bungee = Bungee({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-bungee" });

const cloudflareAnalyticsToken = env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN;

export const metadata: Metadata = {
    title: "GitMastery - Master Git Through Play | Interactive Git Learning Platform",
    description:
        "Learn Git commands and concepts through fun, interactive challenges. Practice Git in a safe environment with visual feedback and structured learning paths.",
    keywords: "git, learn git, git tutorial, git commands, git practice, git visualization, interactive git learning",
    metadataBase: new URL(getSiteUrl()),
    alternates: {
        canonical: "/",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    verification: {
        google: "uBk1r7zKOTAgc6Srm3LfgzG4EaKwr83nhTGqw77BubI",
    },
    openGraph: {
        title: "GitMastery - Master Git Through Play",
        description: "Learn Git commands and concepts through fun, interactive challenges",
        url: getPageUrl(),
        siteName: "GitMastery",
        images: [
            {
                url: "/og-cover.jpg",
                width: 1200,
                height: 630,
                alt: "GitMastery - Learn Git Through Play",
            },
        ],
        type: "website",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "GitMastery - Master Git Through Play",
        description: "Learn Git commands and concepts through fun, interactive challenges",
        images: ["/og-cover.jpg"],
    },
    // Google renders favicons on a white search-results background, so every icon
    // below is an opaque tile rather than a bare transparent glyph. Only one SVG is
    // declared: two competing `image/svg+xml` links made the picked icon ambiguous.
    icons: [
        { rel: "icon", url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { rel: "icon", url: "/logo.svg", type: "image/svg+xml", sizes: "any" },
        { rel: "icon", url: "/icon-192.png", type: "image/png", sizes: "192x192" },
        { rel: "icon", url: "/icon-512.png", type: "image/png", sizes: "512x512" },
        // iOS ignores SVG here, so this has to stay a raster asset.
        { rel: "apple-touch-icon", url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
    // The label under the Home Screen icon on iPhone and iPad; without it iOS truncates the page title.
    appleWebApp: {
        title: "GitMastery",
        statusBarStyle: "black",
    },
};

// The browser chrome (Android's address bar, the installed app's title bar) in gm-void, like the page.
export const viewport: Viewport = {
    themeColor: APP_BACKGROUND,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        // suppressHydrationWarning: the inline script below may add data-offline to <html> before React
        // hydrates it. It only silences this element's own attributes, nothing further down.
        <html
            lang="en"
            className={`${GeistSans.variable} ${GeistMono.variable} ${bungee.variable}`}
            suppressHydrationWarning>
            <body className="dark overflow-x-hidden">
                {/* First in <body>, so <html data-offline> is set before anything is painted and the
                    offline strip is laid out from the start (src/lib/pwa/offlineFlag.ts). */}
                <script dangerouslySetInnerHTML={{ __html: OFFLINE_FLAG_SCRIPT }} />
                {cloudflareAnalyticsToken ? (
                    <Script
                        defer
                        src="https://static.cloudflareinsights.com/beacon.min.js"
                        data-cf-beacon={JSON.stringify({ token: cloudflareAnalyticsToken })}
                    />
                ) : null}
                <LanguageProvider>
                    <GameProvider>
                        <TerminalThemeWrapper>
                            {/* One sponsor dialog and one shop for the whole app: the navbar, the
                                footer and the landing page all open these instances. AuthProvider
                                sits inside GameProvider because it syncs that ProgressManager, and
                                outside AccountProvider because the dialog reads its state. */}
                            <SponsorProvider>
                                <ShopProvider>
                                    <AuthProvider>
                                        <AccountProvider>{children}</AccountProvider>
                                    </AuthProvider>
                                </ShopProvider>
                                <SupportNudge />
                            </SponsorProvider>
                            <ReflogDialog />
                            <PwaRoot />
                        </TerminalThemeWrapper>
                    </GameProvider>
                </LanguageProvider>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "WebApplication",
                            name: "GitMastery - Learn Git Through Play",
                            description: "An interactive Git learning platform with hands-on practice",
                            url: getPageUrl(),
                            image: getPageUrl("/icon-512.png"),
                            applicationCategory: "EducationalApplication",
                            operatingSystem: "Web",
                            inLanguage: "en",
                            publisher: {
                                "@type": "Organization",
                                name: "GitMastery",
                                url: getPageUrl(),
                                // Required for Google to associate a logo with the site.
                                logo: {
                                    "@type": "ImageObject",
                                    url: getPageUrl("/icon-512.png"),
                                    width: 512,
                                    height: 512,
                                },
                            },
                            offers: {
                                "@type": "Offer",
                                price: "0",
                                priceCurrency: "USD",
                            },
                            aggregateRating: {
                                "@type": "AggregateRating",
                                ratingValue: "4.8",
                                reviewCount: "150",
                            },
                        }),
                    }}
                />
            </body>
        </html>
    );
}
