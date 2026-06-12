<div align="center">

# PO Translator

**AI 驱动的 .po 文件翻译工具，完全运行在 Cloudflare 上。**  
上传、翻译、编辑、导出，一步到位。游客模式即用即走，登录模式持久保存历史，支持 OpenAI 兼容接口与翻译缓存。

[English](./README.md)

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![D1](https://img.shields.io/badge/D1-SQLite-2F81F7?style=for-the-badge)
![R2](https://img.shields.io/badge/R2-Storage-22C55E?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-Router-E36002?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-8B5CF6?style=for-the-badge)

</div>

---

## ✨ 功能特性

| 能力 | 说明 |
| --- | --- |
| 📂 **上传解析** | 拖拽上传 .po 文件，即时解析词条，自动识别原文语言。 |
| 👤 **游客模式** | 无需登录，直接解析、翻译、下载。不存储任何数据。 |
| 🔐 **登录模式** | 文件和翻译持久化存储在 D1 + R2，刷新页面历史不丢。 |
| 🤖 **AI 翻译** | 支持任意 OpenAI 兼容接口（DeepSeek、OpenAI 等）批量翻译，结果自动缓存。 |
| ♻️ **翻译缓存** | 已翻译的词条直接复用，不重复消耗 AI 调用次数。 |
| ✏️ **点击编辑** | 所有单元格默认展示模式，点击变为输入框，失焦自动增量保存。 |
| 🌐 **切换目标语言** | 随时切换目标语言，缓存命中的词条立即加载，未缓存的词条置空。 |
| 📥 **导出下载** | 随时下载已翻译的 .po 文件。 |

---

## 🚀 快速部署

首先创建 Cloudflare 资源，并把真实 D1 `database_id` 写入 `wrangler.toml`：

```bash
wrangler d1 create po-translator-db
wrangler r2 bucket create po-translator-files
```

推送必要的 Secrets：

```bash
wrangler secret put ADMIN_USERNAME
wrangler secret put ADMIN_PASSWORD
wrangler secret put JWT_SECRET
```

安装依赖、执行迁移、部署：

```bash
npm install
npm run db:migrate:remote
npm run deploy
```

部署完成后，应用在 `wrangler.toml` 里配置的自定义域名上可访问。

---

## 🧑‍💻 本地开发

创建 `.dev.vars` 文件，写入本地凭据：

```ini
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-password
JWT_SECRET=any-random-string
```

执行迁移并启动开发服务器：

```bash
npm install
npm run db:migrate:local
npm run dev
```

访问 `http://localhost:8787`，登录入口在页面右上角。

---

## 🔐 变量与 Secrets

| 文件 / 位置 | Git 状态 | 用途 |
| --- | --- | --- |
| `wrangler.toml` | ✅ 提交 | Cloudflare 绑定、路由和资源名称，不含任何凭据。 |
| `.dev.vars` | 🚫 忽略 | 本地 `wrangler dev` 使用的凭据。 |
| Cloudflare Secrets | 仓库外 | 通过 `wrangler secret put` 设置的生产凭据。 |

必填 Secrets：

| 变量 | 说明 |
| --- | --- |
| `ADMIN_USERNAME` | 后台登录用户名。 |
| `ADMIN_PASSWORD` | 后台登录密码。 |
| `JWT_SECRET` | JWT 签名密钥，使用长随机字符串。 |

AI API Key 和接口地址按用户存储在 D1（`user_settings`），不以明文离开浏览器。

---

## 🏗️ 项目架构

```text
Browser (SPA)
      │
      ▼
Cloudflare Worker  ── Hono 路由: /, /api/*, /api/auth/*
      │
      ├── D1  ─────── po_files, po_entries, translation_cache, user_settings
      ├── R2  ─────── 原始 .po 文件内容（按文件 ID 存储）
      └── SSR ─────── Worker 启动时渲染的单一 TypeScript 模板
```

| 层 | 职责 |
| --- | --- |
| ⚡ **Worker** | Hono 应用入口，提供 SPA 外壳并处理所有 API 路由。 |
| 🗃️ **D1** | 存储上传的文件、翻译词条、AI 缓存和用户设置。 |
| 📦 **R2** | 存储原始 .po 文件内容，用于重新下载或解析。 |
| 🧾 **SSR 模板** | 整个前端由单一 TypeScript 模板在服务端渲染一次。 |

---

## 🗂️ 项目结构

```text
├── migrations/              # D1 SQL 迁移文件
├── src/
│   ├── routes/
│   │   ├── api.ts           # 文件、词条、翻译、缓存相关 API 路由
│   │   └── auth.ts          # 登录、登出与 JWT 验证
│   ├── services/
│   │   └── po.ts            # .po 文件解析器与编译器
│   ├── templates/
│   │   └── app.ts           # 完整 SPA HTML/CSS/JS 模板
│   ├── index.ts             # Worker 入口
│   └── types.ts             # 共享类型定义
├── public/
│   └── favicon.svg          # 应用图标
├── .dev.vars                # 本地凭据（不进 git）
├── wrangler.toml            # Cloudflare Workers 配置
└── package.json             # npm 脚本
```

---

## 🧬 数据库结构

| 表 | 用途 |
| --- | --- |
| `po_files` | 上传文件的元信息：文件名、目标语言、词条总数、已译数、R2 Key。 |
| `po_entries` | 单条翻译对：`msgctxt`、`msgid`、`msgstr`、`status`，通过 `file_id` 关联文件。 |
| `translation_cache` | AI 翻译结果，按 `(msgid, target_lang)` 缓存，跨文件、跨会话复用。 |
| `user_settings` | 序列化的用户偏好设置（AI 接口地址、模型、Key），按 session key 存入 D1。 |

---

## 🧰 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务器（`wrangler dev`）。 |
| `npm run deploy` | 部署 Worker 到 Cloudflare。 |
| `npm run db:migrate:local` | 对本地 D1 数据库执行迁移。 |
| `npm run db:migrate:remote` | 对远程 Cloudflare D1 执行迁移。 |
| `npm run db:create` | 创建 D1 数据库（仅首次需要）。 |

---

## 📄 License

MIT
