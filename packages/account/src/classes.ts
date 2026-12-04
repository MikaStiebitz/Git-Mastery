import type { AccountClient, ApiFailure, ApiResult, Empty, Role } from "./client";

/**
 * Classrooms for every Mastery app but Git Mastery (which keeps its own client in
 * `apps/git-mastery/src/lib/classroomApi.ts`): a teacher makes a class, students join it with a
 * code, and the teacher sees how far each of them got in this app.
 *
 * Same contract as `client.ts`: nothing throws, every call returns an `ApiResult`, and a network
 * failure is an ordinary outcome. The Worker is the authority on every rule; the shapes below mirror
 * `worker/src/types.ts`. Every call names this client's app (`?app=sql`), so a Git class is never
 * listed, opened or changed from here, and a Git code is answered with `wrong_app`.
 */

/** A level id of the app, e.g. "select-all". */
export type LevelId = string;

export interface TeacherClassSummary {
    id: number;
    app?: string;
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
    app?: string;
    name: string;
    /** The teacher's current username. */
    teacher: string;
    /** A note from the teacher. "" when there is none. */
    note: string;
    /** The levels the class follows, in teaching order. */
    levels: LevelId[];
    dueAt: string | null;
    joinedAt: string;
}

export interface CompletedLevel {
    /** When the level was first completed, ISO time. */
    at: string;
    /** 1 to 3. */
    stars: number;
}

export interface MemberProgress {
    username: string;
    joinedAt: string;
    /** When the student last completed one of the class's levels; null before the first. */
    lastActiveAt: string | null;
    /** The class level the student is at right now; null while they are anywhere else. */
    current: LevelId | null;
    /** Only the class's levels. */
    completed: Record<LevelId, CompletedLevel>;
}

export interface TeacherClassDetail {
    id: number;
    app?: string;
    name: string;
    code: string;
    note: string;
    levels: LevelId[];
    joinOpen: boolean;
    dueAt: string | null;
    createdAt: string;
    updatedAt: string;
    /** Ordered by username, ignoring case. */
    members: MemberProgress[];
}

export interface ClassPreview {
    app?: string;
    name: string;
    teacher: string;
    levelCount: number;
    joinOpen: boolean;
}

export type ClassView =
    | { view: "teacher"; class: TeacherClassDetail }
    | { view: "student"; class: StudentClassSummary };

export interface ClassList {
    /** This client's app, which the Worker names in another app's list. */
    app?: string;
    role: Role;
    teaching: TeacherClassSummary[];
    joined: StudentClassSummary[];
}

/** What a teacher may set. Absent fields are left as they are. */
export interface ClassInput {
    name?: string;
    note?: string;
    joinOpen?: boolean;
}

/** Upper bounds the Worker enforces (`worker/src/classroom.ts`). The UI uses them to explain. */
export const CLASS_LIMITS = Object.freeze({
    nameMax: 60,
    noteMax: 500,
    classesPerTeacher: 30,
    membersPerClass: 200,
    classesPerStudent: 20,
    codeLength: 8,
});

/** No I, L, O, 0 or 1: nothing a student can misread off a projector. The Worker's alphabet. */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = CLASS_LIMITS.codeLength;

/**
 * What a person typed, reduced the way the Worker reduces it: uppercase, letters and digits only.
 * "abcd-efgh" and "ABCD EFGH" are one code. May be shorter or longer than a code.
 */
export function normalizeCode(raw: string): string {
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** A normalized code the Worker could hold: the right length, only letters from the alphabet. */
export function isValidCode(code: string): boolean {
    return code.length === CODE_LENGTH && [...code].every(ch => CODE_ALPHABET.includes(ch));
}

/** "ABCD-EFGH", easier to read aloud and off a board. */
export function formatCode(code: string): string {
    return code.length === CODE_LENGTH ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

/** Class ids are positive integers up to 2^31; anything else cannot name a class. */
export function parseClassId(raw: string | null | undefined): number | null {
    if (!raw || !/^[1-9]\d{0,9}$/.test(raw)) return null;
    const id = Number(raw);
    return id <= 2 ** 31 ? id : null;
}

export interface ClassroomClient {
    readonly app: string;
    list(token: string): Promise<ApiResult<ClassList>>;
    create(token: string, input: ClassInput & { name: string }): Promise<ApiResult<{ class: TeacherClassDetail }>>;
    get(token: string, id: number): Promise<ApiResult<ClassView>>;
    update(token: string, id: number, patch: ClassInput): Promise<ApiResult<{ class: TeacherClassDetail }>>;
    newCode(token: string, id: number): Promise<ApiResult<{ code: string }>>;
    remove(token: string, id: number): Promise<ApiResult<Empty>>;
    /** Public: what a code leads to, before anyone signs in. `wrong_app` names the code's app. */
    preview(code: string): Promise<ApiResult<ClassPreview>>;
    join(token: string, code: string): Promise<ApiResult<{ class: StudentClassSummary }>>;
    leave(token: string, id: number): Promise<ApiResult<Empty>>;
    removeMember(token: string, id: number, username: string): Promise<ApiResult<Empty>>;
}

/**
 * What an answer means when it does not name this client's app: the Worker was deployed before
 * classes had an app, ignores `?app=`, and is answering about Git's classes. Nothing from it may be
 * shown or acted on as this app's. The cure is deploying the Worker, which the UI says.
 */
export const SERVER_OUTDATED: ApiFailure = { ok: false, code: "server_outdated", status: 200, retryable: false };

/** The class routes for the app `client` was made for. */
export function createClassroomClient(client: Pick<AccountClient, "app" | "call">): ClassroomClient {
    const app = encodeURIComponent(client.app);
    const scoped = (path: string) => `${path}${path.includes("?") ? "&" : "?"}app=${app}`;
    const ours = (value: { app?: unknown } | undefined) => value?.app === client.app;

    /** An answer carrying one class, passed on only when the class is this app's. */
    async function oneClass<T extends { class?: { app?: unknown } }>(
        pending: Promise<ApiResult<T>>,
    ): Promise<ApiResult<T>> {
        const result = await pending;
        return result.ok && !ours(result.class) ? SERVER_OUTDATED : result;
    }

    return {
        app: client.app,
        async list(token) {
            const result = await client.call<ClassList>(scoped("/v1/classes"), { token });
            return result.ok && !ours(result) ? SERVER_OUTDATED : result;
        },
        create: (token, input) => oneClass(client.call(scoped("/v1/classes"), { method: "POST", token, body: input })),
        get: (token, id) => oneClass(client.call<ClassView>(scoped(`/v1/classes/${id}`), { token })),
        update: (token, id, patch) =>
            oneClass(client.call(scoped(`/v1/classes/${id}`), { method: "POST", token, body: patch })),
        newCode: (token, id) => client.call(scoped(`/v1/classes/${id}/code`), { method: "POST", token }),
        remove: (token, id) => client.call<Empty>(scoped(`/v1/classes/${id}`), { method: "DELETE", token }),
        async preview(code) {
            const result = await client.call<ClassPreview>(
                scoped(`/v1/classes/preview?code=${encodeURIComponent(code)}`),
            );
            // An older Worker previews any code and knows only Git classes, so a preview that names
            // no app is a Git class, which is exactly what a current Worker would answer.
            if (result.ok && !ours(result)) {
                return { ok: false, code: "wrong_app", status: 409, retryable: false, app: "git" };
            }
            return result;
        },
        join: (token, code) =>
            oneClass(client.call(scoped("/v1/classes/join"), { method: "POST", token, body: { code } })),
        leave: (token, id) => client.call<Empty>(scoped(`/v1/classes/${id}/leave`), { method: "POST", token }),
        removeMember: (token, id, username) =>
            client.call<Empty>(scoped(`/v1/classes/${id}/remove`), { method: "POST", token, body: { username } }),
    };
}
