/**
 * Migraciones secuenciales. El índice + 1 se guarda en PRAGMA user_version.
 * Nunca edites una migración ya publicada: añade una nueva al final.
 */
const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

export const MIGRATIONS: string[] = [
  /* 001 — esquema base */ `
  CREATE TABLE users (
    id            INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','editor','moderator','admin')),
    bio           TEXT NOT NULL DEFAULT '',
    banned_at     TEXT,
    created_at    TEXT NOT NULL DEFAULT ${NOW}
  );

  CREATE TABLE sessions (
    id         TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT ${NOW},
    expires_at TEXT NOT NULL
  );
  CREATE INDEX sessions_user ON sessions(user_id);

  CREATE TABLE media (
    id          INTEGER PRIMARY KEY,
    file        TEXT NOT NULL UNIQUE,
    mime        TEXT NOT NULL,
    size        INTEGER NOT NULL,
    width       INTEGER,
    height      INTEGER,
    alt         TEXT NOT NULL,
    credit      TEXT NOT NULL,
    license     TEXT NOT NULL,
    source_url  TEXT,
    uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT ${NOW}
  );

  CREATE TABLE categories (
    id          INTEGER PRIMARY KEY,
    type        TEXT NOT NULL,
    slug        TEXT NOT NULL,
    name        TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position    INTEGER NOT NULL DEFAULT 0,
    UNIQUE (type, slug)
  );

  CREATE TABLE entries (
    id              INTEGER PRIMARY KEY,
    type            TEXT NOT NULL CHECK (type IN ('news','guide','character','vehicle','secret','location')),
    slug            TEXT NOT NULL,
    locale          TEXT NOT NULL DEFAULT 'es',
    title           TEXT NOT NULL,
    kicker          TEXT NOT NULL DEFAULT '',
    excerpt         TEXT NOT NULL DEFAULT '',
    body            TEXT NOT NULL DEFAULT '',
    category_id     INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
    verification    TEXT NOT NULL DEFAULT 'pending' CHECK (verification IN ('confirmed','community','theory','pending')),
    spoiler         TEXT NOT NULL DEFAULT 'none' CHECK (spoiler IN ('none','minor','major')),
    is_demo         INTEGER NOT NULL DEFAULT 0,
    featured        INTEGER NOT NULL DEFAULT 0,
    views           INTEGER NOT NULL DEFAULT 0,
    cover_id        INTEGER REFERENCES media(id) ON DELETE SET NULL,
    data            TEXT NOT NULL DEFAULT '{}',
    sources         TEXT NOT NULL DEFAULT '[]',
    seo_title       TEXT,
    seo_description TEXT,
    author_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    published_at    TEXT,
    created_at      TEXT NOT NULL DEFAULT ${NOW},
    updated_at      TEXT NOT NULL DEFAULT ${NOW},
    UNIQUE (type, slug, locale)
  );
  CREATE INDEX entries_listing ON entries(type, status, published_at DESC);
  CREATE INDEX entries_category ON entries(category_id);

  CREATE VIRTUAL TABLE entries_fts USING fts5(
    title, kicker, excerpt, body,
    content='entries', content_rowid='id',
    tokenize='unicode61 remove_diacritics 2'
  );
  CREATE TRIGGER entries_ai AFTER INSERT ON entries BEGIN
    INSERT INTO entries_fts(rowid, title, kicker, excerpt, body) VALUES (new.id, new.title, new.kicker, new.excerpt, new.body);
  END;
  CREATE TRIGGER entries_ad AFTER DELETE ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, kicker, excerpt, body) VALUES ('delete', old.id, old.title, old.kicker, old.excerpt, old.body);
  END;
  CREATE TRIGGER entries_au AFTER UPDATE OF title, kicker, excerpt, body ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, kicker, excerpt, body) VALUES ('delete', old.id, old.title, old.kicker, old.excerpt, old.body);
    INSERT INTO entries_fts(rowid, title, kicker, excerpt, body) VALUES (new.id, new.title, new.kicker, new.excerpt, new.body);
  END;

  CREATE TABLE marks (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entry_id   INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    kind       TEXT NOT NULL CHECK (kind IN ('favorite','visited','collected','completed')),
    created_at TEXT NOT NULL DEFAULT ${NOW},
    PRIMARY KEY (user_id, entry_id, kind)
  );

  CREATE TABLE checklist_items (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label      TEXT NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX checklist_user ON checklist_items(user_id);

  CREATE TABLE posts (
    id            INTEGER PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind          TEXT NOT NULL CHECK (kind IN ('discovery','theory','question')),
    title         TEXT NOT NULL,
    body          TEXT NOT NULL,
    region        TEXT,
    status        TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible','hidden','removed')),
    score         INTEGER NOT NULL DEFAULT 0,
    comment_count INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL DEFAULT ${NOW},
    updated_at    TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX posts_listing ON posts(status, created_at DESC);

  CREATE TABLE comments (
    id          INTEGER PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL CHECK (target_type IN ('entry','post')),
    target_id   INTEGER NOT NULL,
    body        TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible','hidden','removed')),
    created_at  TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX comments_target ON comments(target_type, target_id, created_at);

  CREATE TABLE votes (
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL CHECK (target_type IN ('post')),
    target_id   INTEGER NOT NULL,
    value       INTEGER NOT NULL CHECK (value IN (-1, 1)),
    PRIMARY KEY (user_id, target_type, target_id)
  );

  CREATE TABLE reports (
    id          INTEGER PRIMARY KEY,
    reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    target_type TEXT NOT NULL CHECK (target_type IN ('post','comment')),
    target_id   INTEGER NOT NULL,
    reason      TEXT NOT NULL CHECK (reason IN ('spam','abuse','spoiler','misinformation','other')),
    details     TEXT NOT NULL DEFAULT '',
    status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
    resolved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT ${NOW},
    resolved_at TEXT,
    UNIQUE (reporter_id, target_type, target_id)
  );
  CREATE INDEX reports_open ON reports(status, created_at);

  CREATE TABLE audit_log (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action     TEXT NOT NULL,
    target     TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );

  CREATE TABLE meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  `,
  /* 002 — cinco niveles de verificación, imagen del registro central */ `
  CREATE TABLE entries_v2 (
    id              INTEGER PRIMARY KEY,
    type            TEXT NOT NULL CHECK (type IN ('news','guide','character','vehicle','secret','location')),
    slug            TEXT NOT NULL,
    locale          TEXT NOT NULL DEFAULT 'es',
    title           TEXT NOT NULL,
    kicker          TEXT NOT NULL DEFAULT '',
    excerpt         TEXT NOT NULL DEFAULT '',
    body            TEXT NOT NULL DEFAULT '',
    category_id     INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
    verification    TEXT NOT NULL DEFAULT 'pending' CHECK (verification IN ('official','ingame','community','theory','pending')),
    spoiler         TEXT NOT NULL DEFAULT 'none' CHECK (spoiler IN ('none','minor','major')),
    is_demo         INTEGER NOT NULL DEFAULT 0,
    featured        INTEGER NOT NULL DEFAULT 0,
    views           INTEGER NOT NULL DEFAULT 0,
    cover_id        INTEGER REFERENCES media(id) ON DELETE SET NULL,
    image_asset     TEXT,
    data            TEXT NOT NULL DEFAULT '{}',
    sources         TEXT NOT NULL DEFAULT '[]',
    seo_title       TEXT,
    seo_description TEXT,
    author_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    published_at    TEXT,
    created_at      TEXT NOT NULL DEFAULT ${NOW},
    updated_at      TEXT NOT NULL DEFAULT ${NOW},
    UNIQUE (type, slug, locale)
  );
  INSERT INTO entries_v2 (id, type, slug, locale, title, kicker, excerpt, body, category_id, status, verification, spoiler,
    is_demo, featured, views, cover_id, image_asset, data, sources, seo_title, seo_description, author_id, published_at, created_at, updated_at)
  SELECT id, type, slug, locale, title, kicker, excerpt, body, category_id, status,
    CASE verification WHEN 'confirmed' THEN 'official' ELSE verification END, spoiler,
    is_demo, featured, views, cover_id, NULL, data, sources, seo_title, seo_description, author_id, published_at, created_at, updated_at
  FROM entries;
  DROP TABLE entries;
  ALTER TABLE entries_v2 RENAME TO entries;
  CREATE INDEX entries_listing ON entries(type, status, published_at DESC);
  CREATE INDEX entries_category ON entries(category_id);
  CREATE TRIGGER entries_ai AFTER INSERT ON entries BEGIN
    INSERT INTO entries_fts(rowid, title, kicker, excerpt, body) VALUES (new.id, new.title, new.kicker, new.excerpt, new.body);
  END;
  CREATE TRIGGER entries_ad AFTER DELETE ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, kicker, excerpt, body) VALUES ('delete', old.id, old.title, old.kicker, old.excerpt, old.body);
  END;
  CREATE TRIGGER entries_au AFTER UPDATE OF title, kicker, excerpt, body ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, kicker, excerpt, body) VALUES ('delete', old.id, old.title, old.kicker, old.excerpt, old.body);
    INSERT INTO entries_fts(rowid, title, kicker, excerpt, body) VALUES (new.id, new.title, new.kicker, new.excerpt, new.body);
  END;
  INSERT INTO entries_fts(entries_fts) VALUES ('rebuild');
  `,
];
