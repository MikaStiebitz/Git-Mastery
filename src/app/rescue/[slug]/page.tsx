import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RescueDetail } from "~/components/rescue/RescueDetail";
import { stripCode } from "~/lib/rescue/commands";
import { rescueKeys } from "~/lib/rescue/keys";
import { rescueHref, rescueUrl } from "~/lib/rescue/links";
import { getSituation, RESCUE_SITUATIONS } from "~/lib/rescue/situations";
import { getPageUrl } from "~/lib/site";
import rescueEn from "~/translations/en/rescue";

interface Props {
    params: Promise<{ slug: string }>;
}

const en = rescueEn as Record<string, string>;

// Every page is known at build time; anything else is a 404 in the static export.
export const dynamicParams = false;

export function generateStaticParams() {
    return RESCUE_SITUATIONS.map(situation => ({ slug: situation.slug }));
}

/** "Help, I committed to the wrong branch" — the sentence people type into a search engine. */
function headline(slug: string) {
    return `${en["rescue.prefix"]} ${en[rescueKeys.phrase(slug)]}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    if (!getSituation(slug)) return {};

    const title = `${headline(slug)}: how to fix it in Git | GitMastery`;
    const description = stripCode(en[rescueKeys.summary(slug)] ?? "");
    const url = rescueUrl(slug);

    return {
        title,
        description,
        openGraph: {
            title: headline(slug),
            description,
            url,
            siteName: "GitMastery",
            images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: headline(slug) }],
            type: "article",
        },
        twitter: {
            card: "summary_large_image",
            title: headline(slug),
            description,
            images: ["/og-cover.jpg"],
        },
        alternates: { canonical: rescueHref(slug) },
        robots: { index: true, follow: true },
    };
}

export default async function RescueSituationPage({ params }: Props) {
    const { slug } = await params;
    if (!getSituation(slug)) notFound();

    const structuredData = [
        {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: headline(slug),
            description: stripCode(en[rescueKeys.summary(slug)] ?? ""),
            url: rescueUrl(slug),
            inLanguage: "en",
            proficiencyLevel: "Beginner",
            publisher: { "@type": "Organization", name: "GitMastery", url: getPageUrl() },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "GitMastery", item: getPageUrl() },
                { "@type": "ListItem", position: 2, name: "Help, I broke Git", item: rescueUrl() },
                { "@type": "ListItem", position: 3, name: headline(slug), item: rescueUrl(slug) },
            ],
        },
    ];

    return (
        <>
            <RescueDetail slug={slug} />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
            />
        </>
    );
}
