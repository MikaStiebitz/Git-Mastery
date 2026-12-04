/**
 * The /v1/apps/:app routes: progress for every Mastery app but Git, under the same account.
 *
 *     GET  /v1/apps/:app/state   the app's progress
 *     POST /v1/apps/:app/sync    { levels: [{ id, stars, at }], cursor? }, then the progress
 *     POST /v1/apps/:app/reset   forget this app's progress, then the (empty) progress
 *
 * Everything else about the account (sign-up, sign-in, password, username, role, deletion) is the
 * shared routes in `index.ts`. Their answers keep carrying Git's state for the deployed Git client;
 * another app ignores that and asks its own state here.
 *
 * `:app` must be in the registry in `apps.ts`. Git is not, and gets the same 404 as an app that does
 * not exist: Git's progress is the ledger behind `/v1/sync`, and a second way to write it would be a
 * second source of truth that the leaderboard and the classrooms never read.
 */

import { findApp, validateAppSync, type AppDefinition } from "./apps";
import { errorResponse, json, readJsonBody } from "./http";
import { syncGate } from "./ratelimit";
import type { AppSyncResponse, Env } from "./types";
import * as db from "./db";

const APP_PATH = /^\/v1\/apps\/([^/]+)\/([^/]+)$/;

async function handleSync(request: Request, env: Env, userId: number, app: AppDefinition): Promise<Response> {
    const body = await readJsonBody(request);
    if (!body.ok) return errorResponse(body.error, body.error === "payload_too_large" ? 413 : 400, request, env);

    const parsed = validateAppSync(body.value, app, Date.now());
    if (!parsed) return errorResponse("malformed", 400, request, env);

    const state = await db.commitAppSync(env.DB, userId, app.id, parsed);
    const response: AppSyncResponse = { ...state, rejected: parsed.rejected };
    return json(response, 200, request, env);
}

/** Answers every path under /v1/apps/. Called only with an authenticated session. */
export async function routeApps(
    request: Request,
    env: Env,
    session: db.SessionUser,
    path: string,
    method: string,
): Promise<Response> {
    const match = APP_PATH.exec(path);
    if (!match) return errorResponse("not_found", 404, request, env);
    const [, appId = "", action] = match;

    const app = findApp(appId);
    if (!app) return errorResponse("unknown_app", 404, request, env);

    const route =
        action === "state" && method === "GET"
            ? "state"
            : action === "sync" && method === "POST"
              ? "sync"
              : action === "reset" && method === "POST"
                ? "reset"
                : null;
    if (!route) return errorResponse("not_found", 404, request, env);

    // The same per-account bucket as Git's /v1/sync: one budget per player, whichever app spends it,
    // and far above what a person playing either game uses.
    const gate = await syncGate(env, session.userId);
    if (!gate.ok) {
        return errorResponse("rate_limited", 429, request, env, { "Retry-After": String(gate.retryAfter) });
    }

    if (route === "state") return json(await db.loadAppState(env.DB, session.userId, app.id), 200, request, env);
    if (route === "sync") return handleSync(request, env, session.userId, app);
    return json(await db.resetAppProgress(env.DB, session.userId, app.id), 200, request, env);
}
