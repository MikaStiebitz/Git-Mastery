import type { Metadata } from "next";
import { getPageUrl } from "~/lib/site";
import { getScenario, SCENARIOS } from "~/simulation/scenarios";
import { SIM_STRINGS } from "~/simulation/strings";

interface Props {
    params: Promise<{ scenario: string }>;
}

// Every case is known at build time; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
    return SCENARIOS.map(scenario => ({ scenario: scenario.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { scenario: id } = await params;
    const scenario = getScenario(id);
    if (!scenario) return {};

    const en = SIM_STRINGS.en;
    const title = `${en[scenario.titleKey] ?? scenario.id} - Git Mastery Simulation`;
    const description = `${scenario.colleague.name}: “${en[scenario.teaserKey] ?? ""}” Fix it at their terminal in this real-life Git simulation.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            url: getPageUrl(`/simulation/${scenario.id}`),
            siteName: "Git Mastery",
            images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: title }],
            type: "website",
        },
        twitter: { card: "summary_large_image", title, description, images: ["/og-cover.jpg"] },
        alternates: { canonical: `/simulation/${scenario.id}` },
        robots: { index: true, follow: true },
    };
}

export default function CaseLayout({ children }: { children: React.ReactNode }) {
    return children;
}
