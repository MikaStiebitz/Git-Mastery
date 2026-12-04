import "~/styles/globals.css";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import { Bungee } from "next/font/google";
import Script from "next/script";

import { AccountRoot } from "~/components/account/AccountRoot";
import { ShopEffects } from "~/components/shop/ShopEffects";
import { DocumentLanguage, LanguageProvider } from "~/contexts/LanguageContext";
import { CLOUDFLARE_ANALYTICS_TOKEN } from "~/env";
import { SHOP_BOOT_SCRIPT } from "~/lib/shop";
import { SITE_URL } from "~/lib/site";
import { en } from "~/translations/en";

// The arcade marquee face, shared with Git Mastery.
const bungee = Bungee({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-bungee" });

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: en["meta.title"],
    description: en["meta.description"],
    keywords: "sql, learn sql, sql tutorial, sqlite, sql practice, sql exercises, interactive sql",
    icons: [{ rel: "icon", url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg`, type: "image/svg+xml" }],
    openGraph: {
        title: en["meta.title"],
        description: en["meta.description"],
        siteName: "SQL Mastery",
        type: "website",
    },
};

// The browser chrome in gm-void, like the page.
export const viewport: Viewport = {
    themeColor: "#030d1b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        // suppressHydrationWarning: the boot script below may put the shop's attributes on <html> before React hydrates.
        <html
            lang="en"
            className={`${GeistSans.variable} ${GeistMono.variable} ${bungee.variable}`}
            suppressHydrationWarning>
            <body className="dark bg-gm-void overflow-x-hidden">
                {/* First in <body>: the learner's theme is on <html> before anything is painted. */}
                <script dangerouslySetInnerHTML={{ __html: SHOP_BOOT_SCRIPT }} />
                {CLOUDFLARE_ANALYTICS_TOKEN ? (
                    // Cloudflare Web Analytics: cookie-free page views, no personal data. Only in a
                    // build that was given the site token (deploy-sql.yml), never in development.
                    <Script
                        defer
                        src="https://static.cloudflareinsights.com/beacon.min.js"
                        data-cf-beacon={JSON.stringify({ token: CLOUDFLARE_ANALYTICS_TOKEN })}
                    />
                ) : null}
                <LanguageProvider>
                    <DocumentLanguage />
                    <ShopEffects />
                    <AccountRoot>{children}</AccountRoot>
                </LanguageProvider>
            </body>
        </html>
    );
}
