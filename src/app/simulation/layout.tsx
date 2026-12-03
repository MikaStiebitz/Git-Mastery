import type { Metadata } from "next";
import { getPageUrl } from "~/lib/site";

const description =
    "A colleague pulls up a chair with a Git problem in their own repository: a rejected push, a merge conflict, lost commits, a leaked secret. Fix it at their terminal.";

export const metadata: Metadata = {
    title: "Real-life Git Simulation - Git Mastery | Fix Your Colleague's Git Problems",
    description,
    openGraph: {
        title: "Real-life Git Simulation - Git Mastery",
        description,
        url: getPageUrl("/simulation"),
        siteName: "Git Mastery",
        images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: "Git Mastery real-life simulation" }],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Real-life Git Simulation - Git Mastery",
        description,
        images: ["/og-cover.jpg"],
    },
    alternates: { canonical: "/simulation" },
    robots: { index: true, follow: true },
};

export default function SimulationLayout({ children }: { children: React.ReactNode }) {
    return children;
}
