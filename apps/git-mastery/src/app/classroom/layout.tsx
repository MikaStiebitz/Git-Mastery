import type { Metadata } from "next";
import { getPageUrl } from "~/lib/site";

export const metadata: Metadata = {
    title: "Classroom - Git Mastery | Teach Git With Real Levels",
    description:
        "Teach Git with Git Mastery: build a class from any levels, share a join code, and follow how far every student got.",
    openGraph: {
        title: "Classroom - Git Mastery",
        description: "Build a class from any levels, share a code, and follow your students' progress",
        url: getPageUrl("/classroom"),
        siteName: "Git Mastery",
        images: [
            {
                url: "/og-cover.jpg",
                width: 1200,
                height: 630,
                alt: "Git Mastery Classroom",
            },
        ],
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Classroom - Git Mastery",
        description: "Build a class from any levels, share a code, and follow your students' progress",
        images: ["/og-cover.jpg"],
    },
    alternates: {
        canonical: "/classroom",
    },
    robots: {
        index: true,
        follow: true,
    },
};

export default function ClassroomLayout({ children }: { children: React.ReactNode }) {
    return children;
}
