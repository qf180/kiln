const assert = require("assert");
const J = require("./journal.js");
const Samples = require("./samples.js");

function entry(overrides) {
  return J.normalizeEntry(
    Object.assign(
      {
        title: "Ship the journal",
        date: "2026-12-26",
        built: "A local build log",
        tools: "Cursor, Grok",
        tags: "journal, search",
        project: "Kiln",
        status: "shipped",
        note: "Kept it small",
      },
      overrides || {}
    )
  ).entry;
}

assert.deepStrictEqual(J.parseTools("Cursor, Grok，cursor,  "), ["Cursor", "Grok"]);
assert.strictEqual(J.isISODate("2026-12-26"), true);
assert.strictEqual(J.isISODate("2026-02-31"), false);

const missing = J.normalizeEntry({ title: "", built: "", date: "nope" });
assert.strictEqual(missing.ok, false);
assert.deepStrictEqual(missing.errors, ["title", "built"]);

const first = entry();
const second = entry({
  title: "Filter by tool",
  date: "2026-12-20",
  built: "Chip filters",
  tools: "Grok",
  note: "Search notes too",
  status: "progress",
  project: "Harbor",
});

const filtered = J.filterEntries([first, second], { query: "notes", tool: "grok" });
assert.strictEqual(filtered.length, 1);
assert.strictEqual(filtered[0].title, "Filter by tool");

const byStatus = J.filterEntries([first, second], { status: "progress" });
assert.strictEqual(byStatus.length, 1);

const tools = J.collectTools([first, second]);
assert.strictEqual(tools[0].name, "Grok");
assert.strictEqual(tools[0].count, 2);

const stored = J.parseStore(J.serializeStore([first, second]));
assert.strictEqual(stored.entries.length, 2);
assert.strictEqual(stored.recovered, false);

const broken = J.parseStore("{not json");
assert.strictEqual(broken.entries.length, 0);
assert.strictEqual(broken.recovered, true);

const imported = J.parseImport(JSON.stringify(J.exportPayload([first])));
assert.strictEqual(imported[0].title, "Ship the journal");

const merged = J.mergeImported([first], [second, Object.assign({}, first, { title: "Renamed" })]);
assert.strictEqual(merged.length, 2);
assert.strictEqual(
  merged.find(function (item) {
    return item.id === first.id;
  }).title,
  "Renamed"
);

assert.throws(function () {
  J.parseImport("{\"nope\":true}");
});

const samples = Samples.build("en");
assert.ok(samples.length >= 12 && samples.length <= 18);
assert.ok(samples.every(function (item) { return item.sample && item.i18n.zh.title; }));
assert.ok(samples.some(function (item) { return item.date.indexOf("2026-10") === 0; }));
assert.ok(samples.some(function (item) { return item.date.indexOf("2026-12") === 0; }));

const zhView = J.localized(samples[0], "zh");
assert.notStrictEqual(zhView.title, samples[0].i18n.en.title);

const groups = J.groupByMonth(samples);
assert.ok(groups.length >= 3);

const stats = J.activityStats(samples, "2026-12-26");
assert.strictEqual(stats.total, samples.length);
assert.ok(stats.tools >= 4);
assert.ok(stats.weeks.length === 10);
assert.ok(stats.shipped > 0);
assert.ok(stats.blocked > 0);

const zhSearch = J.filterEntries(samples, { query: "静时", lang: "zh" });
assert.ok(zhSearch.length >= 1);

console.log("journal tests passed");
