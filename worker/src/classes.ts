/**
 * The /v1/classes routes, and the role switch that decides who may use which of them.
 *
 * Who may see or change a class is decided in SQL, not here: every query in `db.ts` that touches a
 * class carries the caller's id (`owner_id = ?`, or a join through `class_members`), so no route
 * can forget the check. What this file decides is what to answer, and it answers as little as it
 * can: a class the caller may not see is a 404 `class_not_found`, word for word what a class that
 * does not exist returns. Class ids are sequential and appear in URLs, and that is what keeps them
 * from revealing anything.
 *
 * The rules themselves (codes, limits, what a valid name is) live in `classroom.ts`.
 *
 * Every class belongs to one app, and every route here works on the classes of one app: the one
 * named by `?app=`, Git when there is none. That is every request the Git client sends, so Git's
 * routes answer exactly as before. A class of another app is, to these routes, a class that does
 * not exist; only joining and the preview, which start from a code, say which app the code is for.
 */

import { findClassApp, type ClassAppDefinition } from "./apps";
import { normalizeCode, parseClassId, validateClassInput } from "./classroom";
import { clientIp, errorResponse, json, noContent, readJson } from "./http";
import { normalizeUsername } from "./moderation/username";
import { classJoinGate, classPreviewGate, classReadGate, classWriteGate, type Gate } from "./ratelimit";
import type { Env, Role } from "./types";
import { isPlainRecord } from "./validate";
import * as db from "./db";

export function isRole(value: unknown): value is Role {
    return value === "student" || value === "teacher";
}

function rateLimited(gate: Gate, request: Request, env: Env): Response {
    return errorResponse("rate_limited", 429, request, env, { "Retry-After": String(gate.retryAfter) });
}

const JOIN_STATUS: Record<Exclude<db.JoinResult, { ok: true }>["error"], number> = {
    class_not_found: 404,
    not_student: 403,
    class_closed: 403,
    class_full: 409,
    too_many_classes: 409,
    wrong_app: 409,
};

/** The app named by `?app=`, or null for an app the Worker does not know. */
function requestedApp(url: URL): ClassAppDefinition | null {
    return findClassApp(url.searchParams.get("app"));
}

/** A code that belongs to another app's class: a conflict, with the app it belongs to. */
function wrongApp(app: string, request: Request, env: Env): Response {
    return json({ error: "wrong_app", app }, 409, request, env);
}

/**
 * What a join code leads to, before anyone has an account: the class's name, its teacher, how many
 * levels and whether it is open. Unauthenticated on purpose, because the invite page shows it to
 * people who are about to sign up, so it is throttled per IP instead.
 *
 * A code for another app's class answers 409 `wrong_app` with that app, so the invite page can say
 * where the class is instead of offering a join that would be refused.
 */
export async function handleClassPreview(request: Request, env: Env, url: URL): Promise<Response> {
    const gate = await classPreviewGate(env, clientIp(request));
    if (!gate.ok) return rateLimited(gate, request, env);

    const app = requestedApp(url);
    if (!app) return errorResponse("unknown_app", 404, request, env);

    const code = normalizeCode(url.searchParams.get("code"));
    if (!code) return errorResponse("invalid_code", 400, request, env);

    const preview = await db.findClassPreview(env.DB, code);
    if (!preview) return errorResponse("class_not_found", 404, request, env);
    const classApp = preview.app ?? "git";
    if (classApp !== app.id) return wrongApp(classApp, request, env);
    return json(preview, 200, request, env);
}

export async function handleSetRole(request: Request, env: Env, session: db.SessionUser): Promise<Response> {
    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const body = await readJson(request);
    const role = isPlainRecord(body) ? body.role : undefined;
    if (!isRole(role)) return errorResponse("malformed", 400, request, env);

    // Both refusals are a state the account can leave (delete its classes, leave the joined ones),
    // so both are conflicts rather than a bad request.
    const result = await db.setRole(env.DB, session.userId, role);
    if (result !== "ok") return errorResponse(result, 409, request, env);
    return json({ role }, 200, request, env);
}

type App = ClassAppDefinition;

async function handleList(request: Request, env: Env, session: db.SessionUser, app: App): Promise<Response> {
    const lists = await db.listClasses(env.DB, session.userId, app.id);
    // Another app's list names the app, so its client can tell this Worker from one deployed before
    // classes had an app (which ignores `?app=` and would answer with Git's classes). Git's list is
    // answered as it always was.
    const scope = app.id === "git" ? {} : { app: app.id };
    return json({ role: session.role, ...scope, ...lists }, 200, request, env);
}

async function handleCreate(request: Request, env: Env, session: db.SessionUser, app: App): Promise<Response> {
    if (session.role !== "teacher") return errorResponse("not_teacher", 403, request, env);

    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    // Every way settings can be wrong is the request's fault, so every one of them is a 400.
    const parsed = validateClassInput(await readJson(request), "create", app.isKnownLevel);
    if (!parsed.ok) return errorResponse(parsed.error, 400, request, env);
    // Always present after a successful "create" validation; checked again so the type says so.
    const name = parsed.patch.name;
    if (name === undefined) return errorResponse("invalid_name", 400, request, env);

    const created = await db.createClass(env.DB, session.userId, { ...parsed.patch, name }, undefined, app.id);
    if (!created.ok) {
        return errorResponse(created.error, created.error === "not_teacher" ? 403 : 409, request, env);
    }
    return json({ class: created.detail }, 201, request, env);
}

async function handleJoin(request: Request, env: Env, session: db.SessionUser, app: App): Promise<Response> {
    if (session.role !== "student") return errorResponse("not_student", 403, request, env);

    const gate = await classJoinGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const body = await readJson(request);
    if (!isPlainRecord(body) || typeof body.code !== "string") return errorResponse("malformed", 400, request, env);
    const code = normalizeCode(body.code);
    if (!code) return errorResponse("invalid_code", 400, request, env);

    const joined = await db.joinClass(env.DB, session.userId, code, app.id);
    if (!joined.ok) {
        if (joined.error === "wrong_app") return wrongApp(joined.app, request, env);
        return errorResponse(joined.error, JOIN_STATUS[joined.error], request, env);
    }

    // Read back as the member sees it. Gone only if the class was deleted in the meantime.
    const summary = await db.loadJoinedClass(env.DB, joined.classId, session.userId);
    if (!summary) return errorResponse("class_not_found", 404, request, env);
    return json({ class: summary }, 200, request, env);
}

async function handleGet(request: Request, env: Env, session: db.SessionUser, id: number, app: App): Promise<Response> {
    const gate = await classReadGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const view = await db.loadClassView(env.DB, id, session.userId, app.id);
    if (!view) return errorResponse("class_not_found", 404, request, env);
    return json(view, 200, request, env);
}

async function handleUpdate(
    request: Request,
    env: Env,
    session: db.SessionUser,
    id: number,
    app: App,
): Promise<Response> {
    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);
    // The reply is the whole dashboard again, so a save costs what opening the class costs.
    const read = await classReadGate(env, session.userId);
    if (!read.ok) return rateLimited(read, request, env);

    const parsed = validateClassInput(await readJson(request), "update", app.isKnownLevel);
    if (!parsed.ok) return errorResponse(parsed.error, 400, request, env);

    const detail = await db.updateClass(env.DB, id, session.userId, parsed.patch, app.id);
    if (!detail) return errorResponse("class_not_found", 404, request, env);
    return json({ class: detail }, 200, request, env);
}

async function handleNewCode(
    request: Request,
    env: Env,
    session: db.SessionUser,
    id: number,
    app: App,
): Promise<Response> {
    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const code = await db.regenerateCode(env.DB, id, session.userId, undefined, app.id);
    if (code === null) return errorResponse("class_not_found", 404, request, env);
    return json({ code }, 200, request, env);
}

async function handleDelete(
    request: Request,
    env: Env,
    session: db.SessionUser,
    id: number,
    app: App,
): Promise<Response> {
    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const deleted = await db.deleteClass(env.DB, id, session.userId, app.id);
    if (!deleted) return errorResponse("class_not_found", 404, request, env);
    return noContent(request, env);
}

/** Unthrottled: leaving is one deleted row, at most once per membership. */
async function handleLeave(
    request: Request,
    env: Env,
    session: db.SessionUser,
    id: number,
    app: App,
): Promise<Response> {
    const left = await db.leaveClass(env.DB, id, session.userId, app.id);
    if (!left) return errorResponse("class_not_found", 404, request, env);
    return noContent(request, env);
}

async function handleRemove(
    request: Request,
    env: Env,
    session: db.SessionUser,
    id: number,
    app: App,
): Promise<Response> {
    const gate = await classWriteGate(env, session.userId);
    if (!gate.ok) return rateLimited(gate, request, env);

    const body = await readJson(request);
    if (!isPlainRecord(body) || typeof body.username !== "string") {
        return errorResponse("malformed", 400, request, env);
    }

    // Folded exactly as registration folds it into `username_key`, so "MIKA" finds Mika. A string
    // that folds to nothing matches no account, and the query still tells a class that is not
    // the caller's from a member who is not in it.
    const result = await db.removeMember(env.DB, id, session.userId, normalizeUsername(body.username.trim()), app.id);
    if (result === "class_not_found") return errorResponse("class_not_found", 404, request, env);
    if (result === "member_not_found") return errorResponse("member_not_found", 404, request, env);
    return noContent(request, env);
}

const CLASS_PREFIX = "/v1/classes/";

type ClassHandler = (request: Request, env: Env, session: db.SessionUser, id: number, app: App) => Promise<Response>;

/** `:id` routes by "<method> <action>"; the action is "" for the class itself. */
const CLASS_ACTIONS: ReadonlyMap<string, ClassHandler> = new Map([
    ["GET ", handleGet],
    ["POST ", handleUpdate],
    ["DELETE ", handleDelete],
    ["POST code", handleNewCode],
    ["POST leave", handleLeave],
    ["POST remove", handleRemove],
]);

/**
 * Every authenticated route under /v1/classes. `path` has no trailing slash.
 *
 * The fixed paths come first, so "join" is never read as an id; then `:id` and `:id/<action>`.
 * Anything that is not exactly one of those shapes, an id that is not plain digits included, is
 * an unknown route (404 `not_found`), not a missing class. An unknown `?app=` is 404 `unknown_app`,
 * checked only once the path is a route, so a typo in the path still reads as one.
 */
export async function routeClasses(
    request: Request,
    env: Env,
    session: db.SessionUser,
    path: string,
    method: string,
): Promise<Response> {
    const app = requestedApp(new URL(request.url));
    const unknownApp = () => errorResponse("unknown_app", 404, request, env);

    if (path === "/v1/classes") {
        if (method !== "GET" && method !== "POST") return errorResponse("not_found", 404, request, env);
        if (!app) return unknownApp();
        return method === "GET" ? handleList(request, env, session, app) : handleCreate(request, env, session, app);
    }
    if (path === "/v1/classes/join" && method === "POST") {
        return app ? handleJoin(request, env, session, app) : unknownApp();
    }

    const [segment = "", action = "", ...rest] = path.slice(CLASS_PREFIX.length).split("/");
    const id = parseClassId(segment);
    if (id === null || rest.length > 0) return errorResponse("not_found", 404, request, env);

    const handler = CLASS_ACTIONS.get(`${method} ${action}`);
    if (!handler) return errorResponse("not_found", 404, request, env);
    if (!app) return unknownApp();
    return handler(request, env, session, id, app);
}
