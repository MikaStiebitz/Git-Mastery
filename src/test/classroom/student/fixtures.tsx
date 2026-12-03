import type { ReactElement } from "react";
import { render } from "@testing-library/react";

import { LanguageProvider } from "~/contexts/LanguageContext";
import { catalogLevel } from "~/lib/classroom";
import type { StudentClassSummary } from "~/lib/classroomApi";
import { translations } from "~/translations";

/** Shared setup for the student UI tests. The module mocks live in each test file (vi.mock is hoisted). */

export function renderInLanguage(ui: ReactElement) {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
}

/** The English string for a key, with `{placeholders}` filled in. */
export function en(key: string, values: Record<string, string | number> = {}): string {
    let text = (translations.en as Record<string, string>)[key];
    if (text === undefined) throw new Error(`missing translation: ${key}`);
    for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{${name}}`, String(value));
    return text;
}

export function levelName(ref: string): string {
    const level = catalogLevel(ref);
    if (!level) throw new Error(`unknown level: ${ref}`);
    return en(level.nameKey);
}

export function makeSummary(overrides: Partial<StudentClassSummary> = {}): StudentClassSummary {
    return {
        id: 7,
        name: "10b Informatik",
        teacher: "frau_berg",
        note: "",
        levels: [],
        sequential: false,
        dueAt: null,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        joinedAt: "2026-11-01T09:00:00.000Z",
        ...overrides,
    };
}
