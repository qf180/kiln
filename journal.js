(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.KilnJournal = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const STORAGE_KEY = "kiln.journal.v2";
  const LEGACY_KEY = "kiln.journal.v1";
  const STATUSES = ["shipped", "progress", "blocked"];
  const LIMITS = {
    title: 120,
    built: 2000,
    tools: 240,
    note: 2000,
    project: 60,
    tags: 160,
  };

  function todayISO(now) {
    const date = now instanceof Date ? now : new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function isISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const parts = value.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return (
      date.getFullYear() === parts[0] &&
      date.getMonth() === parts[1] - 1 &&
      date.getDate() === parts[2]
    );
  }

  function clip(value, max) {
    return String(value == null ? "" : value).trim().slice(0, max);
  }

  function parseList(raw, maxItems, maxLen) {
    const source = Array.isArray(raw) ? raw.join(",") : String(raw == null ? "" : raw);
    const seen = new Set();
    const items = [];
    source.split(/[,，]/).forEach(function (part) {
      const name = part.trim().replace(/\s+/g, " ");
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push(name.slice(0, maxLen));
    });
    return items.slice(0, maxItems);
  }

  function parseTools(raw) {
    return parseList(raw, 12, 40);
  }

  function parseTags(raw) {
    return parseList(raw, 8, 32);
  }

  function normalizeStatus(value) {
    return STATUSES.indexOf(value) !== -1 ? value : "shipped";
  }

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "k-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function copyLocale(value) {
    if (!value || typeof value !== "object") return null;
    return {
      title: clip(value.title, LIMITS.title),
      built: clip(value.built, LIMITS.built),
      note: clip(value.note, LIMITS.note),
      project: clip(value.project, LIMITS.project),
    };
  }

  function normalizeEntry(input, existing) {
    const now = Date.now();
    const title = clip(input && input.title, LIMITS.title);
    const built = clip(input && input.built, LIMITS.built);
    const note = clip(input && input.note, LIMITS.note);
    const project = clip(input && input.project, LIMITS.project);
    const date = isISODate(input && input.date) ? input.date : todayISO();
    const tools = parseTools(input && input.tools);
    const tags = parseTags(input && input.tags);
    const status = normalizeStatus(input && input.status);
    const errors = [];
    if (!title) errors.push("title");
    if (!built) errors.push("built");
    if (!isISODate(date)) errors.push("date");
    const sample = Boolean(input && input.sample);
    const i18n =
      sample && input && input.i18n
        ? { en: copyLocale(input.i18n.en), zh: copyLocale(input.i18n.zh) }
        : null;
    return {
      ok: errors.length === 0,
      errors: errors,
      entry: {
        id: existing && existing.id ? existing.id : createId(),
        title: title,
        date: date,
        built: built,
        tools: tools,
        tags: tags,
        note: note,
        project: project,
        status: status,
        sample: sample,
        i18n: i18n,
        createdAt: existing && existing.createdAt ? existing.createdAt : now,
        updatedAt: now,
      },
    };
  }

  function sanitizeStoredEntry(value) {
    if (!value || typeof value !== "object") return null;
    const result = normalizeEntry(value, {
      id: typeof value.id === "string" && value.id ? value.id : createId(),
      createdAt: Number(value.createdAt) || Date.now(),
    });
    if (!result.ok) return null;
    result.entry.updatedAt = Number(value.updatedAt) || result.entry.createdAt;
    return result.entry;
  }

  function parseStore(raw) {
    if (!raw) return { entries: [], recovered: false, missing: true };
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : parsed && parsed.entries;
      if (!Array.isArray(list)) return { entries: [], recovered: true, missing: false };
      const entries = [];
      const seen = new Set();
      list.forEach(function (item) {
        const entry = sanitizeStoredEntry(item);
        if (!entry || seen.has(entry.id)) return;
        seen.add(entry.id);
        entries.push(entry);
      });
      return { entries: entries, recovered: entries.length !== list.length, missing: false };
    } catch (error) {
      return { entries: [], recovered: true, missing: false };
    }
  }

  function serializeStore(entries) {
    return JSON.stringify({
      version: 2,
      savedAt: new Date().toISOString(),
      entries: entries,
    });
  }

  function localized(entry, lang) {
    if (entry && entry.sample && entry.i18n && entry.i18n[lang]) {
      return {
        title: entry.i18n[lang].title || entry.title,
        built: entry.i18n[lang].built || entry.built,
        note: entry.i18n[lang].note || entry.note,
        project: entry.i18n[lang].project || entry.project,
      };
    }
    return {
      title: entry.title,
      built: entry.built,
      note: entry.note,
      project: entry.project,
    };
  }

  function sortEntries(entries) {
    return entries.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }

  function matchesQuery(entry, query, lang) {
    const needle = String(query || "").trim().toLowerCase();
    if (!needle) return true;
    const view = localized(entry, lang || "en");
    const other = entry.sample && entry.i18n ? [entry.i18n.en, entry.i18n.zh] : [];
    const haystack = [view.title, view.built, view.note, view.project, entry.date, entry.status]
      .concat(entry.tools || [])
      .concat(entry.tags || [])
      .concat(
        other.reduce(function (list, copy) {
          if (!copy) return list;
          return list.concat([copy.title, copy.built, copy.note, copy.project]);
        }, [])
      )
      .join("\n")
      .toLowerCase();
    return haystack.indexOf(needle) !== -1;
  }

  function matchesTool(entry, tool) {
    if (!tool) return true;
    const needle = String(tool).toLowerCase();
    return (entry.tools || []).some(function (name) {
      return name.toLowerCase() === needle;
    });
  }

  function matchesStatus(entry, status) {
    if (!status) return true;
    return entry.status === status;
  }

  function matchesProject(entry, project, lang) {
    if (!project) return true;
    const view = localized(entry, lang || "en");
    return String(view.project || "").toLowerCase() === String(project).toLowerCase();
  }

  function filterEntries(entries, options) {
    const query = options && options.query;
    const tool = options && options.tool;
    const status = options && options.status;
    const project = options && options.project;
    const lang = options && options.lang;
    return sortEntries(entries).filter(function (entry) {
      return (
        matchesQuery(entry, query, lang) &&
        matchesTool(entry, tool) &&
        matchesStatus(entry, status) &&
        matchesProject(entry, project, lang)
      );
    });
  }

  function collectNamed(entries, field) {
    const counts = new Map();
    entries.forEach(function (entry) {
      (entry[field] || []).forEach(function (name) {
        const key = name.toLowerCase();
        const current = counts.get(key);
        if (current) current.count += 1;
        else counts.set(key, { name: name, count: 1 });
      });
    });
    return Array.from(counts.values()).sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  }

  function collectTools(entries) {
    return collectNamed(entries, "tools");
  }

  function collectProjects(entries, lang) {
    const counts = new Map();
    entries.forEach(function (entry) {
      const name = localized(entry, lang || "en").project;
      if (!name) return;
      const key = name.toLowerCase();
      const current = counts.get(key);
      if (current) current.count += 1;
      else counts.set(key, { name: name, count: 1 });
    });
    return Array.from(counts.values()).sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  }

  function monthKey(iso) {
    return iso.slice(0, 7);
  }

  function groupByMonth(entries) {
    const groups = [];
    const index = new Map();
    sortEntries(entries).forEach(function (entry) {
      const key = monthKey(entry.date);
      if (!index.has(key)) {
        const group = { key: key, entries: [] };
        index.set(key, group);
        groups.push(group);
      }
      index.get(key).entries.push(entry);
    });
    return groups;
  }

  function addDays(iso, delta) {
    const parts = iso.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2] + delta);
    return todayISO(date);
  }

  function startOfWeek(iso) {
    const parts = iso.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    const day = date.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    return addDays(iso, offset);
  }

  function activityStats(entries, today) {
    const now = isISODate(today) ? today : todayISO();
    const dates = {};
    const statusCounts = { shipped: 0, progress: 0, blocked: 0 };
    entries.forEach(function (entry) {
      dates[entry.date] = (dates[entry.date] || 0) + 1;
      statusCounts[normalizeStatus(entry.status)] += 1;
    });
    const uniqueDates = Object.keys(dates).sort();
    let streak = 0;
    if (uniqueDates.length) {
      let cursor = uniqueDates[uniqueDates.length - 1];
      while (dates[cursor]) {
        streak += 1;
        cursor = addDays(cursor, -1);
      }
    }
    const weekStart = startOfWeek(now);
    const weekEnd = addDays(weekStart, 6);
    const thisWeek = entries.filter(function (entry) {
      return entry.date >= weekStart && entry.date <= weekEnd;
    }).length;
    const weeks = [];
    let cursor = startOfWeek(addDays(now, -7 * 9));
    for (let i = 0; i < 10; i += 1) {
      const start = cursor;
      const end = addDays(start, 6);
      const count = entries.filter(function (entry) {
        return entry.date >= start && entry.date <= end;
      }).length;
      weeks.push({ start: start, end: end, count: count });
      cursor = addDays(cursor, 7);
    }
    return {
      total: entries.length,
      tools: collectTools(entries).length,
      shipped: statusCounts.shipped,
      progress: statusCounts.progress,
      blocked: statusCounts.blocked,
      streak: streak,
      thisWeek: thisWeek,
      weeks: weeks,
      sampleCount: entries.filter(function (entry) {
        return entry.sample;
      }).length,
    };
  }

  function upsertEntry(entries, entry) {
    const next = entries.filter(function (item) {
      return item.id !== entry.id;
    });
    next.push(entry);
    return next;
  }

  function removeEntry(entries, id) {
    return entries.filter(function (item) {
      return item.id !== id;
    });
  }

  function mergeImported(existing, imported) {
    const map = new Map();
    existing.forEach(function (entry) {
      map.set(entry.id, entry);
    });
    imported.forEach(function (entry) {
      map.set(entry.id, entry);
    });
    return Array.from(map.values());
  }

  function exportPayload(entries) {
    return {
      app: "kiln",
      version: 2,
      exportedAt: new Date().toISOString(),
      entries: sortEntries(entries),
    };
  }

  function parseImport(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    const list = Array.isArray(parsed) ? parsed : parsed && parsed.entries;
    if (!Array.isArray(list)) {
      throw new Error("invalid");
    }
    const entries = [];
    const seen = new Set();
    list.forEach(function (item) {
      const entry = sanitizeStoredEntry(item);
      if (!entry || seen.has(entry.id)) return;
      seen.add(entry.id);
      entries.push(entry);
    });
    if (!entries.length && list.length) {
      throw new Error("invalid");
    }
    return entries;
  }

  function hasSample(entries) {
    return entries.some(function (entry) {
      return entry.sample;
    });
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    LEGACY_KEY: LEGACY_KEY,
    STATUSES: STATUSES,
    LIMITS: LIMITS,
    todayISO: todayISO,
    isISODate: isISODate,
    parseTools: parseTools,
    parseTags: parseTags,
    normalizeEntry: normalizeEntry,
    parseStore: parseStore,
    serializeStore: serializeStore,
    localized: localized,
    sortEntries: sortEntries,
    filterEntries: filterEntries,
    collectTools: collectTools,
    collectProjects: collectProjects,
    groupByMonth: groupByMonth,
    activityStats: activityStats,
    upsertEntry: upsertEntry,
    removeEntry: removeEntry,
    mergeImported: mergeImported,
    exportPayload: exportPayload,
    parseImport: parseImport,
    hasSample: hasSample,
  };
});
