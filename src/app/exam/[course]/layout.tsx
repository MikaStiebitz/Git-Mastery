import type { Metadata } from "next";
import { EXAM_COURSES } from "~/lib/exam/rules";
import { getPageUrl } from "~/lib/site";

interface Props {
    params: Promise<{ course: string }>;
}

const COURSE_NAMES: Record<string, string> = {
    beginner: "Beginner",
    advanced: "Advanced",
    pro: "Pro",
};

export function generateStaticParams() {
    return EXAM_COURSES.map(course => ({ course }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { course } = await params;
    const name = COURSE_NAMES[course] ?? "Git";
    const title = `${name} Final Exam - Git Mastery`;
    const description = `The ${name.toLowerCase()} course's final exam: real Git situations on a clock, without hints. Pass it to unlock the course certificate.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            url: getPageUrl(`/exam/${course}`),
            siteName: "Git Mastery",
            images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: `Git Mastery - ${name} final exam` }],
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: ["/og-cover.jpg"],
        },
        alternates: {
            canonical: `/exam/${course}`,
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}

export default function ExamLayout({ children }: { children: React.ReactNode }) {
    return children;
}
