"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ClientOnly } from "~/components/ClientOnly";
import { ClassroomUnavailable } from "~/components/classroom/student/ClassroomStates";
import { JoinCodeForm } from "~/components/classroom/student/JoinCodeForm";
import { JoinInvite } from "~/components/classroom/student/JoinInvite";
import { PageLayout } from "~/components/layout/PageLayout";
import { Skeleton } from "~/components/ui/skeleton";
import { useLanguage } from "~/contexts/LanguageContext";
import { accountsEnabled } from "~/lib/accountApi";
import { CODE_LENGTH, isValidCode, normalizeCode } from "~/lib/classroom";

/** No code, or one that cannot be a code: ask for it, keeping whatever the link carried. */
function ManualJoin({ initialCode, fromLink }: { initialCode: string; fromLink: boolean }) {
    const { t } = useLanguage();
    const router = useRouter();

    return (
        <section
            aria-labelledby="join-title"
            className="gm-panel p-5 shadow-[8px_8px_0_0_var(--color-gm-grape)] sm:p-8">
            <h1
                id="join-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {t("classroom.join.title")}
            </h1>
            <p className="text-gm-ink-soft mt-3 mb-6 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {fromLink ? t("classroom.join.badLink") : t("classroom.join.manualLead")}
            </p>
            <JoinCodeForm
                initialCode={initialCode}
                submitLabel={t("classroom.join.findClass")}
                onCode={code => router.push(`/classroom/join/?code=${code}`)}
            />
        </section>
    );
}

function JoinContent() {
    const searchParams = useSearchParams();
    const raw = searchParams.get("code") ?? "";
    const code = normalizeCode(raw);

    if (isValidCode(code)) return <JoinInvite key={code} code={code} />;
    return <ManualJoin key={code} initialCode={code.slice(0, CODE_LENGTH)} fromLink={raw.trim().length > 0} />;
}

export default function JoinPage() {
    const fallback = <Skeleton className="h-80 w-full rounded-[1.4rem]" />;

    return (
        <PageLayout>
            <section className="container mx-auto px-4 py-8 sm:py-12">
                <div className="mx-auto max-w-2xl">
                    {accountsEnabled() ? (
                        <Suspense fallback={fallback}>
                            {/* After mount, so a restored session decides the buttons from the first
                                paint instead of flashing the signed-out ones. */}
                            <ClientOnly fallback={fallback}>
                                <JoinContent />
                            </ClientOnly>
                        </Suspense>
                    ) : (
                        <ClassroomUnavailable withHeading />
                    )}
                </div>
            </section>
        </PageLayout>
    );
}
