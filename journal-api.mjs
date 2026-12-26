import { createRequire } from "node:module";
import { getIdentity } from "./cursor/identity.js";

const require = createRequire(import.meta.url);
const Journal = require("./journal.js");
const Store = require("./store.js");

const MAX_BODY = 1_000_000;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}

async function viewer(request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind !== "person") {
    return { error: json(401, { error: "unauthorized" }) };
  }
  return { identity: identity };
}

async function readJson(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    const error = new Error("too_large");
    throw error;
  }
  return raw ? JSON.parse(raw) : {};
}

function normalizeIncoming(input, existing) {
  const result = Journal.normalizeEntry(input, existing);
  if (!result.ok) {
    const error = new Error("invalid");
    throw error;
  }
  if (existing) result.entry.createdAt = existing.createdAt;
  return result.entry;
}

function fail(error) {
  if (error.message === "too_large" || error.message === "limit") return json(413, { error: error.message });
  if (error.message === "invalid") return json(400, { error: "invalid" });
  return json(500, { error: "server_error" });
}

export async function listJournal(request) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    return json(200, { entries: Journal.sortEntries(await Store.listEntries(scope)) });
  } catch (error) {
    return fail(error);
  }
}

export async function exportJournal(request) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    return json(200, Journal.exportPayload(await Store.listEntries(scope)));
  } catch (error) {
    return fail(error);
  }
}

export async function createEntry(request) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    const entry = normalizeIncoming(await readJson(request));
    const entries = await Store.listEntries(scope);
    const exists = entries.some(function (item) {
      return item.id === entry.id;
    });
    if (!exists && entries.length + 1 > Store.MAX_ENTRIES) throw Store.limitError();
    await Store.writeEntry(scope, entry);
    return json(201, { entry: entry });
  } catch (error) {
    return fail(error);
  }
}

export async function updateEntry(request, id) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    const existing = (await Store.listEntries(scope)).find(function (entry) {
      return entry.id === id;
    });
    if (!existing) return json(404, { error: "not_found" });
    const entry = normalizeIncoming(await readJson(request), existing);
    await Store.writeEntry(scope, entry);
    return json(200, { entry: entry });
  } catch (error) {
    return fail(error);
  }
}

export async function deleteEntry(request, id) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    await Store.deleteEntry(scope, id);
    return json(200, { ok: true });
  } catch (error) {
    return fail(error);
  }
}

export async function importJournal(request) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    const imported = Journal.parseImport(await readJson(request));
    if (imported.length > Store.MAX_IMPORT) throw Store.limitError();
    const current = await Store.listEntries(scope);
    const existingIds = new Set(current.map(function (entry) {
      return entry.id;
    }));
    const added = imported.filter(function (entry) {
      return !existingIds.has(entry.id);
    }).length;
    if (current.length + added > Store.MAX_ENTRIES) throw Store.limitError();
    for (const entry of imported) await Store.writeEntry(scope, entry);
    return json(200, {
      entries: Journal.sortEntries(await Store.listEntries(scope)),
      imported: imported.length,
    });
  } catch (error) {
    return fail(error);
  }
}

export async function restoreJournal(request) {
  try {
    const auth = await viewer(request);
    if (auth.error) return auth.error;
    const scope = await Store.ensureJournal(auth.identity);
    await Store.replaceAll(scope, Store.sampleEntries());
    await Store.setMeta(scope, "seeded", "1");
    return json(200, { entries: Journal.sortEntries(await Store.listEntries(scope)) });
  } catch (error) {
    return fail(error);
  }
}
