import type { Metadata } from "next";
import { rescueUrl } from "~/lib/rescue/links";

const title = "Help, I broke Git: fixes for common Git mistakes | GitMastery";
const description =
    "Committed to the wrong branch, stuck in detached HEAD, push rejected? Search real Git mishaps, paste the error message, and get the exact commands that fix it, checked against real Git.";

export const metadata: Metadata = {
    title,
    description,
    openGraph: {
        title: "Help, I broke Git",
        description,
        url: rescueUrl(),
        siteName: "GitMastery",
        images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: "GitMastery: Help, I broke Git" }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Help, I broke Git",
        description,
        images: ["/og-cover.jpg"],
    },
    alternates: { canonical: "/rescue" },
    robots: { index: true, follow: true },
};

export default function RescueLayout({ children }: { children: React.ReactNode }) {
    return children;
}
