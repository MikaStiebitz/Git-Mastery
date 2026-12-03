import { call, type ApiResult, type Role } from "~/lib/accountApi";

/**
 * The client for classrooms: teachers build a set of levels, students join with a code, and the
 * teacher sees how far each student got.
 *
 * Same contract as `accountApi.ts`: nothing throws, every call returns an `ApiResult`, and a
 * network failure is an ordinary outcome. The Worker is the authority on every rule (who may do
 * what, limits, validation); the shapes below mirror `worker/src/types.ts` exactly.
 */

export type { Role };

/** "intro/3": the lowercase stage id and the level number, the spelling the ledger uses. */
export type LevelRef = string;

export interface ClassSettings {
    name: string;
    /** A note for the students. "" when there is none. */
    note: string;
    /** Ordered, mixed from any stage. */
    levels: LevelRef[];
    /** Students unlock the class levels one after another. */
    sequential: boolean;
    /** New students may join with the code. */
    joinOpen: boolean;
    /** Optional deadline, ISO timestamp. */
    dueAt: string | null;
    /** Students see the commit graph while they play the class's levels. */
    graphVisible: boolean;
    /** Students may click and drag on the graph to run commands. Off: a picture to read. */
    graphInteractive: boolean;
    /** Students may play with the cards board (visual mode). Off: the class's levels are played in the terminal. */
    visualMode: boolean;
}

export interface TeacherClassSummary {
    id: number;
    name: string;
    code: string;
    levelCount: number;
    memberCount: number;
    joinOpen: boolean;
    dueAt: string | null;
    createdAt: string;
}

export interface StudentClassSummary {
    id: number;
    name: string;
    /** The teacher's current username. */
    teacher: string;
    note: string;
    levels: LevelRef[];
    sequential: boolean;
    dueAt: string | null;
    /** As in `ClassSettings`. Read through `classGraphPolicy` while a class level is played. */
    graphVisible: boolean;
    graphInteractive: boolean;
    visualMode: boolean;
    joinedAt: string;
}

export interface CompletedLevel {
    /** When the level was first cleared, ISO timestamp. */
    at: string;
    /** 1–3. One star is implied by completion. */
    stars: number;
}

export interface MemberProgress {
    username: string;
    joinedAt: string;
    /** When the student last cleared one of the class's levels, ISO timestamp; null before the first. */
    lastActiveAt: string | null;
    /** The class level the student is on right now; null while they are anywhere else. */
    current: LevelRef | null;
    /** Only the levels that are part of the class. */
    completed: Record<LevelRef, CompletedLevel>;
}

export interface TeacherClassDetail extends ClassSettings {
    id: number;
    code: string;
    createdAt: string;
    updatedAt: string;
    /** Ordered by username. */
    members: MemberProgress[];
}

export interface ClassPreview {
    name: string;
    teacher: string;
    levelCount: number;
    joinOpen: boolean;
}

export type ClassView =
    | { view: "teacher"; class: TeacherClassDetail }
    | { view: "student"; class: StudentClassSummary };

export interface ClassList {
    role: Role;
    teaching: TeacherClassSummary[];
    joined: StudentClassSummary[];
}

export type ClassInput = Partial<ClassSettings>;

/** Upper bounds the Worker enforces. The UI uses them to explain, never to decide. */
export const CLASS_LIMITS = Object.freeze({
    nameMax: 60,
    noteMax: 500,
    levelsMax: 120,
    classesPerTeacher: 30,
    membersPerClass: 200,
    classesPerStudent: 20,
    codeLength: 8,
});

export function listClasses(token: string): Promise<ApiResult<ClassList>> {
    return call<ClassList>("/v1/classes", { token });
}

export function createClass(
    token: string,
    input: ClassInput & { name: string },
): Promise<ApiResult<{ class: TeacherClassDetail }>> {
    return call("/v1/classes", { method: "POST", token, body: input });
}

export function getClass(token: string, id: number): Promise<ApiResult<ClassView>> {
    return call<ClassView>(`/v1/classes/${id}`, { token });
}

export function updateClass(
    token: string,
    id: number,
    patch: ClassInput,
): Promise<ApiResult<{ class: TeacherClassDetail }>> {
    return call(`/v1/classes/${id}`, { method: "POST", token, body: patch });
}

export function regenerateCode(token: string, id: number): Promise<ApiResult<{ code: string }>> {
    return call(`/v1/classes/${id}/code`, { method: "POST", token });
}

export function deleteClass(token: string, id: number): Promise<ApiResult<Record<string, never>>> {
    return call(`/v1/classes/${id}`, { method: "DELETE", token });
}

/** Public: shows what a code leads to before anyone signs up. */
export function previewClass(code: string): Promise<ApiResult<ClassPreview>> {
    return call<ClassPreview>(`/v1/classes/preview?code=${encodeURIComponent(code)}`);
}

export function joinClass(token: string, code: string): Promise<ApiResult<{ class: StudentClassSummary }>> {
    return call("/v1/classes/join", { method: "POST", token, body: { code } });
}

export function leaveClass(token: string, id: number): Promise<ApiResult<Record<string, never>>> {
    return call(`/v1/classes/${id}/leave`, { method: "POST", token });
}

export function removeMember(token: string, id: number, username: string): Promise<ApiResult<Record<string, never>>> {
    return call(`/v1/classes/${id}/remove`, { method: "POST", token, body: { username } });
}

export function setRole(token: string, role: Role): Promise<ApiResult<{ role: Role }>> {
    return call("/v1/account/role", { method: "POST", token, body: { role } });
}
