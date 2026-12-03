import type { ReactElement } from "react";
import { render } from "@testing-library/react";

import { LanguageProvider } from "~/contexts/LanguageContext";
import { catalogLevel } from "~/lib/classroom";
import type { MemberProgress, TeacherClassDetail } from "~/lib/classroomApi";
import { translations } from "~/translations";

/** Shared setup for the teacher UI tests. The module mocks live in each test file (vi.mock is hoisted). */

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

export function stageName(ref: string): string {
    const level = catalogLevel(ref);
    if (!level) throw new Error(`unknown level: ${ref}`);
    return en(level.stageNameKey);
}

export function makeMember(overrides: Partial<MemberProgress> & { username: string }): MemberProgress {
    return {
        joinedAt: "2026-11-01T09:00:00.000Z",
        lastActiveAt: null,
        current: null,
        completed: {},
        ...overrides,
    };
}

export function makeDetail(overrides: Partial<TeacherClassDetail> = {}): TeacherClassDetail {
    return {
        id: 42,
        code: "ABCDEFGH",
        name: "10b Informatik",
        note: "",
        levels: [],
        sequential: false,
        joinOpen: true,
        dueAt: null,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        createdAt: "2026-11-01T09:00:00.000Z",
        updatedAt: "2026-11-01T09:00:00.000Z",
        members: [],
        ...overrides,
    };
}
