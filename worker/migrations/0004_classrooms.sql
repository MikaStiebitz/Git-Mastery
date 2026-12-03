-- Classrooms: teachers set a list of levels, students join with a code, the teacher sees how far
-- each student got.
--
-- Nothing here is priced and nothing here touches the ledger. Progress is not copied into a class:
-- the teacher's dashboard reads the students' own `events` and `level_stars` rows, filtered to the
-- class's levels, so a level cleared costs exactly the writes it always cost and a class adds no
-- written rows to playing at all. What a class writes is its own settings and one row per member.

-- What an account is for, stated at registration. Existing accounts were all players, so they
-- become students. A teacher is still a player (their own progress syncs as before); the role only
-- decides who may create classes and who may join them. Written at registration and when the
-- player switches it, never otherwise.
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher'));

CREATE TABLE classes (
    -- Never secret: it appears in the teacher's URLs. Joining goes through the code, and every
    -- read by id is checked against the caller's ownership or membership, so guessing an id
    -- reveals nothing.
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Deleting a teacher's account deletes their classes, and through them every membership.
    owner_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        TEXT    NOT NULL,
    -- Eight characters from a 31-letter alphabet without I, L, O, 0 or 1. Random, never derived
    -- from the id, so one code says nothing about another.
    code        TEXT    NOT NULL,
    note        TEXT    NOT NULL DEFAULT '',
    levels      TEXT    NOT NULL DEFAULT '[]',   -- JSON array of level refs, in order
    sequential  INTEGER NOT NULL DEFAULT 0,
    join_open   INTEGER NOT NULL DEFAULT 1,
    due_at      INTEGER NOT NULL DEFAULT 0,      -- unix seconds, 0 = no deadline
    -- How the commit graph behaves while a student plays this class's levels: shown at all, and
    -- whether clicking and dragging on it runs commands. Both on by default, which is how the game
    -- plays outside a class; a teacher who wants the commands typed turns interaction off and keeps
    -- the graph as a picture. Read by the student's own browser, never enforced here: the levels
    -- stay open to anyone outside the class. Part of the class row, so they cost no extra writes.
    graph_visible     INTEGER NOT NULL DEFAULT 1,
    graph_interactive INTEGER NOT NULL DEFAULT 1,
    created_at  INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at  INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

-- Joining looks a class up by its code, and two classes must never share one. Costs a written row
-- per class created and per code regenerated, both rare.
CREATE UNIQUE INDEX classes_code_uq ON classes (code);

-- The teacher's list of classes, and the per-teacher class cap, which counts through this index
-- instead of scanning every class. One written row per class created.
CREATE INDEX classes_owner_idx ON classes (owner_id);

-- Who is in which class. One row per student per class, written once when they join.
--
-- The primary key leads with class_id, which is the dashboard's access path: a class's members,
-- and the member cap's count, are a range of this key rather than a scan.
CREATE TABLE class_members (
    class_id   INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at  INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY (class_id, user_id)
) STRICT;

-- The other direction: a student's list of classes, and the per-student class cap. Also what lets
-- deleting an account cascade to its memberships without a scan of this table. One extra written
-- row per join, which happens once per student per class.
CREATE INDEX class_members_user_idx ON class_members (user_id);
