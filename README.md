# Kiln / 窑记

**Kiln** is an original small project: a build journal for people who make things with AI tools. The page runs in the browser. Journal entries are stored on the server, not in the browser.

**窑记** 是一个原创小项目：给用 AI 工具做东西的人用的建造日志。页面在浏览器里打开。日志记录存在服务器上，不存在浏览器中。

This repository was written from scratch for this project. It is not a fork, copy, or adaptation of another open-source app.

本仓库为这个项目从零写成，不是对其他开源应用的 fork、复制或改编。

## English

### What it does

Kiln keeps a record of work finished with AI tools.

- When a signed-in owner's journal is empty, the server seeds a lived-in set of sample entries from October to December 2026. Those entries are marked **Sample data**. They are an example, not a verified personal history.
- Add an entry with a title, date, status, project, what you built, tools, tags, and a short note
- Open one entry in a detail view, then edit or delete it
- See activity counts, tools used, a day streak, and weekly activity
- Browse entries grouped by month
- Search across titles, work, tools, projects, tags, dates, and notes
- Filter by status, project, or tool
- Restore the sample journal, export it as JSON, or import a Kiln JSON file
- Switch the interface and the sample entries between English and Chinese

The published app is meant to stay private: only the owner and people the owner adds can open it, after signing in to Grok Bot. Each signed-in person reads and changes only their own journal. The app does not use its own password or login page.

Locally, entries are saved in SQLite at `data/kiln.sqlite`. On the published host, entries are saved in the app's Postgres database, because a SQLite file there would not survive a restart. Reloading the page reads the same server database. The browser does not keep the journal in `localStorage`, `sessionStorage`, or IndexedDB. The language switch may remember English or Chinese in the browser; that preference is not journal data.

Local preview uses a simulated viewer. That viewer is not a real sign-in.

### How to run it

Kiln needs Node.js 22 or newer.

1. Open a terminal in this folder.
2. Install dependencies and start the server:

```bash
npm install
npm start
```

3. Visit [http://127.0.0.1:8000](http://127.0.0.1:8000).

The first start creates `data/kiln.sqlite` and seeds the sample entries if that owner's journal is empty.

Optional check of the journal logic:

```bash
npm test
```

### Project files

- `index.html` — page structure
- `styles.css` — layout and visual design
- `app.js` — interface and language switch
- `server.js` — local HTTP server
- `api/` — published journal routes
- `store.js` — SQLite locally, Postgres when `DATABASE_URL` is set
- `journal.js` — entry rules, search, filters, grouping, import, and export
- `samples.js` — bilingual sample journal seeded into an empty journal
- `journal.test.js` — small Node checks for the journal logic
- `data/kiln.sqlite` — created at runtime; not committed

### License

MIT. Copyright (c) 2026 qf180. See [LICENSE](LICENSE).

## 中文

### 它能做什么

窑记用来记下借助 AI 工具完成的工作。

- 已登录的所有者日志为空时，服务器会写入一组 2026 年 10 月到 12 月的示例记录，并标明 **示例数据**。这是示例，不是经过核实的个人经历。
- 新增一条记录：标题、日期、状态、项目、做成了什么、工具、标签和短备注
- 打开单条记录的详情，再编辑或删除
- 查看记录数、工具数、连续天数和每周活动
- 按月份浏览记录
- 按标题、成果、工具、项目、标签、日期和备注搜索
- 按状态、项目或工具筛选
- 恢复示例日志，导出 JSON，或导入窑记的 JSON 文件
- 在英文和中文之间切换界面和示例内容

发布后的应用应保持私有：只有所有者以及所有者添加的人，在登录 Grok Bot 之后才能打开。每位登录的人只能读写自己的日志。应用没有自己的密码或登录页。

本地运行时，记录保存在 SQLite 文件 `data/kiln.sqlite` 里。发布到托管环境后，记录保存在应用自己的 Postgres 数据库里，因为那里的 SQLite 文件在重启后不会保留。刷新页面读到的是同一份服务器数据库。浏览器不会把日志放进 `localStorage`、`sessionStorage` 或 IndexedDB。语言切换可以在浏览器里记住中文或英文；那只是界面偏好，不是日志数据。

本地预览使用的是模拟访客，不是真实登录。

### 如何运行

窑记需要 Node.js 22 或更新版本。

1. 在本文件夹打开终端。
2. 安装依赖并启动服务器：

```bash
npm install
npm start
```

3. 打开 [http://127.0.0.1:8000](http://127.0.0.1:8000)。

第一次启动会创建 `data/kiln.sqlite`。如果这位所有者的日志是空的，会写入示例记录。

可选：检查日志逻辑：

```bash
npm test
```

### 项目文件

- `index.html` — 页面结构
- `styles.css` — 布局与视觉
- `app.js` — 界面和语言切换
- `server.js` — 本地 HTTP 服务器
- `api/` — 发布后的日志接口
- `store.js` — 本地用 SQLite，设置了 `DATABASE_URL` 时用 Postgres
- `journal.js` — 记录规则、搜索、筛选、分组、导入和导出
- `samples.js` — 空日志时写入的中英双语示例日志
- `journal.test.js` — 用 Node 检查日志逻辑
- `data/kiln.sqlite` — 运行时创建，不提交进仓库

### 许可证

MIT。Copyright (c) 2026 qf180。见 [LICENSE](LICENSE)。
