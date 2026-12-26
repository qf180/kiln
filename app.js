(function () {
  const J = window.KilnJournal;
  const Samples = window.KilnSamples;
  const LANG_KEY = "kiln.lang";

  const I18N = {
    en: {
      skip: "Skip to journal",
      eyebrow: "Private build journal",
      title: "Kiln",
      newEntry: "New entry",
      editEntry: "Edit entry",
      cancel: "Cancel",
      fieldTitle: "Title",
      fieldDate: "Date",
      fieldStatus: "Status",
      fieldProject: "Project",
      fieldBuilt: "What you built",
      fieldTools: "Tools used",
      toolsPlaceholder: "Cursor, Grok, a terminal…",
      fieldTags: "Tags",
      tagsPlaceholder: "notes, design, storage",
      fieldNote: "Short note",
      save: "Save entry",
      update: "Update entry",
      activity: "Activity",
      weekly: "Weekly activity",
      journal: "Journal",
      search: "Search",
      searchPlaceholder: "Search title, work, tools, projects, or notes",
      export: "Export JSON",
      import: "Import JSON",
      restore: "Restore sample journal",
      emptyTitle: "Nothing recorded yet",
      emptyBody: "Write the first thing you built, or restore the sample journal.",
      noMatchTitle: "No matching entries",
      noMatchBody: "Try another search, or clear the filters.",
      deleteTitle: "Delete this entry?",
      restoreTitle: "Restore the sample journal?",
      delete: "Delete",
      restoreConfirm: "Restore",
      edit: "Edit",
      open: "Open",
      close: "Close",
      allTools: "All tools",
      allProjects: "All projects",
      allStatuses: "All statuses",
      statusShipped: "Shipped",
      statusProgress: "In progress",
      statusBlocked: "Blocked",
      sampleData: "Sample data",
      sampleBanner: "Sample data — a lived-in example journal, not a verified personal history.",
      statEntries: "Entries",
      statTools: "Tools",
      statShipped: "Shipped",
      statProgress: "In progress",
      statBlocked: "Blocked",
      statStreak: "Day streak",
      countOne: "1 entry",
      countMany: "{n} entries",
      countFiltered: "{shown} of {total}",
      monthCount: "{n} entries",
      needTitle: "Add a title.",
      needBuilt: "Say what you built.",
      needDate: "Pick a valid date.",
      saved: "Entry saved.",
      updated: "Entry updated.",
      deleted: "Entry deleted.",
      exported: "Journal exported.",
      imported: "Imported {n} entries.",
      importFailed: "That file is not a Kiln journal.",
      restored: "Sample journal restored.",
      recovered: "Some saved data could not be read, so Kiln started from what it could recover.",
      storageFailed: "The journal server could not save this change.",
      confirmDelete: "“{title}” will be removed from the journal.",
      confirmRestore: "This replaces the current journal with the sample set.",
      pageTitle: "Kiln — Build journal",
      weekLabel: "{n}",
    },
    zh: {
      skip: "跳到日志",
      eyebrow: "私人建造日志",
      title: "窑记",
      newEntry: "新记录",
      editEntry: "编辑记录",
      cancel: "取消",
      fieldTitle: "标题",
      fieldDate: "日期",
      fieldStatus: "状态",
      fieldProject: "项目",
      fieldBuilt: "做成了什么",
      fieldTools: "用过的工具",
      toolsPlaceholder: "Cursor、Grok、终端…",
      fieldTags: "标签",
      tagsPlaceholder: "笔记、设计、存储",
      fieldNote: "短备注",
      save: "保存记录",
      update: "更新记录",
      activity: "动态",
      weekly: "每周活动",
      journal: "日志",
      search: "搜索",
      searchPlaceholder: "搜索标题、成果、工具、项目或备注",
      export: "导出 JSON",
      import: "导入 JSON",
      restore: "恢复示例日志",
      emptyTitle: "还没有记录",
      emptyBody: "写下你做成的第一件事，或恢复示例日志。",
      noMatchTitle: "没有匹配的记录",
      noMatchBody: "换个搜索词，或清掉筛选。",
      deleteTitle: "删除这条记录？",
      restoreTitle: "恢复示例日志？",
      delete: "删除",
      restoreConfirm: "恢复",
      edit: "编辑",
      open: "打开",
      close: "关闭",
      allTools: "全部工具",
      allProjects: "全部项目",
      allStatuses: "全部状态",
      statusShipped: "已发布",
      statusProgress: "进行中",
      statusBlocked: "受阻",
      sampleData: "示例数据",
      sampleBanner: "示例数据 — 一份写满的示例日志，不是经过核实的个人经历。",
      statEntries: "记录",
      statTools: "工具",
      statShipped: "已发布",
      statProgress: "进行中",
      statBlocked: "受阻",
      statStreak: "连续天数",
      countOne: "1 条记录",
      countMany: "{n} 条记录",
      countFiltered: "{shown} / {total}",
      monthCount: "{n} 条",
      needTitle: "请填写标题。",
      needBuilt: "请写下做成了什么。",
      needDate: "请选择有效日期。",
      saved: "记录已保存。",
      updated: "记录已更新。",
      deleted: "记录已删除。",
      exported: "日志已导出。",
      imported: "已导入 {n} 条记录。",
      importFailed: "这个文件不是窑记日志。",
      restored: "示例日志已恢复。",
      recovered: "部分已存数据无法读取，窑记已尽量恢复可用内容。",
      storageFailed: "日志服务器没能保存这次更改。",
      confirmDelete: "“{title}” 会从日志里移除。",
      confirmRestore: "这会用示例集替换当前日志。",
      pageTitle: "窑记 — 建造日志",
      weekLabel: "{n}",
    },
  };

  const state = {
    lang: "en",
    entries: [],
    query: "",
    tool: "",
    status: "",
    project: "",
    editingId: null,
    detailId: null,
    pendingDeleteId: null,
    pendingRestore: false,
    storageOk: true,
    banner: null,
    formErrorKey: null,
  };

  const els = {
    banner: document.getElementById("banner"),
    sampleBanner: document.getElementById("sample-banner"),
    sampleFlag: document.getElementById("sample-flag"),
    stats: document.getElementById("stats"),
    weekBars: document.getElementById("week-bars"),
    form: document.getElementById("entry-form"),
    composer: document.getElementById("composer-dialog"),
    composerHeading: document.getElementById("composer-heading"),
    cancelEdit: document.getElementById("cancel-edit"),
    saveBtn: document.getElementById("save-btn"),
    formError: document.getElementById("form-error"),
    id: document.getElementById("entry-id"),
    title: document.getElementById("field-title"),
    date: document.getElementById("field-date"),
    status: document.getElementById("field-status"),
    project: document.getElementById("field-project"),
    built: document.getElementById("field-built"),
    tools: document.getElementById("field-tools"),
    tags: document.getElementById("field-tags"),
    note: document.getElementById("field-note"),
    search: document.getElementById("search"),
    statusFilters: document.getElementById("status-filters"),
    projectFilters: document.getElementById("project-filters"),
    toolFilters: document.getElementById("tool-filters"),
    groups: document.getElementById("entry-groups"),
    empty: document.getElementById("empty"),
    noMatch: document.getElementById("no-match"),
    count: document.getElementById("count"),
    newBtn: document.getElementById("new-btn"),
    exportBtn: document.getElementById("export-btn"),
    importBtn: document.getElementById("import-btn"),
    restoreBtn: document.getElementById("restore-btn"),
    importFile: document.getElementById("import-file"),
    detail: document.getElementById("detail-dialog"),
    detailBody: document.getElementById("detail-body"),
    dialog: document.getElementById("confirm-dialog"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmCopy: document.getElementById("confirm-copy"),
    confirmAction: document.getElementById("confirm-action"),
  };

  function t(key, vars) {
    let text = (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.replace("{" + name + "}", String(vars[name]));
      });
    }
    return text;
  }

  function statusLabel(status) {
    if (status === "progress") return t("statusProgress");
    if (status === "blocked") return t("statusBlocked");
    return t("statusShipped");
  }

  function detectLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "zh" || saved === "en") return saved;
    } catch (error) {
      /* ignore */
    }
    return (navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }

  function showBanner(key, vars) {
    state.banner = key ? { key: key, vars: vars || null } : null;
    renderBanner();
  }

  function renderBanner() {
    if (!state.banner) {
      els.banner.hidden = true;
      els.banner.textContent = "";
      return;
    }
    els.banner.hidden = false;
    els.banner.textContent = t(state.banner.key, state.banner.vars);
  }

  function formErrorKey(errors) {
    if (errors.indexOf("title") !== -1) return "needTitle";
    if (errors.indexOf("built") !== -1) return "needBuilt";
    return "needDate";
  }

  function renderFormError() {
    if (!state.formErrorKey) {
      els.formError.hidden = true;
      els.formError.textContent = "";
      return;
    }
    els.formError.hidden = false;
    els.formError.textContent = t(state.formErrorKey);
  }

  function readForm() {
    return {
      title: els.title.value,
      date: els.date.value,
      status: els.status.value,
      project: els.project.value,
      built: els.built.value,
      tools: els.tools.value,
      tags: els.tags.value,
      note: els.note.value,
      sample: false,
    };
  }

  function refreshFormError() {
    if (!state.formErrorKey) return;
    const existing = state.entries.find(function (entry) {
      return entry.id === state.editingId;
    });
    const result = J.normalizeEntry(readForm(), existing);
    state.formErrorKey = result.ok ? null : formErrorKey(result.errors);
    renderFormError();
  }

  async function api(path, options) {
    const response = await fetch(path, options);
    const data = await response.json().catch(function () {
      return {};
    });
    if (!response.ok) {
      const error = new Error(data.error || "server_error");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function load() {
    try {
      const data = await api("/api/entries");
      state.entries = (data.entries || []).map(function (entry) {
        return J.normalizeEntry(entry, entry).entry;
      });
      state.storageOk = true;
    } catch (error) {
      state.storageOk = false;
      state.entries = [];
      showBanner("storageFailed");
    }
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (node) {
      node.setAttribute("placeholder", t(node.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === state.lang ? "true" : "false");
    });
    els.composerHeading.textContent = state.editingId ? t("editEntry") : t("newEntry");
    els.saveBtn.textContent = state.editingId ? t("update") : t("save");
    renderBanner();
    renderFormError();
  }

  function setLang(lang) {
    state.lang = lang === "zh" ? "zh" : "en";
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch (error) {
      /* ignore */
    }
    applyI18n();
    render();
  }

  function resetForm() {
    state.editingId = null;
    els.form.reset();
    els.id.value = "";
    els.date.value = J.todayISO();
    els.status.value = "shipped";
    state.formErrorKey = null;
    renderFormError();
    applyI18n();
  }

  function openComposer(entry) {
    resetForm();
    if (entry) fillForm(entry);
    if (typeof els.composer.showModal === "function") els.composer.showModal();
    els.title.focus();
  }

  function closeComposer() {
    resetForm();
    if (els.composer.open) els.composer.close();
  }

  function fillForm(entry) {
    const view = J.localized(entry, state.lang);
    state.editingId = entry.id;
    els.id.value = entry.id;
    els.title.value = view.title;
    els.date.value = entry.date;
    els.status.value = entry.status || "shipped";
    els.project.value = view.project || "";
    els.built.value = view.built;
    els.tools.value = (entry.tools || []).join(", ");
    els.tags.value = (entry.tags || []).join(", ");
    els.note.value = view.note || "";
    state.formErrorKey = null;
    renderFormError();
    applyI18n();
  }

  function formatDate(iso) {
    const parts = iso.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return new Intl.DateTimeFormat(state.lang === "zh" ? "zh-CN" : "en", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  }

  function formatMonth(key) {
    const parts = key.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, 1);
    return new Intl.DateTimeFormat(state.lang === "zh" ? "zh-CN" : "en", {
      year: "numeric",
      month: "long",
    }).format(date);
  }

  function addChip(parent, label, pressed, onClick) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = label;
    chip.setAttribute("aria-pressed", pressed ? "true" : "false");
    chip.addEventListener("click", onClick);
    parent.appendChild(chip);
  }

  function renderFilters() {
    els.statusFilters.replaceChildren();
    addChip(els.statusFilters, t("allStatuses"), !state.status, function () {
      state.status = "";
      render();
    });
    J.STATUSES.forEach(function (status) {
      addChip(els.statusFilters, statusLabel(status), state.status === status, function () {
        state.status = state.status === status ? "" : status;
        render();
      });
    });

    els.projectFilters.replaceChildren();
    const projects = J.collectProjects(state.entries, state.lang);
    if (projects.length) {
      addChip(els.projectFilters, t("allProjects"), !state.project, function () {
        state.project = "";
        render();
      });
      projects.forEach(function (project) {
        addChip(
          els.projectFilters,
          project.name + " · " + project.count,
          state.project.toLowerCase() === project.name.toLowerCase(),
          function () {
            state.project = state.project.toLowerCase() === project.name.toLowerCase() ? "" : project.name;
            render();
          }
        );
      });
    }

    els.toolFilters.replaceChildren();
    const tools = J.collectTools(state.entries);
    if (!tools.length) return;
    addChip(els.toolFilters, t("allTools"), !state.tool, function () {
      state.tool = "";
      render();
    });
    tools.forEach(function (tool) {
      addChip(
        els.toolFilters,
        tool.name + " · " + tool.count,
        state.tool.toLowerCase() === tool.name.toLowerCase(),
        function () {
          state.tool = state.tool.toLowerCase() === tool.name.toLowerCase() ? "" : tool.name;
          render();
        }
      );
    });
  }

  function renderSummary() {
    const stats = J.activityStats(state.entries, J.todayISO());
    const cards = [
      ["statEntries", stats.total],
      ["statTools", stats.tools],
      ["statShipped", stats.shipped],
      ["statProgress", stats.progress],
      ["statBlocked", stats.blocked],
      ["statStreak", stats.streak],
    ];
    els.stats.replaceChildren();
    cards.forEach(function (pair) {
      const card = document.createElement("article");
      card.className = "card stat";
      const value = document.createElement("strong");
      value.textContent = String(pair[1]);
      const label = document.createElement("span");
      label.textContent = t(pair[0]);
      card.append(value, label);
      els.stats.appendChild(card);
    });

    const max = Math.max.apply(
      null,
      stats.weeks.map(function (week) {
        return week.count;
      }).concat([1])
    );
    els.weekBars.replaceChildren();
    stats.weeks.forEach(function (week) {
      const col = document.createElement("div");
      col.className = "week";
      const bar = document.createElement("div");
      bar.className = "week-bar";
      bar.style.height = Math.max(6, Math.round((week.count / max) * 64)) + "px";
      bar.title = week.start + " · " + week.count;
      const label = document.createElement("small");
      label.textContent = t("weekLabel", { n: week.count });
      col.append(bar, label);
      els.weekBars.appendChild(col);
    });

    const showingSample = J.hasSample(state.entries);
    els.sampleBanner.hidden = !showingSample;
    els.sampleBanner.textContent = showingSample ? t("sampleBanner") : "";
    els.sampleFlag.hidden = !showingSample;
  }

  function marksFor(entry) {
    const marks = document.createElement("div");
    marks.className = "marks";
    const status = document.createElement("span");
    status.className = "status status-" + (entry.status || "shipped");
    status.textContent = statusLabel(entry.status);
    marks.appendChild(status);
    if (entry.sample) {
      const sample = document.createElement("span");
      sample.className = "sample-chip";
      sample.textContent = t("sampleData");
      marks.appendChild(sample);
    }
    const view = J.localized(entry, state.lang);
    if (view.project) {
      const project = document.createElement("span");
      project.className = "tag";
      project.textContent = view.project;
      marks.appendChild(project);
    }
    return marks;
  }

  function openDetail(entry) {
    state.detailId = entry.id;
    const view = J.localized(entry, state.lang);
    els.detailBody.replaceChildren();

    const head = document.createElement("div");
    head.className = "section-head";
    const title = document.createElement("h2");
    title.textContent = view.title;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "text-btn";
    close.textContent = t("close");
    close.addEventListener("click", function () {
      els.detail.close();
    });
    head.append(title, close);

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = formatDate(entry.date);

    const built = document.createElement("p");
    built.className = "detail-copy";
    built.textContent = view.built;

    els.detailBody.append(head, meta, marksFor(entry), built);

    if (entry.tools && entry.tools.length) {
      const tools = document.createElement("div");
      tools.className = "tools";
      entry.tools.forEach(function (name) {
        const tag = document.createElement("span");
        tag.className = "tool";
        tag.textContent = name;
        tools.appendChild(tag);
      });
      els.detailBody.appendChild(tools);
    }

    if (entry.tags && entry.tags.length) {
      const tags = document.createElement("div");
      tags.className = "tags";
      entry.tags.forEach(function (name) {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = name;
        tags.appendChild(tag);
      });
      els.detailBody.appendChild(tags);
    }

    if (view.note) {
      const note = document.createElement("p");
      note.className = "note";
      note.textContent = view.note;
      els.detailBody.appendChild(note);
    }

    const actions = document.createElement("div");
    actions.className = "detail-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "ghost";
    edit.textContent = t("edit");
    edit.addEventListener("click", function () {
      els.detail.close();
      openComposer(entry);
    });
    const del = document.createElement("button");
    del.type = "button";
    del.className = "danger";
    del.textContent = t("delete");
    del.addEventListener("click", function () {
      els.detail.close();
      askDelete(entry);
    });
    actions.append(edit, del);
    els.detailBody.appendChild(actions);

    if (!els.detail.open && typeof els.detail.showModal === "function") els.detail.showModal();
  }

  function renderGroups(visible) {
    els.groups.replaceChildren();
    J.groupByMonth(visible).forEach(function (group) {
      const section = document.createElement("section");
      const head = document.createElement("div");
      head.className = "month-head";
      const title = document.createElement("h3");
      title.textContent = formatMonth(group.key);
      const count = document.createElement("p");
      count.className = "count";
      count.textContent = t("monthCount", { n: group.entries.length });
      head.append(title, count);

      const list = document.createElement("ol");
      list.className = "entries";
      group.entries.forEach(function (entry) {
        const view = J.localized(entry, state.lang);
        const item = document.createElement("li");
        item.className = "card entry";
        const open = document.createElement("button");
        open.type = "button";
        open.className = "entry-open";
        open.addEventListener("click", function () {
          openDetail(entry);
        });

        const top = document.createElement("div");
        top.className = "entry-top";
        const heading = document.createElement("div");
        const name = document.createElement("h3");
        name.textContent = view.title;
        const meta = document.createElement("p");
        meta.className = "meta";
        meta.textContent = formatDate(entry.date);
        heading.append(name, meta);
        top.appendChild(heading);

        const built = document.createElement("p");
        built.className = "built";
        built.textContent = view.built;

        open.append(top, marksFor(entry), built);
        if (entry.tools && entry.tools.length) {
          const tools = document.createElement("div");
          tools.className = "tools";
          entry.tools.forEach(function (name) {
            const tag = document.createElement("span");
            tag.className = "tool";
            tag.textContent = name;
            tools.appendChild(tag);
          });
          open.appendChild(tools);
        }
        item.appendChild(open);
        list.appendChild(item);
      });

      section.append(head, list);
      els.groups.appendChild(section);
    });
  }

  function render() {
    const visible = J.filterEntries(state.entries, {
      query: state.query,
      tool: state.tool,
      status: state.status,
      project: state.project,
      lang: state.lang,
    });
    const filtering = Boolean(state.query.trim() || state.tool || state.status || state.project);
    els.empty.hidden = state.entries.length !== 0;
    els.noMatch.hidden = !(state.entries.length && visible.length === 0);
    els.groups.hidden = visible.length === 0;
    if (!state.entries.length) {
      els.count.textContent = t("countMany", { n: 0 });
    } else if (filtering) {
      els.count.textContent = t("countFiltered", { shown: visible.length, total: state.entries.length });
    } else if (state.entries.length === 1) {
      els.count.textContent = t("countOne");
    } else {
      els.count.textContent = t("countMany", { n: state.entries.length });
    }
    renderSummary();
    renderFilters();
    renderGroups(visible);
    if (state.detailId && els.detail.open) {
      const current = state.entries.find(function (entry) {
        return entry.id === state.detailId;
      });
      if (current) openDetail(current);
      else els.detail.close();
    }
  }

  function askDelete(entry) {
    state.pendingDeleteId = entry.id;
    state.pendingRestore = false;
    els.confirmTitle.textContent = t("deleteTitle");
    els.confirmCopy.textContent = t("confirmDelete", { title: J.localized(entry, state.lang).title });
    els.confirmAction.textContent = t("delete");
    if (typeof els.dialog.showModal === "function") els.dialog.showModal();
    else if (window.confirm(t("confirmDelete", { title: J.localized(entry, state.lang).title }))) deletePending();
  }

  function askRestore() {
    state.pendingDeleteId = null;
    state.pendingRestore = true;
    els.confirmTitle.textContent = t("restoreTitle");
    els.confirmCopy.textContent = t("confirmRestore");
    els.confirmAction.textContent = t("restoreConfirm");
    if (typeof els.dialog.showModal === "function") els.dialog.showModal();
    else if (window.confirm(t("confirmRestore"))) restoreSamples();
  }

  async function deletePending() {
    if (!state.pendingDeleteId) return;
    const id = state.pendingDeleteId;
    try {
      await api("/api/entries/" + encodeURIComponent(id), { method: "DELETE" });
      state.entries = J.removeEntry(state.entries, id);
      if (state.editingId === id) closeComposer();
      if (state.detailId === id) state.detailId = null;
      state.pendingDeleteId = null;
      showBanner("deleted");
      render();
    } catch (error) {
      showBanner("storageFailed");
    }
  }

  async function restoreSamples() {
    state.pendingRestore = false;
    state.query = "";
    state.tool = "";
    state.status = "";
    state.project = "";
    els.search.value = "";
    try {
      const data = await api("/api/restore", { method: "POST" });
      state.entries = data.entries || [];
      showBanner("restored");
      render();
    } catch (error) {
      showBanner("storageFailed");
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    const existing = state.entries.find(function (entry) {
      return entry.id === state.editingId;
    });
    const result = J.normalizeEntry(readForm(), existing);
    if (!result.ok) {
      state.formErrorKey = formErrorKey(result.errors);
      renderFormError();
      return;
    }
    const wasEditing = Boolean(existing);
    try {
      const data = wasEditing
        ? await api("/api/entries/" + encodeURIComponent(existing.id), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.entry),
          })
        : await api("/api/entries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.entry),
          });
      state.entries = J.upsertEntry(state.entries, data.entry);
      closeComposer();
      showBanner(wasEditing ? "updated" : "saved");
      render();
    } catch (error) {
      showBanner("storageFailed");
    }
  }

  function downloadExport() {
    const payload = J.exportPayload(state.entries);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kiln-journal.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showBanner("exported");
  }

  function onImportFile(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const imported = J.parseImport(String(reader.result || ""));
        const data = await api("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entries: imported }),
        });
        state.entries = data.entries || [];
        showBanner("imported", { n: imported.length });
        render();
      } catch (error) {
        showBanner(error && error.message === "invalid" ? "importFailed" : "storageFailed");
      }
    };
    reader.readAsText(file);
  }

  function bind() {
    els.form.addEventListener("submit", onSubmit);
    els.form.addEventListener("input", refreshFormError);
    els.cancelEdit.addEventListener("click", closeComposer);
    els.newBtn.addEventListener("click", function () {
      openComposer();
    });
    els.search.addEventListener("input", function () {
      state.query = els.search.value;
      render();
    });
    els.exportBtn.addEventListener("click", downloadExport);
    els.importBtn.addEventListener("click", function () {
      els.importFile.click();
    });
    els.restoreBtn.addEventListener("click", askRestore);
    els.importFile.addEventListener("change", onImportFile);
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"));
      });
    });
    els.dialog.addEventListener("close", function () {
      if (els.dialog.returnValue === "confirm") {
        if (state.pendingRestore) restoreSamples();
        else deletePending();
      } else {
        state.pendingDeleteId = null;
        state.pendingRestore = false;
      }
    });
    els.composer.addEventListener("close", function () {
      if (state.editingId) resetForm();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.composer.open) closeComposer();
    });
  }

  state.lang = detectLang();
  bind();
  resetForm();
  applyI18n();
  load().then(function () {
    render();
  });
})();
