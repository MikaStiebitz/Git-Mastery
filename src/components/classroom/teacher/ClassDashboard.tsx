"use client";

import type { TeacherClassDetail } from "~/lib/classroomApi";

/** STUB — the teacher agent replaces this file. Props are part of the contract; keep them. */
export function ClassDashboard(props: {
    detail: TeacherClassDetail;
    onDetailChange: (detail: TeacherClassDetail) => void;
    initialTab?: "progress" | "levels" | "settings";
}) {
    void props;
    return null;
}
