const http = require("http");
const fs = require("fs");
const path = require("path");
const Journal = require("./journal.js");
const Store = require("./store.js");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || "0.0.0.0";
const MAX_BODY = 1_000_000;

const STATIC_FILES = {
  "/": "index.html",
  "/index.html": "index.html",
  "/styles.css": "styles.css",
  "/app.js": "app.js",
  "/journal.js": "journal.js",
  "/samples.js": "samples.js",
  "/favicon.svg": "favicon.svg",
  "/og.jpg": "og.jpg",
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
};

let identityModule = null;

async function getIdentity(req) {
  if (!identityModule) identityModule = await import("./cursor/identity.js");
  return identityModule.getIdentity(req);
}

function send(res, status, body, headers) {
  const payload = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(
    status,
    Object.assign(
      {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "private, no-store",
      },
      headers || {},
    ),
  );
  res.end(payload);
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    let size = 0;
    req.on("data", function (chunk) {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too_large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", function () {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

function parseJson(raw) {
  if (!raw) return {};
  return JSON.parse(raw);
}

function normalizeIncoming(input, existing) {
  const result = Journal.normalizeEntry(input, existing);
  if (!result.ok) {
    const error = new Error("invalid");
    error.details = result.errors;
    throw error;
  }
  if (existing) result.entry.createdAt = existing.createdAt;
  return result.entry;
}

async function requirePerson(req, res) {
  const identity = await getIdentity(req);
  if (!identity.verified || identity.kind !== "person") {
    send(res, 401, { error: "unauthorized" });
    return null;
  }
  return identity;
}

async function handleApi(req, res, url) {
  const identity = await requirePerson(req, res);
  if (!identity) return;
  const scope = await Store.ensureJournal(identity);

  if (req.method === "GET" && url.pathname === "/api/entries") {
    send(res, 200, { entries: Journal.sortEntries(await Store.listEntries(scope)) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/export") {
    send(res, 200, Journal.exportPayload(await Store.listEntries(scope)));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/entries") {
    const entry = normalizeIncoming(parseJson(await readBody(req)));
    const entries = await Store.listEntries(scope);
    const exists = entries.some(function (item) {
      return item.id === entry.id;
    });
    if (!exists && entries.length + 1 > Store.MAX_ENTRIES) throw Store.limitError();
    await Store.writeEntry(scope, entry);
    send(res, 201, { entry: entry });
    return;
  }

  const one = url.pathname.match(/^\/api\/entries\/([^/]+)$/);
  if (one && req.method === "PUT") {
    const id = decodeURIComponent(one[1]);
    const existing = (await Store.listEntries(scope)).find(function (entry) {
      return entry.id === id;
    });
    if (!existing) {
      send(res, 404, { error: "not_found" });
      return;
    }
    const entry = normalizeIncoming(parseJson(await readBody(req)), existing);
    await Store.writeEntry(scope, entry);
    send(res, 200, { entry: entry });
    return;
  }

  if (one && req.method === "DELETE") {
    const id = decodeURIComponent(one[1]);
    await Store.deleteEntry(scope, id);
    send(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/import") {
    const imported = Journal.parseImport(parseJson(await readBody(req)));
    if (imported.length > Store.MAX_IMPORT) throw Store.limitError();
    const current = await Store.listEntries(scope);
    const existingIds = new Set(
      current.map(function (entry) {
        return entry.id;
      }),
    );
    const added = imported.filter(function (entry) {
      return !existingIds.has(entry.id);
    }).length;
    if (current.length + added > Store.MAX_ENTRIES) throw Store.limitError();
    for (const entry of imported) await Store.writeEntry(scope, entry);
    send(res, 200, { entries: Journal.sortEntries(await Store.listEntries(scope)), imported: imported.length });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/restore") {
    await Store.replaceAll(scope, Store.sampleEntries());
    await Store.setMeta(scope, "seeded", "1");
    send(res, 200, { entries: Journal.sortEntries(await Store.listEntries(scope)) });
    return;
  }

  send(res, 404, { error: "not_found" });
}

function serveStatic(req, res, url) {
  const file = STATIC_FILES[url.pathname];
  if (!file) {
    send(res, 404, { error: "not_found" });
    return;
  }
  const full = path.join(ROOT, file);
  fs.readFile(full, function (error, data) {
    if (error) {
      send(res, 404, { error: "not_found" });
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer(async function (req, res) {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname.indexOf("/api/") === 0) {
      await handleApi(req, res, url);
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(res, 405, { error: "method" });
      return;
    }
    serveStatic(req, res, url);
  } catch (error) {
    const status =
      error.message === "too_large" || error.message === "limit" ? 413 : error.message === "invalid" ? 400 : 500;
    send(res, status, {
      error: error.message === "invalid" || error.message === "limit" ? error.message : "server_error",
    });
  }
});

server.listen(PORT, HOST, function () {
  console.log("Kiln listening on http://" + HOST + ":" + PORT);
  if (Store.usesPostgres()) console.log("Journal store: Postgres");
  else console.log("SQLite file: " + Store.DB_PATH);
});
