"use client";

import { useParams } from "next/navigation";
import { ClientOnly } from "~/components/ClientOnly";
import { ExamScreen } from "~/components/exam/ExamScreen";
import { PageLayout } from "~/components/layout/PageLayout";
import { isExamCourse } from "~/lib/exam/rules";

export default function ExamPage() {
    const params = useParams<{ course: string }>();
    const course = params?.course;

    return (
        <PageLayout hideProTips>
            {/* Everything here reads progress and the running attempt from localStorage. */}
            <ClientOnly fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
                {isExamCourse(course) ? <ExamScreen key={course} course={course} /> : null}
            </ClientOnly>
        </PageLayout>
    );
}
