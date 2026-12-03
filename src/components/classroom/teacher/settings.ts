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
        a.graphInteractive === b.graphInteractive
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
    return patch;
}
