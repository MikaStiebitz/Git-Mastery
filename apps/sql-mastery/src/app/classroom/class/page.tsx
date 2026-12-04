import type { Metadata } from "next";

import { ClassPage } from "~/components/classroom/ClassPage";
import { en } from "~/translations/en";

// One static file for every class: the id is read from ?id= in the browser.
export const metadata: Metadata = {
    title: `${en["classroom.title"]} · SQL Mastery`,
    robots: { index: false },
};

export default function ClassroomClassPage() {
    return <ClassPage />;
}
