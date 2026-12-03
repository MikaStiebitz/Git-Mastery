import type { Metadata } from "next";

/**
 * One class, private to its teacher and its students. The page is the same static shell for every
 * class (the id is a query parameter), so there is nothing here worth indexing.
 */
export const metadata: Metadata = {
    title: "Class - Git Mastery Classroom",
    description: "A Git Mastery class: its levels, and how far you got.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function ClassLayout({ children }: { children: React.ReactNode }) {
    return children;
}
