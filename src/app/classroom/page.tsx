"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ClientOnly } from "~/components/ClientOnly";
import { ClassroomIntro } from "~/components/classroom/student/ClassroomIntro";
import {
    ClassroomHeading,
    ClassroomUnavailable,
    LoadFailure,
    RowsSkeleton,
} from "~/components/classroom/student/ClassroomStates";
import { StudentHub } from "~/components/classroom/student/StudentHub";
import { TeacherHub } from "~/components/classroom/teacher/TeacherHub";
import { PageLayout } from "~/components/layout/PageLayout";
import { Skeleton } from "~/components/ui/skeleton";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { accountsEnabled, type ApiFailure } from "~/lib/accountApi";
import { getActiveClass, setActiveClass } from "~/lib/classroom";
import { listClasses, type ClassList } from "~/lib/classroomApi";

type HubLoad = { state: "loading" } | { state: "error"; failure: ApiFailure } | { state: "ready"; list: ClassList };

/**
 * The signed-in hub: one request for the account's classes, and the Worker's answer decides which
 * hub to show. Its role wins over the one remembered on this device, because it may have changed
 * on another one since.
 */
function SignedInHub() {
    const { authed, adoptRole, role } = useAuth();
    const [load, setLoad] = useState<HubLoad>({ state: "loading" });
    // Only the newest request may land: a reload pressed twice must not let the older,
    // slower answer overwrite the newer one.
    const latest = useRef(0);

    // Asks for the list and applies the answer, unless a newer request went out meanwhile. State
    // changes only once the answer is in: the first load starts out "loading", and a reload keeps
    // the list on screen while it runs, so nothing flickers.
    const refresh = useCallback(() => {
        const request = ++latest.current;
        void authed(token => listClasses(token)).then(result => {
            if (request !== latest.current) return;
            if (result.ok) {
                adoptRole(result.role);
                setLoad({
                    state: "ready",
                    list: { role: result.role, teaching: result.teaching, joined: result.joined },
                });
            } else {
                setLoad({ state: "error", failure: result });
            }
        });
    }, [authed, adoptRole]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    // A role switched in the account dialog while this page is open: the list on screen belongs
    // to the old role (a teacher's classes, or a student's join form), and acting on it would only
    // be refused. Asking again shows the hub for the new role. A load whose role matches, which
    // is every load the list itself adopted, asks nothing.
    const shownRole = load.state === "ready" ? load.list.role : null;
    useEffect(() => {
        if (role && shownRole && role !== shownRole) {
            setLoad({ state: "loading" });
            refresh();
        }
    }, [role, shownRole, refresh]);

    // Back on the teacher's hub, the student view is over (see the class page).
    useEffect(() => {
        if (shownRole === "teacher" && getActiveClass()?.preview) setActiveClass(null);
    }, [shownRole]);

    if (load.state === "loading") return <RowsSkeleton />;
    if (load.state === "error") {
        const retry = () => {
            setLoad({ state: "loading" });
            refresh();
        };
        return <LoadFailure failure={load.failure} onRetry={retry} />;
    }

    return load.list.role === "teacher" ? (
        <TeacherHub classes={load.list.teaching} onReload={refresh} />
    ) : (
        <StudentHub classes={load.list.joined} onReload={refresh} />
    );
}

function HubView() {
    const { t } = useLanguage();
    const auth = useAuth();

    const lead = !auth.signedIn
        ? t("classroom.hub.leadSignedOut")
        : auth.role === "teacher"
          ? t("classroom.hub.leadTeacher")
          : t("classroom.hub.leadStudent");

    return (
        <>
            <p className="text-gm-ink-soft mt-3 mb-8 max-w-2xl text-sm sm:text-base">{lead}</p>
            {/* Keyed by account, so signing in as someone else starts from a clean load. */}
            {auth.signedIn ? <SignedInHub key={auth.username} /> : <ClassroomIntro />}
        </>
    );
}

export default function ClassroomPage() {
    return (
        <PageLayout>
            <section className="container mx-auto px-4 py-8 sm:py-12">
                <div className="mx-auto max-w-3xl">
                    <ClassroomHeading />
                    {accountsEnabled() ? (
                        <ClientOnly
                            fallback={
                                <div className="mt-3 space-y-8">
                                    <Skeleton className="h-5 w-full max-w-lg" />
                                    <RowsSkeleton />
                                </div>
                            }>
                            <HubView />
                        </ClientOnly>
                    ) : (
                        <ClassroomUnavailable />
                    )}
                </div>
            </section>
        </PageLayout>
    );
}
