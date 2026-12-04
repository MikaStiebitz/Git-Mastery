import type { Metadata } from "next";

import { JoinPage } from "~/components/classroom/JoinPage";
import { en } from "~/translations/en";

// One static file for every code: the code is read from ?code= in the browser.
export const metadata: Metadata = {
    title: `${en["classroom.join.title"]} · SQL Mastery`,
    description: en["classroom.join.manualLead"],
    robots: { index: false },
};

export default function ClassroomJoinPage() {
    return <JoinPage />;
}
