import { RescueFinder } from "~/components/rescue/RescueFinder";
import { rescueUrl } from "~/lib/rescue/links";
import { RESCUE_SITUATIONS } from "~/lib/rescue/situations";
import rescueEn from "~/translations/en/rescue";

const en = rescueEn as Record<string, string>;

/** The index is a list of answers, so it says so to search engines as an ItemList. */
const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Help, I broke Git",
    url: rescueUrl(),
    inLanguage: "en",
    mainEntity: {
        "@type": "ItemList",
        itemListElement: RESCUE_SITUATIONS.map((situation, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: rescueUrl(situation.slug),
            name: `${en["rescue.prefix"]} ${en[`rescue.${situation.slug}.phrase`]}`,
        })),
    },
};

export default function RescuePage() {
    return (
        <>
            <RescueFinder />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
            />
        </>
    );
}
