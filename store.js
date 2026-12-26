const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const Journal = require("./journal.js");
const Samples = require("./samples.js");

const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "kiln.sqlite");
const MAX_ENTRIES = 500;
const MAX_IMPORT = 200;

const databaseUrl = (process.env.DATABASE_URL || "").trim();
const published = (process.env.CURSOR_APP_ID || "").trim() !== "";

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS journal_meta (
    owner_sub TEXT NOT NULL,
    stage TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (owner_sub, stage, key)
  );
  CREATE TABLE IF NOT EXISTS entries (
    id TEXT NOT NULL,
    owner_sub TEXT NOT NULL,
    stage TEXT NOT NULL,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    built TEXT NOT NULL,
    tools TEXT NOT NULL,
    tags TEXT NOT NULL,
    note TEXT NOT NULL,
    project TEXT NOT NULL,
    status TEXT NOT NULL,
    sample INTEGER NOT NULL,
    i18n TEXT,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (owner_sub, stage, id)
  );
  CREATE INDEX IF NOT EXISTS entries_owner_stage_idx ON entries (owner_sub, stage);
`;

let sqlite = null;
let pgPool = null;
let schemaReady = null;

function sampleEntries() {
  return Samples.build("en").map(function (entry) {
    return Journal.normalizeEntry(entry, entry).entry;
  });
}

function rowToEntry(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    built: row.built,
    tools: JSON.parse(row.tools),
    tags: JSON.parse(row.tags),
    note: row.note,
    project: row.project,
    status: row.status,
    sample: Boolean(Number(row.sample)),
    i18n: row.i18n ? JSON.parse(row.i18n) : null,
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

function openSqlite() {
  if (sqlite) return sqlite;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  sqlite = new DatabaseSync(DB_PATH);
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS journal_meta (
      owner_sub TEXT NOT NULL,
      stage TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      PRIMARY KEY (owner_sub, stage, key)
    );
  `);
  const existing = sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'entries'").get();
  const columns = existing
    ? sqlite.prepare("PRAGMA table_info(entries)").all().map(function (column) {
        return column.name;
      })
    : [];
  if (columns.length && columns.indexOf("owner_sub") === -1) {
    sqlite.exec("ALTER TABLE entries RENAME TO entries_legacy");
    sqlite.exec(`
      CREATE TABLE entries (
        id TEXT NOT NULL,
        owner_sub TEXT NOT NULL,
        stage TEXT NOT NULL,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        built TEXT NOT NULL,
        tools TEXT NOT NULL,
        tags TEXT NOT NULL,
        note TEXT NOT NULL,
        project TEXT NOT NULL,
        status TEXT NOT NULL,
        sample INTEGER NOT NULL,
        i18n TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (owner_sub, stage, id)
      )
    `);
    sqlite.exec(`
      INSERT INTO entries (
        id, owner_sub, stage, title, date, built, tools, tags, note, project, status, sample, i18n, created_at, updated_at
      )
      SELECT id, 'user:dev', 'production', title, date, built, tools, tags, note, project, status, sample, i18n, created_at, updated_at
      FROM entries_legacy
    `);
    sqlite.exec("DROP TABLE entries_legacy");
    sqlite.exec(
      "INSERT OR IGNORE INTO journal_meta (owner_sub, stage, key, value) VALUES ('user:dev', 'production', 'seeded', '1')",
    );
  } else {
    sqlite.exec(SCHEMA_SQL.replace(/BIGINT/g, "INTEGER"));
  }
  sqlite.exec("CREATE INDEX IF NOT EXISTS entries_owner_stage_idx ON entries (owner_sub, stage)");
  return sqlite;
}

function getPool() {
  if (!pgPool) {
    const pg = require("pg");
    pgPool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
  }
  return pgPool;
}

function assertDatabaseReady() {
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building && databaseUrl === "") {
    throw new Error("DATABASE_URL is not set");
  }
}

function toPg(sqlText) {
  let index = 0;
  return sqlText.replace(/\?/g, function () {
    index += 1;
    return "$" + index;
  });
}

async function ensurePostgresSchema() {
  if (schemaReady) return schemaReady;
  schemaReady = getPool()
    .query(SCHEMA_SQL)
    .catch(function (error) {
      schemaReady = null;
      throw error;
    });
  return schemaReady;
}

async function query(sqlText, params) {
  assertDatabaseReady();
  if (databaseUrl !== "") {
    await ensurePostgresSchema();
    const result = await getPool().query(toPg(sqlText), params || []);
    return result.rows;
  }
  const db = openSqlite();
  const statement = db.prepare(sqlText);
  if (/^\s*select/i.test(sqlText)) return statement.all(...(params || []));
  statement.run(...(params || []));
  return [];
}

function scopeOf(identity) {
  return {
    owner: identity.sub,
    stage: identity.stage || (published ? "production" : "local"),
  };
}

async function getMeta(scope, key) {
  const rows = await query(
    "SELECT value FROM journal_meta WHERE owner_sub = ? AND stage = ? AND key = ?",
    [scope.owner, scope.stage, key],
  );
  return rows[0] ? rows[0].value : null;
}

async function setMeta(scope, key, value) {
  await query(
    `INSERT INTO journal_meta (owner_sub, stage, key, value) VALUES (?, ?, ?, ?)
     ON CONFLICT(owner_sub, stage, key) DO UPDATE SET value = excluded.value`,
    [scope.owner, scope.stage, key, value],
  );
}

async function listEntries(scope) {
  const rows = await query("SELECT * FROM entries WHERE owner_sub = ? AND stage = ?", [scope.owner, scope.stage]);
  return rows.map(rowToEntry);
}

async function entryCount(scope) {
  const rows = await query("SELECT COUNT(*) AS n FROM entries WHERE owner_sub = ? AND stage = ?", [
    scope.owner,
    scope.stage,
  ]);
  return Number(rows[0].n);
}

async function writeEntry(scope, entry) {
  await query(
    `INSERT INTO entries (
      id, owner_sub, stage, title, date, built, tools, tags, note, project, status, sample, i18n, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(owner_sub, stage, id) DO UPDATE SET
      title = excluded.title,
      date = excluded.date,
      built = excluded.built,
      tools = excluded.tools,
      tags = excluded.tags,
      note = excluded.note,
      project = excluded.project,
      status = excluded.status,
      sample = excluded.sample,
      i18n = excluded.i18n,
      created_at = excluded.created_at,
      updated_at = excluded.updated_at`,
    [
      entry.id,
      scope.owner,
      scope.stage,
      entry.title,
      entry.date,
      entry.built,
      JSON.stringify(entry.tools || []),
      JSON.stringify(entry.tags || []),
      entry.note || "",
      entry.project || "",
      entry.status || "shipped",
      entry.sample ? 1 : 0,
      entry.i18n ? JSON.stringify(entry.i18n) : null,
      entry.createdAt,
      entry.updatedAt,
    ],
  );
}

async function deleteEntry(scope, id) {
  await query("DELETE FROM entries WHERE owner_sub = ? AND stage = ? AND id = ?", [scope.owner, scope.stage, id]);
}

async function replaceAll(scope, entries) {
  assertDatabaseReady();
  if (databaseUrl !== "") {
    await ensurePostgresSchema();
    const client = await getPool().connect();
    try {
      await client.query("BEGIN");
      await client.query("DELETE FROM entries WHERE owner_sub = $1 AND stage = $2", [scope.owner, scope.stage]);
      for (const entry of entries) {
        await client.query(
          `INSERT INTO entries (
            id, owner_sub, stage, title, date, built, tools, tags, note, project, status, sample, i18n, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [
            entry.id,
            scope.owner,
            scope.stage,
            entry.title,
            entry.date,
            entry.built,
            JSON.stringify(entry.tools || []),
            JSON.stringify(entry.tags || []),
            entry.note || "",
            entry.project || "",
            entry.status || "shipped",
            entry.sample ? 1 : 0,
            entry.i18n ? JSON.stringify(entry.i18n) : null,
            entry.createdAt,
            entry.updatedAt,
          ],
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return;
  }

  const db = openSqlite();
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM entries WHERE owner_sub = ? AND stage = ?").run(scope.owner, scope.stage);
    entries.forEach(function (entry) {
      db.prepare(
        `INSERT INTO entries (
          id, owner_sub, stage, title, date, built, tools, tags, note, project, status, sample, i18n, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        entry.id,
        scope.owner,
        scope.stage,
        entry.title,
        entry.date,
        entry.built,
        JSON.stringify(entry.tools || []),
        JSON.stringify(entry.tags || []),
        entry.note || "",
        entry.project || "",
        entry.status || "shipped",
        entry.sample ? 1 : 0,
        entry.i18n ? JSON.stringify(entry.i18n) : null,
        entry.createdAt,
        entry.updatedAt,
      );
    });
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

async function seedIfNeeded(scope) {
  if ((await getMeta(scope, "seeded")) === "1") return;
  if ((await entryCount(scope)) === 0) {
    await replaceAll(scope, sampleEntries());
  }
  await setMeta(scope, "seeded", "1");
}

async function ensureJournal(identity) {
  const scope = scopeOf(identity);
  await seedIfNeeded(scope);
  return scope;
}

function limitError() {
  const error = new Error("limit");
  return error;
}

module.exports = {
  DB_PATH: DB_PATH,
  MAX_ENTRIES: MAX_ENTRIES,
  MAX_IMPORT: MAX_IMPORT,
  sampleEntries: sampleEntries,
  ensureJournal: ensureJournal,
  listEntries: listEntries,
  entryCount: entryCount,
  writeEntry: writeEntry,
  deleteEntry: deleteEntry,
  replaceAll: replaceAll,
  setMeta: setMeta,
  limitError: limitError,
  usesPostgres: function () {
    return databaseUrl !== "";
  },
};
