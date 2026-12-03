"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { ClientOnly } from "~/components/ClientOnly";
import {
    ClassNotFound,
    ClassSkeleton,
    ClassroomUnavailable,
    LoadFailure,
    SignInPrompt,
} from "~/components/classroom/student/ClassroomStates";
import { StudentClassView } from "~/components/classroom/student/StudentClassView";
import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import { PageLayout } from "~/components/layout/PageLayout";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { accountsEnabled, type ApiFailure } from "~/lib/accountApi";
import { getActiveClass, setActiveClass } from "~/lib/classroom";
import { getClass, type ClassView, type StudentClassSummary, type TeacherClassDetail } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";

type ClassLoad =
    | { state: "loading" }
    | { state: "missing" }
    | { state: "error"; failure: ApiFailure }
    /** `loadedAt`: when the class was read from the Worker, for the progress tab's "Updated …". */
    | { state: "ready"; view: ClassView; loadedAt: number };

const TABS = ["progress", "levels", "settings"] as const;

/** Class ids are positive integers up to 2^31; anything else cannot name a class. */
function parseClassId(raw: string | null): number | null {
    if (!raw || !/^[1-9]\d{0,9}$/.test(raw)) return null;
    const id = Number(raw);
    return id <= 2 ** 31 ? id : null;
}

/** What a student of this class would get, for the teacher's preview. */
function previewSummary(detail: TeacherClassDetail, teacher: string): StudentClassSummary {
    return {
        id: detail.id,
        name: detail.name,
        teacher,
        note: detail.note,
        levels: detail.levels,
        sequential: detail.sequential,
        dueAt: detail.dueAt,
        graphVisible: detail.graphVisible,
        graphInteractive: detail.graphInteractive,
        visualMode: detail.visualMode,
        joinedAt: detail.createdAt,
    };
}

function ClassLoader({
    id,
    preview,
    initialTab,
}: {
    id: number;
    preview: boolean;
    initialTab?: (typeof TABS)[number];
}) {
    const { authed, username } = useAuth();
    const [load, setLoad] = useState<ClassLoad>({ state: "loading" });
    const latest = useRef(0);

    // Asks for the class and applies the answer, unless a newer request went out meanwhile (a retry
    // pressed twice must not let the older, slower answer win). State changes only once the answer
    // is in: the loader is keyed by class, so a first load starts out "loading", and a retry says
    // so itself before asking again.
    const fetchClass = useCallback(() => {
        const request = ++latest.current;
        void authed(token => getClass(token, id)).then(result => {
            if (request !== latest.current) return;
            if (result.ok) {
                setLoad({ state: "ready", view: result, loadedAt: Date.now() });
            } else if (result.code === "class_not_found" || result.code === "not_found") {
                // Never "forbidden": the Worker answers the same for a class that does not exist
                // and one this account may not see, and so does this page.
                setLoad({ state: "missing" });
            } else {
                setLoad({ state: "error", failure: result });
            }
        });
    }, [authed, id]);

    useEffect(() => {
        fetchClass();
    }, [fetchClass]);

    const detail = load.state === "ready" && load.view.view === "teacher" ? load.view.class : null;

    // Coming back to the dashboard ends the student view: a preview class left active would put its
    // strip, and its order for "next", on the teacher's own play for the rest of the session.
    const showsDashboard = detail !== null && !preview;
    useEffect(() => {
        if (showsDashboard && getActiveClass()?.preview) setActiveClass(null);
    }, [showsDashboard]);

    // A class that is gone, or no longer this account's, stops steering the level pages too.
    const missing = load.state === "missing";
    useEffect(() => {
        if (missing && getActiveClass()?.id === id) setActiveClass(null);
    }, [missing, id]);

    const asStudent = useMemo(
        () => (detail && preview ? previewSummary(detail, username ?? "") : null),
        [detail, preview, username],
    );

    if (load.state === "loading") return <ClassSkeleton />;
    if (load.state === "missing") return <ClassNotFound />;
    if (load.state === "error") {
        const retry = () => {
            setLoad({ state: "loading" });
            fetchClass();
        };
        return <LoadFailure failure={load.failure} onRetry={retry} />;
    }

    const { view } = load;
    if (view.view === "student") return <StudentClassView summary={view.class} />;
    if (asStudent) return <StudentClassView summary={asStudent} preview />;

    return (
        <ClassDashboard
            detail={view.class}
            // Kept here rather than in the dashboard, which unmounts while the student view shows:
            // coming back from it must not take the class read before for fresh.
            loadedAt={load.loadedAt}
            onDetailChange={(next, options) =>
                setLoad(current => ({
                    state: "ready",
                    view: { view: "teacher", class: next },
                    // A change made on the page (a removed student, a new code) is no new read.
                    loadedAt: options?.patch && current.state === "ready" ? current.loadedAt : Date.now(),
                }))
            }
            initialTab={initialTab}
        />
    );
}

function ClassPageContent() {
    const { t } = useLanguage();
    const auth = useAuth();
    const searchParams = useSearchParams();

    const id = parseClassId(searchParams.get("id"));
    const preview = searchParams.get("preview") === "1";
    const tabParam = searchParams.get("tab");
    const initialTab = TABS.find(tab => tab === tabParam);

    // The dashboard's progress grid needs the room; a student's page reads better narrow.
    const wide = auth.role === "teacher" && !preview;

    return (
        <div className={cn("mx-auto", wide ? "max-w-6xl" : "max-w-3xl")}>
            {id === null ? (
                <ClassNotFound />
            ) : !auth.signedIn ? (
                <SignInPrompt title={t("classroom.signedOut.title")} body={t("classroom.signedOut.body")} />
            ) : (
                // Keyed by account and class: another sign-in or another class starts a clean load
                // instead of flashing what the previous one saw.
                <ClassLoader key={`${auth.username}:${id}`} id={id} preview={preview} initialTab={initialTab} />
            )}
        </div>
    );
}

export default function ClassPage() {
    const fallback = (
        <div className="mx-auto max-w-3xl">
            <ClassSkeleton />
        </div>
    );

    return (
        <PageLayout>
            <section className="container mx-auto px-4 py-8 sm:py-12">
                {accountsEnabled() ? (
                    <Suspense fallback={fallback}>
                        <ClientOnly fallback={fallback}>
                            <ClassPageContent />
                        </ClientOnly>
                    </Suspense>
                ) : (
                    <div className="mx-auto max-w-3xl">
                        <ClassroomUnavailable withHeading />
                    </div>
                )}
            </section>
        </PageLayout>
    );
}
