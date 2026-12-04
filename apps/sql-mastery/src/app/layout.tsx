import "~/styles/globals.css";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import { Bungee } from "next/font/google";

import { AccountRoot } from "~/components/account/AccountRoot";
import { DocumentLanguage, LanguageProvider } from "~/contexts/LanguageContext";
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
        <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${bungee.variable}`}>
            <body className="dark bg-gm-void overflow-x-hidden">
                <LanguageProvider>
                    <DocumentLanguage />
                    <AccountRoot>{children}</AccountRoot>
                </LanguageProvider>
            </body>
        </html>
    );
}
