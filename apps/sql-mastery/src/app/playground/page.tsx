import type { Metadata } from "next";

import { Playground } from "~/components/Playground";

export const metadata: Metadata = {
    title: "Playground · SQL Mastery",
    description: "Try any SQL on the Byte Shop database: real SQLite in your browser, no task, no grading.",
};

export default function PlaygroundPage() {
    return <Playground />;
}
