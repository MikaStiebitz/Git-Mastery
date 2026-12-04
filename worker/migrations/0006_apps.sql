-- Progress for the other Mastery apps (SQL Mastery first), under the same accounts.
--
-- Identity stays shared: `users`, `sessions`, `login_attempts` and the role serve every app. Git's
-- tables (`events`, `cursor`, `level_stars`, `minigame_best`) keep meaning Git and are not touched
-- here, so nothing about Git's ledger, leaderboard or classrooms changes. Another app's progress is
-- far simpler than Git's economy (a level is done, with one to three stars), so it gets two
-- generic tables keyed by the app's id instead of a share of the ledger.
--
-- Only adds tables and one column. Nothing is rebuilt: D1 enforces foreign keys and cannot be told
-- not to, so dropping and recreating `users` or `classes` would cascade-delete their child rows.
--
-- `app` has no CHECK on purpose. SQLite cannot change a CHECK without rebuilding the table, which is
-- exactly what must never happen to these tables, so which apps exist is decided by the Worker's
-- registry (`src/apps.ts`), and adding a third app needs no migration at all.

-- One row per level an account has completed in an app. Written when a level is first completed
-- or its stars improve, never otherwise: the upsert in db.ts has a WHERE that makes a non-improving
-- write a no-op, so a client resending what the server already has costs reads, not writes.
--
-- WITHOUT ROWID stores the table in its primary key, so each upsert writes one row instead of a
-- table row plus an index row (D1 bills index writes too). Deleting an account cascades here, for
-- every app at once.
CREATE TABLE app_progress (
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    app          TEXT    NOT NULL,                -- 'sql'; never 'git', whose progress is the ledger
    level_id     TEXT    NOT NULL,                -- 'select-all', an id from the app's catalog
    stars        INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 3),
    completed_at INTEGER NOT NULL,                -- unix seconds of the first completion
    PRIMARY KEY (user_id, app, level_id)
) STRICT, WITHOUT ROWID;

-- Where the player is in an app: a bookmark, not progress. Last write wins, one row per account and
-- app, written only when it moves.
CREATE TABLE app_cursor (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    app        TEXT    NOT NULL,
    level_id   TEXT    NOT NULL,
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY (user_id, app)
) STRICT, WITHOUT ROWID;

-- Which app a class teaches, for classrooms in the other apps. Nothing reads it yet. Every existing
-- class is a Git class, which the constant default says without rewriting a row, and the Worker
-- names its class columns explicitly, so a Worker deployed before this column existed is unaffected.
ALTER TABLE classes ADD COLUMN app TEXT NOT NULL DEFAULT 'git';
