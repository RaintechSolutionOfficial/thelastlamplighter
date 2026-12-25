-- The Last Lamplighter — relational mirror of the Firestore layout.
--
-- Firebase is a document database (NoSQL): there are no SQL tables to create there.
-- This file is the same data shaped as ordinary tables with keys and indexes, kept
-- as the reference for what lives where, and ready if the game ever moves to a
-- SQL server (Postgres/MySQL/SQLite all accept this dialect).
--
-- Live collections today (project thelastlamplighter-butter, database (default), nam5):
--   users/{uid}   one cloud save per player          -> players + cloud_saves
--   scores/{uid}  one best-night row per player      -> scores
--
-- Deploy the real thing with the Firebase CLI:
--   firebase deploy --only firestore:rules,firestore:indexes

CREATE TABLE players (
    uid         TEXT PRIMARY KEY,          -- Firebase Auth user id
    email       TEXT NOT NULL,
    name        TEXT NOT NULL DEFAULT '',  -- Google profile name, editable in game (max 16 chars)
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cloud_saves (
    uid  TEXT PRIMARY KEY REFERENCES players(uid) ON DELETE CASCADE,
    save JSONB NOT NULL,                   -- the whole game save as JSON (src/services/save.ts)
    at   BIGINT NOT NULL,                  -- save timestamp (ms); newer wins choices when merging
    CHECK (jsonb_typeof(save) = 'object')
);

CREATE TABLE scores (
    uid   TEXT PRIMARY KEY REFERENCES players(uid) ON DELETE CASCADE,
    name  TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 16),
    pts   INTEGER NOT NULL CHECK (pts >= 0 AND pts < 1000000000),
    t     INTEGER NOT NULL CHECK (t >= 0),          -- seconds survived that night
    lv    INTEGER NOT NULL DEFAULT 1 CHECK (lv >= 1),
    kills INTEGER NOT NULL DEFAULT 0 CHECK (kills >= 0),
    hero  TEXT NOT NULL,                            -- hero id, e.g. 'wren'
    map   TEXT NOT NULL,                            -- map id, e.g. 'marsh'
    won   BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The shared board: best night first. (Firestore equivalent: orderBy pts desc, limit 50.)
CREATE INDEX scores_pts_desc ON scores (pts DESC);
CREATE INDEX scores_updated_at ON scores (updated_at DESC);
CREATE INDEX cloud_saves_at ON cloud_saves (at DESC);

-- Your rank on the board, even outside the top 50:
-- SELECT COUNT(*) + 1 AS rank FROM scores WHERE pts > (SELECT pts FROM scores WHERE uid = $1);

-- The board itself:
-- SELECT name, pts, t, lv, kills, hero, map, won FROM scores ORDER BY pts DESC LIMIT 50;

-- One row per player for the save document:
-- SELECT p.uid, p.email, p.name, s.save, s.at
-- FROM players p LEFT JOIN cloud_saves s ON s.uid = p.uid;
