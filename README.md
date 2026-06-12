<div align="center">

# PO Translator

**AI-powered .po file translation tool. Upload, translate, edit, and export — runs entirely on Cloudflare.**  
Guest mode for quick use, login mode for persistent history, OpenAI-compatible AI translation with cache.

[简体中文](./README.zh-CN.md)

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![D1](https://img.shields.io/badge/D1-SQLite-2F81F7?style=for-the-badge)
![R2](https://img.shields.io/badge/R2-Storage-22C55E?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-Router-E36002?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-8B5CF6?style=for-the-badge)

</div>

---

## ✨ Features

| Area | What you get |
| --- | --- |
| 📂 **Upload & parse** | Drag-and-drop .po files. Entries are parsed instantly with source-language detection. |
| 👤 **Guest mode** | Parse, translate, and download without logging in. Nothing is stored. |
| 🔐 **Login mode** | Files and translations are persisted in D1 + R2. History survives page reloads. |
| 🤖 **AI translation** | Batch-translate with any OpenAI-compatible API (DeepSeek, OpenAI, etc.). Results are cached. |
| ♻️ **Translation cache** | Previously translated strings are reused instantly — no duplicate AI calls. |
| ✏️ **Click-to-edit** | Every cell is view-only by default. Click to open a textarea; blur to save incrementally. |
| 🌐 **Language switching** | Change the target language at any time — cache hits reload instantly, uncached entries clear. |
| 📥 **Export** | Download the translated .po file at any point. |

---

## 🚀 Quick Deploy

Create Cloudflare resources first, then copy the real D1 `database_id` into `wrangler.toml`:

```bash
wrangler d1 create po-translator-db
wrangler r2 bucket create po-translator-files
```

Push required secrets:

```bash
wrangler secret put ADMIN_USERNAME
wrangler secret put ADMIN_PASSWORD
wrangler secret put JWT_SECRET
```

Install, migrate, and deploy:

```bash
npm install
npm run db:migrate:remote
npm run deploy
```

The app is available at the custom domain configured in `wrangler.toml`.

---

## 🧑‍💻 Local Development

Create a `.dev.vars` file with your local credentials:

```ini
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-password
JWT_SECRET=any-random-string
```

Run migrations and start the dev server:

```bash
npm install
npm run db:migrate:local
npm run dev
```

Open `http://localhost:8787`. The login panel is in the top-right corner of the app.

---

## 🔐 Variables & Secrets

| File / place | Git status | Purpose |
| --- | --- | --- |
| `wrangler.toml` | ✅ committed | Cloudflare bindings, routes, resource names. No credentials. |
| `.dev.vars` | 🚫 ignored | Local credentials for `wrangler dev`. |
| Cloudflare Secrets | outside git | Production credentials set via `wrangler secret put`. |

Required secrets:

| Variable | Description |
| --- | --- |
| `ADMIN_USERNAME` | Admin login username. |
| `ADMIN_PASSWORD` | Admin login password. |
| `JWT_SECRET` | Secret key used to sign JWT tokens. Use a long random string. |

The AI API key and base URL are stored per-user in D1 (`user_settings`) and never leave the browser as plaintext.

---

## 🏗️ Architecture

```text
Browser (SPA)
      │
      ▼
Cloudflare Worker  ── Hono routes: /, /api/*, /api/auth/*
      │
      ├── D1  ─────── po_files, po_entries, translation_cache, user_settings
      ├── R2  ─────── raw .po file content (keyed by file ID)
      └── SSR ─────── single TypeScript template rendered on Worker boot
```

| Layer | Role |
| --- | --- |
| ⚡ **Worker** | Hono app entry. Serves the SPA shell and handles all API routes. |
| 🗃️ **D1** | Stores uploaded files, translation entries, AI cache, and user settings. |
| 📦 **R2** | Stores the raw .po file content so it can be re-downloaded or re-parsed. |
| 🧾 **SSR Template** | The entire frontend is a single TypeScript template rendered server-side once. |

---

## 🗂️ Project Structure

```text
├── migrations/              # D1 SQL migrations
├── src/
│   ├── routes/
│   │   ├── api.ts           # All file, entry, translate, and cache API routes
│   │   └── auth.ts          # Login, logout, and JWT verification
│   ├── services/
│   │   └── po.ts            # .po file parser and compiler
│   ├── templates/
│   │   └── app.ts           # Full SPA HTML/CSS/JS template
│   ├── index.ts             # Worker entry point
│   └── types.ts             # Shared app types
├── public/
│   └── favicon.svg          # App icon
├── .dev.vars                # Local credentials (git-ignored)
├── wrangler.toml            # Cloudflare Workers config
└── package.json             # npm scripts
```

---

## 🧬 Database Schema

| Table | Purpose |
| --- | --- |
| `po_files` | Uploaded .po file metadata: filename, target language, entry count, translated count, R2 key. |
| `po_entries` | Individual translation pairs: `msgctxt`, `msgid`, `msgstr`, `status`. Linked to a file via `file_id`. |
| `translation_cache` | AI translation results keyed by `(msgid, target_lang)`. Reused across files and sessions. |
| `user_settings` | Serialised user preferences (AI API URL, model, key). Stored per-session key in D1. |

---

## 🧰 Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server (`wrangler dev`). |
| `npm run deploy` | Deploy Worker to Cloudflare. |
| `npm run db:migrate:local` | Apply D1 migrations to local database. |
| `npm run db:migrate:remote` | Apply D1 migrations to remote Cloudflare D1. |
| `npm run db:create` | Create the D1 database (first time only). |

---

## 📄 License

MIT
