(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.KilnSamples = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ENTRIES = [
    {
      id: "sample-01",
      date: "2026-10-06",
      status: "shipped",
      tools: ["Cursor", "Grok", "Terminal"],
      tags: ["notes", "local-first"],
      en: {
        title: "Harbor notes board, first pass",
        built: "A local notes board with a pinned inbox, free tags, and a search field that reads the raw title string.",
        note: "Search missed Chinese titles until the index stopped lowercasing before trim. Next: keep pins after refresh.",
        project: "Harbor",
      },
      zh: {
        title: "Harbor 笔记板第一版",
        built: "做了一个本地笔记板：置顶收件箱、自由标签，以及按原始标题字符串搜索。",
        note: "中文标题一开始搜不到，因为索引在 trim 之前就转了小写。下一步：刷新后仍保留置顶。",
        project: "Harbor",
      },
    },
    {
      id: "sample-02",
      date: "2026-10-11",
      status: "shipped",
      tools: ["Cursor", "GitHub"],
      tags: ["notes", "filters"],
      en: {
        title: "Harbor tag filter that keeps the pin",
        built: "Tag chips on the Harbor board. Choosing a tag hides other notes, but the pinned inbox stays visible.",
        note: "The first chip list wrapped under the search box on a 390px screen. Tightened the gap and shipped.",
        project: "Harbor",
      },
      zh: {
        title: "Harbor 标签筛选仍保留置顶",
        built: "给 Harbor 笔记板加上标签芯片。选中某个标签会藏起其他笔记，但置顶收件箱还在。",
        note: "第一版芯片在 390px 宽的屏幕上挤到搜索框下面。收紧间距后发布。",
        project: "Harbor",
      },
    },
    {
      id: "sample-03",
      date: "2026-10-18",
      status: "shipped",
      tools: ["Figma", "Grok"],
      tags: ["design", "timer"],
      en: {
        title: "Quiet hour timer frames",
        built: "Six Figma frames for a focus timer: idle, running, paused, finished, reduced motion, and a narrow phone layout.",
        note: "Grok's first copy used 'session complete' on the pause state. Rewrote the labels before handing frames to code.",
        project: "Quiet Hour",
      },
      zh: {
        title: "静时计时器的界面稿",
        built: "为专注计时器画了六张 Figma 稿：空闲、进行中、暂停、结束、减少动效，以及窄屏手机布局。",
        note: "Grok 第一稿把暂停状态写成了“本次完成”。交给代码前先改了文案。",
        project: "静时",
      },
    },
    {
      id: "sample-04",
      date: "2026-10-22",
      status: "blocked",
      tools: ["Cursor", "Terminal"],
      tags: ["timer", "audio"],
      en: {
        title: "Quiet Hour end chime",
        built: "Tried to play a short end chime from a local audio file when the timer hits zero.",
        note: "Safari stayed silent until a tap unlocked audio. Blocked until the start button also unlocks sound.",
        project: "Quiet Hour",
      },
      zh: {
        title: "静时结束提示音",
        built: "尝试在计时归零时播放本地短提示音。",
        note: "Safari 要等一次点击才允许出声。开始按钮同时解锁音频之前，这项先卡住。",
        project: "静时",
      },
    },
    {
      id: "sample-05",
      date: "2026-10-29",
      status: "shipped",
      tools: ["Cursor", "Grok", "Terminal"],
      tags: ["timer", "audio"],
      en: {
        title: "Start button unlocks the Quiet Hour chime",
        built: "The start control now creates the audio context, then the end chime plays on desktop Chrome and Safari.",
        note: "Phone Safari still needs the ringer switch on. Noted that in the timer footer instead of hiding it.",
        project: "Quiet Hour",
      },
      zh: {
        title: "开始按钮同时解锁静时提示音",
        built: "开始按钮会先创建音频上下文，桌面 Chrome 和 Safari 都能在结束时响铃。",
        note: "手机 Safari 仍受静音拨键影响。没有藏这个问题，写在了计时器页脚。",
        project: "静时",
      },
    },
    {
      id: "sample-06",
      date: "2026-11-03",
      status: "shipped",
      tools: ["Grok", "Figma"],
      tags: ["reading", "design"],
      en: {
        title: "Shelf reading list cards",
        built: "Card layout for a reading list: title, author, progress bar, and a one-line reason the book is on the shelf.",
        note: "Long Chinese titles overflowed the card. Allowed two lines and clipped the reason instead.",
        project: "Shelf",
      },
      zh: {
        title: "Shelf 阅读清单卡片",
        built: "阅读清单卡片：书名、作者、进度条，以及一行为什么把这本书放上架。",
        note: "较长的中文书名会撑破卡片。改成书名最多两行，理由再截断。",
        project: "Shelf",
      },
    },
    {
      id: "sample-07",
      date: "2026-11-08",
      status: "progress",
      tools: ["Cursor", "Grok"],
      tags: ["reading", "storage"],
      en: {
        title: "Shelf progress that survives reload",
        built: "Each book stores page count and current page in localStorage, then redraws the progress bar on load.",
        note: "A blank page field saved as NaN and emptied the bar. Still need a guard before calling this done.",
        project: "Shelf",
      },
      zh: {
        title: "Shelf 进度刷新后还在",
        built: "每本书把总页数和当前页写入 localStorage，加载时重绘进度条。",
        note: "页数留空会存成 NaN，进度条被清空。加上校验之前，这项还不能算完成。",
        project: "Shelf",
      },
    },
    {
      id: "sample-08",
      date: "2026-11-14",
      status: "shipped",
      tools: ["Terminal", "GitHub"],
      tags: ["tooling", "scripts"],
      en: {
        title: "Nightly export script for Harbor",
        built: "A small shell script that copies the Harbor JSON export into a dated folder and prints the entry count.",
        note: "The first run wrote into the repo root because the date folder was empty. Added a mkdir check.",
        project: "Harbor",
      },
      zh: {
        title: "Harbor 夜间导出脚本",
        built: "一个小脚本：把 Harbor 的 JSON 导出复制到按日期命名的文件夹，并打印记录条数。",
        note: "第一次运行时日期文件夹是空的，文件写进了仓库根目录。补上了 mkdir 检查。",
        project: "Harbor",
      },
    },
    {
      id: "sample-09",
      date: "2026-11-19",
      status: "shipped",
      tools: ["Cursor", "Grok", "Figma"],
      tags: ["a11y", "timer"],
      en: {
        title: "Quiet Hour keyboard and contrast pass",
        built: "Timer controls now work from the keyboard, focus rings stay visible, and the paused state no longer relies on color alone.",
        note: "The pause label was ember-on-ember. Switched it to ink text on a quiet outline.",
        project: "Quiet Hour",
      },
      zh: {
        title: "静时的键盘与对比度检查",
        built: "计时器现在可用键盘操作，焦点环保持可见，暂停状态也不再只靠颜色区分。",
        note: "暂停标签原先是橙底橙字。改成深色描边上的浅色文字。",
        project: "静时",
      },
    },
    {
      id: "sample-10",
      date: "2026-11-26",
      status: "blocked",
      tools: ["Grok", "GitHub"],
      tags: ["reading", "import"],
      en: {
        title: "Shelf import from a plain book list",
        built: "Tried to paste a newline-separated book list and turn each line into a Shelf card.",
        note: "Lines with a comma in the title split into two books. Blocked until the parser treats only the first comma as the author break.",
        project: "Shelf",
      },
      zh: {
        title: "Shelf 从纯文本书单导入",
        built: "尝试粘贴按行分隔的书单，把每一行变成一张 Shelf 卡片。",
        note: "书名里带逗号时会被拆成两本书。在解析器只把第一个逗号当作作者分隔之前，这项先卡住。",
        project: "Shelf",
      },
    },
    {
      id: "sample-11",
      date: "2026-12-02",
      status: "shipped",
      tools: ["Cursor", "Terminal"],
      tags: ["journal", "storage"],
      en: {
        title: "Kiln draft: entries stay after refresh",
        built: "A first journal page that saves title, date, work, tools, and a note in the browser, then redraws the list on load.",
        note: "Private windows start empty, which is correct. Wrote that into the empty state so it does not look like data loss.",
        project: "Kiln",
      },
      zh: {
        title: "窑记草稿：刷新后记录还在",
        built: "第一版日志页：把标题、日期、成果、工具和备注存在浏览器里，加载时重绘列表。",
        note: "无痕窗口一开始是空的，这是对的。把这一点写进空状态，避免看起来像丢了数据。",
        project: "窑记",
      },
    },
    {
      id: "sample-12",
      date: "2026-12-07",
      status: "shipped",
      tools: ["Cursor", "Grok"],
      tags: ["journal", "search"],
      en: {
        title: "Kiln search across notes and tools",
        built: "Live search over title, work, tools, date, and notes, plus tool chips counted from the current journal.",
        note: "Searching 'grok' missed entries tagged 'Grok'. Tool matching is now case-insensitive.",
        project: "Kiln",
      },
      zh: {
        title: "窑记可搜索备注和工具",
        built: "标题、成果、工具、日期和备注都能即时搜索，工具芯片按当前日志计数。",
        note: "搜索 grok 时漏掉了写成 Grok 的记录。工具匹配改成不区分大小写。",
        project: "窑记",
      },
    },
    {
      id: "sample-13",
      date: "2026-12-12",
      status: "progress",
      tools: ["Figma", "Cursor"],
      tags: ["journal", "design"],
      en: {
        title: "Kiln month groups and status marks",
        built: "Sketched month headers, shipped / in progress / blocked marks, and a denser entry row for a longer journal.",
        note: "The first row tried to show the full note and made December look endless. Detail view still needs to carry the long text.",
        project: "Kiln",
      },
      zh: {
        title: "窑记按月分组并标状态",
        built: "起草了月份标题、已发布 / 进行中 / 受阻标记，以及更紧凑的长日志行。",
        note: "第一版把完整备注铺在行里，十二月看起来没有尽头。长文本还需要放到详情里。",
        project: "窑记",
      },
    },
    {
      id: "sample-14",
      date: "2026-12-16",
      status: "shipped",
      tools: ["Grok", "GitHub", "Terminal"],
      tags: ["docs", "release"],
      en: {
        title: "Bilingual README for the journal",
        built: "English and Chinese run notes: what the journal stores, how to open it locally, and that the work is original.",
        note: "The first Chinese draft said the app needed an API key. Removed that line before the README went up.",
        project: "Kiln",
      },
      zh: {
        title: "日志的中英双语说明",
        built: "写了中英文运行说明：日志存什么、如何在本地打开，以及这是原创作品。",
        note: "中文第一稿误写成需要 API key。说明发出去之前删掉了那一行。",
        project: "窑记",
      },
    },
    {
      id: "sample-15",
      date: "2026-12-21",
      status: "shipped",
      tools: ["Cursor", "Grok", "Figma"],
      tags: ["journal", "mobile"],
      en: {
        title: "Kiln narrow layout for the composer",
        built: "On a phone-width screen the composer stacks above the journal, chips wrap, and the save button stays full width.",
        note: "The language switch sat under the privacy line and collided with the heading. Moved it into the header actions.",
        project: "Kiln",
      },
      zh: {
        title: "窑记窄屏上的填写区",
        built: "手机宽度下，填写区叠在日志上方，芯片换行，保存按钮保持通栏。",
        note: "语言切换原先压在隐私说明下面，和标题撞在一起。改到了页眉操作区。",
        project: "窑记",
      },
    },
    {
      id: "sample-16",
      date: "2026-12-24",
      status: "progress",
      tools: ["Cursor", "Terminal", "GitHub"],
      tags: ["journal", "export"],
      en: {
        title: "Kiln JSON export with sample marks",
        built: "Export writes the current journal, including status, project, and whether an entry came from the sample set.",
        note: "Import still needs a dry run on a file that mixes sample and hand-written entries. Leaving this in progress.",
        project: "Kiln",
      },
      zh: {
        title: "窑记导出带示例标记的 JSON",
        built: "导出当前日志，包含状态、项目，以及这条是否来自示例集。",
        note: "导入还需要拿一份示例和手写记录混在一起的文件试一次。这项先留在进行中。",
        project: "窑记",
      },
    },
  ];

  function localize(sample, lang) {
    const copy = lang === "zh" ? sample.zh : sample.en;
    return {
      id: sample.id,
      date: sample.date,
      status: sample.status,
      tools: sample.tools.slice(),
      tags: sample.tags.slice(),
      title: copy.title,
      built: copy.built,
      note: copy.note,
      project: copy.project,
      sample: true,
      i18n: { en: sample.en, zh: sample.zh },
      createdAt: Date.parse(sample.date + "T12:00:00Z"),
      updatedAt: Date.parse(sample.date + "T12:00:00Z"),
    };
  }

  function build(lang) {
    return ENTRIES.map(function (sample) {
      return localize(sample, lang);
    });
  }

  return {
    ENTRIES: ENTRIES,
    build: build,
    localize: localize,
  };
});
