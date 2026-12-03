"use client";

import dynamic from "next/dynamic";
import { notFound, useParams } from "next/navigation";
import { PageLayout } from "~/components/layout/PageLayout";
import { CaseSkeleton } from "~/components/simulation/CaseFrame";
import { getScenario } from "~/simulation/scenarios";

function useCaseFromUrl() {
    const params = useParams<{ scenario: string }>();
    return getScenario(params.scenario);
}

/** The static page's content: the case's real header and the desk's outline. */
function CaseLoading() {
    const scenario = useCaseFromUrl();
    return scenario ? <CaseSkeleton scenario={scenario} /> : null;
}

// The repository is built in the browser, so the desk is too.
const CaseView = dynamic(() => import("~/components/simulation/CaseView").then(mod => ({ default: mod.CaseView })), {
    ssr: false,
    loading: CaseLoading,
});

export default function CasePage() {
    const scenario = useCaseFromUrl();
    // Only registered cases are exported as pages; anything else is a 404, never an empty desk.
    if (!scenario) notFound();
    return (
        <PageLayout>
            {/* A new case is a new desk: nothing of the previous one's state may carry over. */}
            <CaseView key={scenario.id} scenario={scenario} />
        </PageLayout>
    );
}
