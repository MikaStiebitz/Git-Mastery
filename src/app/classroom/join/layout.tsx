import type { Metadata } from "next";

/** Invite links carry a class code; a search engine has no business keeping any of them. */
export const metadata: Metadata = {
    title: "Join a Class - Git Mastery Classroom",
    description: "Join a Git Mastery class with the code from your teacher.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
    return children;
}
