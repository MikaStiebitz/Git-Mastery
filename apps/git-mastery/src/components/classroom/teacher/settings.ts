import type { ClassInput, TeacherClassDetail } from "~/lib/classroomApi";
import { dateInputValue, endOfLocalDay } from "./format";

/**
 * The settings form as plain values, and the patch it turns into.
 *
 * The deadline is held the way `<input type="date">` holds it ("2026-12-12", or "" for none), so
 * an untouched form compares equal to the saved class however the Worker stored the time of day.
 */
export interface SettingsValues {
    name: string;
    note: string;
    due: string;
    sequential: boolean;
    joinOpen: boolean;
    graphVisible: boolean;
    /**
     * Kept as the teacher set it while the graph is hidden, so showing the graph again brings the
     * old choice back. The form shows it off and disabled in the meantime.
     */
    graphInteractive: boolean;
    /** Kept like `graphInteractive` while the graph is hidden. */
    visualMode: boolean;
}

export function settingsFromDetail(detail: TeacherClassDetail): SettingsValues {
    return {
        name: detail.name,
        note: detail.note,
        due: dateInputValue(detail.dueAt),
        sequential: detail.sequential,
        joinOpen: detail.joinOpen,
        graphVisible: detail.graphVisible,
        graphInteractive: detail.graphInteractive,
        visualMode: detail.visualMode,
    };
}

/** The Worker collapses runs of whitespace in a name and trims it; checking the same here avoids a round trip. */
export function cleanName(name: string): string {
    return name.replace(/\s+/g, " ").trim();
}

export function sameSettings(a: SettingsValues, b: SettingsValues): boolean {
    return (
        a.name === b.name &&
        a.note === b.note &&
        a.due === b.due &&
        a.sequential === b.sequential &&
        a.joinOpen === b.joinOpen &&
        a.graphVisible === b.graphVisible &&
        a.graphInteractive === b.graphInteractive &&
        a.visualMode === b.visualMode
    );
}

/**
 * Only the fields that changed, so saving the name never re-sends (and re-validates) a note
 * someone else just edited in another tab. The deadline becomes the end of the chosen local day.
 */
export function settingsPatch(values: SettingsValues, saved: SettingsValues): ClassInput {
    const patch: ClassInput = {};
    if (values.name !== saved.name) patch.name = cleanName(values.name);
    if (values.note !== saved.note) patch.note = values.note.trim();
    if (values.due !== saved.due) patch.dueAt = values.due === "" ? null : endOfLocalDay(values.due);
    if (values.sequential !== saved.sequential) patch.sequential = values.sequential;
    if (values.joinOpen !== saved.joinOpen) patch.joinOpen = values.joinOpen;
    if (values.graphVisible !== saved.graphVisible) patch.graphVisible = values.graphVisible;
    if (values.graphInteractive !== saved.graphInteractive) patch.graphInteractive = values.graphInteractive;
    if (values.visualMode !== saved.visualMode) patch.visualMode = values.visualMode;
    return patch;
}

/** Only the fields a teacher changed, as kept in a draft. */
export type SettingsEdits = Partial<SettingsValues>;

const SETTINGS_FIELDS = {
    name: "string",
    note: "string",
    due: "string",
    sequential: "boolean",
    joinOpen: "boolean",
    graphVisible: "boolean",
    graphInteractive: "boolean",
    visualMode: "boolean",
} as const satisfies Record<keyof SettingsValues, "string" | "boolean">;

/** The fields of `values` that differ from `saved`, or `null` when none do. */
export function settingsEdits(values: SettingsValues, saved: SettingsValues): SettingsEdits | null {
    const edits: Record<string, string | boolean> = {};
    for (const key of Object.keys(SETTINGS_FIELDS) as (keyof SettingsValues)[]) {
        if (values[key] !== saved[key]) edits[key] = values[key];
    }
    return Object.keys(edits).length > 0 ? (edits as SettingsEdits) : null;
}

/** The class's settings as they are now, with a draft's changes laid over them. */
export function withEdits(saved: SettingsValues, edits: SettingsEdits): SettingsValues {
    return { ...saved, ...edits };
}

/** Edits read back from storage: known fields of the right type only, anything else dropped. */
export function parseSettingsEdits(raw: unknown): SettingsEdits | null {
    if (typeof raw !== "object" || raw === null) return null;
    const edits: Record<string, string | boolean> = {};
    for (const [key, type] of Object.entries(SETTINGS_FIELDS)) {
        const value = (raw as Record<string, unknown>)[key];
        if (typeof value === type) edits[key] = value as string | boolean;
    }
    return Object.keys(edits).length > 0 ? (edits as SettingsEdits) : null;
}
