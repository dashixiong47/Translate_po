export function renderApp(): string {
  return `<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PO Translator</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="alternate icon" href="/favicon.ico">
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0f172a;--surface:#1e293b;--surface2:#273448;--border:#334155;
  --text:#e2e8f0;--muted:#94a3b8;--primary:#3b82f6;--primary-h:#2563eb;
  --success:#10b981;--warn:#f59e0b;--error:#ef4444;--radius:8px;
  --font:'Inter',system-ui,-apple-system,sans-serif;
}
body{background:var(--bg);color:var(--text);font-family:var(--font);font-size:14px;height:100vh;display:flex;flex-direction:column}
button{cursor:pointer;border:none;border-radius:var(--radius);font-size:13px;font-family:var(--font);transition:background .15s,opacity .15s,border-color .15s,color .15s}
button:disabled{opacity:.4;cursor:not-allowed}
a{cursor:pointer}

/* ── Form elements ── */
input,select,textarea{
  background:var(--surface2);color:var(--text);
  border:1px solid var(--border);border-radius:var(--radius);
  padding:8px 11px;font-size:13px;font-family:var(--font);
  outline:none;transition:border-color .15s,box-shadow .15s;
  -webkit-appearance:none;appearance:none;
}
input:focus,select:focus,textarea:focus{
  border-color:var(--primary);
  box-shadow:0 0 0 3px rgba(59,130,246,.15);
}
input::placeholder{color:var(--muted)}
input[type=number]{-moz-appearance:textfield}
input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}

/* custom select arrow */
.select-wrap{position:relative;display:flex;align-items:center}
.select-wrap select{width:100%;padding-right:30px}
.select-wrap::after{
  content:'';position:absolute;right:11px;top:50%;transform:translateY(-50%);
  width:0;height:0;
  border-left:4px solid transparent;border-right:4px solid transparent;
  border-top:5px solid var(--muted);pointer-events:none;
}

/* ── Buttons ── */
.btn{padding:7px 16px;border-radius:var(--radius);font-weight:500;display:inline-flex;align-items:center;gap:5px}
.btn-primary{background:var(--primary);color:#fff}.btn-primary:hover:not(:disabled){background:var(--primary-h)}
.btn-ghost{background:transparent;color:var(--muted);border:1px solid var(--border)}
.btn-ghost:hover:not(:disabled){background:var(--surface2);color:var(--text)}
.github-btn{display:flex;align-items:center;justify-content:center;padding:6px 8px;line-height:0}
.btn-success{background:var(--success);color:#fff}.btn-success:hover:not(:disabled){background:#059669}
.btn-sm{padding:5px 12px;font-size:12px;border-radius:6px}

/* ── Header ── */
.header{display:flex;align-items:center;gap:10px;padding:0 16px;height:52px;background:var(--surface);border-bottom:1px solid var(--border);flex-shrink:0}
.header-logo{display:flex;align-items:center;gap:8px}
.header-logo h1{font-size:15px;font-weight:600;letter-spacing:.2px}
.header-right{margin-left:auto;display:flex;gap:8px;align-items:center}
.header-badge{
  display:flex;align-items:center;gap:6px;
  background:var(--surface2);border:1px solid var(--border);
  border-radius:99px;padding:4px 12px;font-size:12px;color:var(--muted);
  cursor:pointer;transition:border-color .15s;-webkit-user-select:none;user-select:none;
}
.header-badge:hover{border-color:var(--primary);color:var(--text)}
.header-badge .dot{width:6px;height:6px;border-radius:50%;background:var(--success);flex-shrink:0}
.header-badge .dot.off{background:var(--error)}

/* ── Layout ── */
.layout{display:flex;flex:1;overflow:hidden}
.sidebar{width:248px;flex-shrink:0;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden}
.sidebar-header{padding:10px 12px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.sidebar-header span{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.6px}
.file-list{flex:1;overflow-y:auto;padding:6px}

/* ── Upload zone ── */
.upload-zone{
  margin:8px;border:2px dashed var(--border);border-radius:var(--radius);
  padding:16px 12px;text-align:center;cursor:pointer;
  transition:border-color .15s,background .15s;color:var(--muted);font-size:12px;
  -webkit-user-select:none;user-select:none;
}
.upload-zone:hover,.upload-zone.drag{border-color:var(--primary);background:rgba(59,130,246,.06);color:var(--primary)}
.upload-zone .upl-icon{font-size:22px;margin-bottom:4px;line-height:1}
@keyframes spin{to{transform:rotate(360deg)}}
.upload-zone.uploading{pointer-events:none;border-color:var(--primary);color:var(--primary)}
.upl-spinner{display:none;width:18px;height:18px;border:2px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin .7s linear infinite;margin:0 auto 4px}
.upload-zone.uploading .upl-spinner{display:block}
.upload-zone.uploading .upl-icon{display:none}

/* ── File item ── */
.file-item{padding:8px 10px;border-radius:6px;cursor:pointer;display:flex;align-items:center;gap:6px;margin-bottom:2px;transition:background .1s;position:relative;user-select:none}
.file-del{cursor:pointer}
.file-item:hover{background:var(--surface2)}
.file-item.active{background:var(--primary)}
.file-item.active .file-meta,.file-item.active .tag-lang{color:rgba(255,255,255,.7) !important}
.file-item.active .tag-lang{background:rgba(255,255,255,.15) !important;color:rgba(255,255,255,.9) !important}
.file-item-name{font-size:13px;font-weight:500;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.file-meta{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px}
.tag-lang{background:rgba(59,130,246,.15);color:var(--primary);padding:1px 6px;border-radius:99px;font-size:10px;font-weight:500}
.file-del{opacity:0;background:none;border:none;color:var(--error);font-size:15px;line-height:1;padding:3px 5px;border-radius:4px;flex-shrink:0;transition:opacity .1s}
.file-item:hover .file-del{opacity:1}
.file-item.active .file-del{opacity:.6;color:#fff}

/* ── File progress bar ── */
.file-prog{height:2px;background:rgba(255,255,255,.15);border-radius:1px;margin-top:3px;overflow:hidden}
.file-prog-inner{height:100%;background:rgba(255,255,255,.6);border-radius:1px;transition:width .3s}
.file-item:not(.active) .file-prog{background:var(--border)}
.file-item:not(.active) .file-prog-inner{background:var(--success)}

/* ── Main ── */
.main{flex:1;display:flex;flex-direction:column;overflow:hidden}
.main-empty{flex:1;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;color:var(--muted)}
.empty-icon{font-size:44px;opacity:.25;margin-bottom:4px}

/* ── Toolbar ── */
.toolbar{padding:10px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--surface);flex-shrink:0}
.stats{display:flex;gap:10px;flex-wrap:wrap}
.stat{font-size:12px;display:flex;align-items:center;gap:5px;color:var(--muted)}
.stat b{color:var(--text);font-weight:600}
.stat-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.dot-total{background:var(--muted)}.dot-done{background:var(--success)}
.dot-todo{background:var(--warn)}.dot-fail{background:var(--error)}

/* ── Progress ── */
.progress-bar{height:2px;background:var(--border);flex-shrink:0}
.progress-inner{height:100%;background:var(--primary);transition:width .4s;width:0%}

/* ── Filter bar ── */
.filter-bar{padding:8px 16px;border-bottom:1px solid var(--border);display:flex;gap:6px;align-items:center;flex-shrink:0;background:var(--surface)}
.filter-btn{padding:3px 10px;border-radius:99px;font-size:12px;background:transparent;border:1px solid var(--border);color:var(--muted);transition:all .12s;cursor:pointer;-webkit-user-select:none;user-select:none}
.filter-btn:hover{background:var(--surface2);color:var(--text)}
.filter-btn.active{background:var(--primary);border-color:var(--primary);color:#fff}
.search-input{width:160px;height:28px;padding:0 10px;font-size:12px;border-radius:99px}

/* ── Virtual table ── */
.table-wrap{flex:1;overflow:auto;position:relative}
.vtable-row-grid{display:grid;grid-template-columns:44px 1fr 1fr 88px 76px;align-items:center}
.vtable-head{position:sticky;top:0;background:var(--surface);border-bottom:1px solid var(--border);z-index:2}
.vtable-head>div{padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vtable-sizer{position:relative}
.vtable-row{position:absolute;left:0;right:0;height:40px;border-bottom:1px solid rgba(51,65,85,.5);transition:background .08s;box-sizing:border-box}
.vtable-row:hover{background:rgba(39,52,72,.5)}
.vtable-row>div{padding:0 12px;overflow:hidden;min-width:0}
.col-num{color:var(--muted);font-size:12px}
.col-action{text-align:center}
.cell-view{font-size:13px;line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text);cursor:pointer;padding:3px 6px;border-radius:5px;border:1px solid transparent;transition:background .1s}
.cell-view:hover{background:var(--surface2)}
.cell-placeholder{color:var(--muted);font-style:italic;pointer-events:none}
.cell-edit{display:none;width:100%;background:var(--surface2);border:1px solid var(--primary);padding:3px 6px;border-radius:5px;resize:none;min-height:26px;max-height:150px;overflow-y:auto;font-size:13px;line-height:1.55;color:var(--text);box-shadow:0 0 0 2px rgba(59,130,246,.15);outline:none}
.lang-chip{display:inline-flex;align-items:center;padding:1px 5px;border-radius:4px;font-size:10px;font-weight:600;background:rgba(59,130,246,.12);color:#3b82f6;margin-left:5px;vertical-align:middle;letter-spacing:.5px}
.badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:500;white-space:nowrap}
.badge-done{background:rgba(16,185,129,.12);color:#10b981}
.badge-todo{background:rgba(245,158,11,.12);color:#f59e0b}
.badge-fail{background:rgba(239,68,68,.12);color:#ef4444}
.badge-ing{background:rgba(59,130,246,.12);color:#3b82f6}

/* ── Progress readout (translate-all / update-source) ── */
.run-progress{font-size:12px;color:var(--muted);display:flex;align-items:center;gap:6px}
.run-progress .dot{width:6px;height:6px;border-radius:50%;background:var(--primary);animation:pulse 1s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}

/* ── Settings Modal ── */
.modal-bg{display:none;position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:100;align-items:center;justify-content:center;padding:16px}
.modal-bg.open{display:flex}
.modal{
  background:var(--surface);border:1px solid var(--border);border-radius:14px;
  width:540px;max-width:100%;max-height:90vh;overflow-y:auto;
  box-shadow:0 24px 64px rgba(0,0,0,.6);
}
.modal-header{
  padding:18px 22px 14px;border-bottom:1px solid var(--border);
  display:flex;align-items:center;justify-content:space-between;
  position:sticky;top:0;background:var(--surface);z-index:1;
}
.modal-header h2{font-size:15px;font-weight:600}
.modal-body{padding:20px 22px;display:flex;flex-direction:column;gap:18px}
.modal-footer{
  padding:14px 22px;border-top:1px solid var(--border);
  display:flex;justify-content:flex-end;gap:8px;
  position:sticky;bottom:0;background:var(--surface);
}
.modal-section{display:flex;flex-direction:column;gap:12px}
.modal-section-title{
  font-size:11px;font-weight:600;color:var(--muted);
  text-transform:uppercase;letter-spacing:.6px;
  padding-bottom:8px;border-bottom:1px solid var(--border);
}
.field{display:flex;flex-direction:column;gap:5px}
.field label{font-size:12px;font-weight:500;color:var(--muted)}
.field .hint{font-size:11px;color:var(--muted);margin-top:2px}
.field input,.field select{width:100%}
.close-btn{background:none;border:none;color:var(--muted);font-size:22px;line-height:1;padding:2px 4px;border-radius:4px;transition:color .1s}
.close-btn:hover{color:var(--text);background:var(--surface2)}
.row-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.row-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}

/* preset pills */
.preset-grid{display:flex;flex-wrap:wrap;gap:6px}
.preset-pill{
  padding:5px 13px;border-radius:99px;font-size:12px;font-weight:500;
  background:var(--surface2);border:1px solid var(--border);color:var(--muted);
  cursor:pointer;transition:all .12s;-webkit-user-select:none;user-select:none;
}
.preset-pill:hover{border-color:var(--primary);color:var(--primary)}
.preset-pill.active{background:var(--primary);border-color:var(--primary);color:#fff}

/* input with button */
.input-row{display:flex;gap:6px;align-items:stretch}
.input-row input{flex:1}
.input-icon-btn{
  padding:0 10px;background:var(--surface2);border:1px solid var(--border);
  border-radius:var(--radius);color:var(--muted);font-size:14px;
  cursor:pointer;transition:all .12s;flex-shrink:0;-webkit-user-select:none;user-select:none;
}
.input-icon-btn:hover{background:var(--border);color:var(--text)}

/* ── Toast ── */
.toast-container{position:fixed;bottom:20px;right:20px;z-index:200;display:flex;flex-direction:column;gap:8px;pointer-events:none}
.toast{
  background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);
  padding:10px 16px;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.4);
  transform:translateX(110%);transition:transform .2s;pointer-events:auto;max-width:320px;
}
.toast.show{transform:translateX(0)}
.toast.toast-ok{border-left:3px solid var(--success)}
.toast.toast-err{border-left:3px solid var(--error)}
.toast.toast-info{border-left:3px solid var(--primary)}

/* scrollbar */
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}
::-webkit-scrollbar-thumb:hover{background:#475569}

/* ── Login modal ── */
.login-modal{width:380px}
.login-modal .modal-body{gap:14px}

/* ── Sidebar mode strip ── */
.sidebar-mode{
  margin:8px;border-radius:var(--radius);padding:9px 12px;
  display:flex;align-items:center;gap:8px;cursor:pointer;
  transition:opacity .15s;flex-shrink:0;
}
.sidebar-mode:hover{opacity:.85}
.sidebar-mode.guest{background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.3)}
.sidebar-mode.logged{background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.3)}
.mode-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.guest  .mode-dot{background:var(--warn)}
.logged .mode-dot{background:var(--success)}
.mode-text{flex:1;min-width:0}
.mode-text .mode-label{font-size:12px;font-weight:600;display:block}
.mode-text .mode-sub{font-size:11px;color:var(--muted);display:block;margin-top:1px}
.guest  .mode-label{color:var(--warn)}
.logged .mode-label{color:var(--success)}
.mode-action{font-size:11px;font-weight:500;white-space:nowrap;padding:3px 8px;border-radius:99px;border:1px solid;cursor:pointer}
.guest  .mode-action{color:var(--warn);border-color:rgba(245,158,11,.4);background:transparent}
.logged .mode-action{color:var(--success);border-color:rgba(16,185,129,.4);background:transparent}

/* ── Login modal info bar ── */
.mode-bar{
  display:flex;align-items:center;gap:8px;padding:8px 12px;
  border-radius:var(--radius);font-size:12px;
}
.mode-bar.guest{background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.2)}
.mode-bar.logged{background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.2)}
.mode-bar .mode-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.mode-bar.guest  .mode-dot{background:var(--warn)}
.mode-bar.logged .mode-dot{background:var(--success)}
.mode-bar span{color:var(--muted)}
.mode-bar b{font-weight:500}
</style>
</head>
<body>

<header class="header">
  <div class="header-logo">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/>
      <path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/>
    </svg>
    <h1>PO Translator</h1>
  </div>
  <div class="header-right">
    <div class="header-badge" id="headerBadge" onclick="openSettings()">
      <span class="dot off" id="headerDot"></span>
      <span id="headerBadgeText" data-i18n="header.unconfigured">No API Key</span>
    </div>
    <div id="authArea" style="display:flex;gap:6px;align-items:center">
      <button class="btn btn-ghost btn-sm" id="btnLogin"  onclick="openLogin()" data-i18n="auth.login">Login</button>
      <button class="btn btn-ghost btn-sm" id="btnLogout" onclick="doLogout()" style="display:none"></button>
    </div>
    <div class="select-wrap" style="flex-shrink:0">
      <select id="uiLangSelect" onchange="switchUiLang(this.value)" style="font-size:12px;padding:4px 26px 4px 8px;background:var(--surface2);height:30px" data-i18n-title="settings.uiLang">
        <option value="en">English</option>
        <option value="zh">中文(简体)</option>
        <option value="zh-TW">中文(繁體)</option>
        <option value="ja">日本語</option>
        <option value="ko">한국어</option>
        <option value="fr">Français</option>
        <option value="de">Deutsch</option>
        <option value="es">Español</option>
        <option value="pt">Português</option>
        <option value="ru">Русский</option>
      </select>
    </div>
    <a href="https://github.com/dashixiong47/Translate_po" target="_blank" rel="noopener" class="btn btn-ghost btn-sm github-btn" title="GitHub">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
      </svg>
    </a>
    <button class="btn btn-ghost btn-sm" onclick="openSettings()" data-i18n="header.settings">⚙ Settings</button>
  </div>
</header>

<div class="layout">
  <aside class="sidebar">
    <div class="sidebar-header"><span data-i18n="sidebar.files">Files</span></div>

    <!-- Mode strip: always visible, click to login/logout -->
    <div class="sidebar-mode guest" id="sidebarMode" onclick="S.loggedIn?doLogout():openLogin()">
      <span class="mode-dot"></span>
      <div class="mode-text">
        <span class="mode-label" id="modeLabelText">访客模式</span>
        <span class="mode-sub"   id="modeSubText">翻译不保存</span>
      </div>
      <span class="mode-action" id="modeActionBtn">登录</span>
    </div>

    <!-- Upload zone -->
    <div class="upload-zone" id="uploadZone" onclick="document.getElementById('fileInput').click()">
      <div class="upl-spinner"></div>
      <div class="upl-icon">📂</div>
      <div class="upl-text" data-i18n="upload.hint">Click or drop .po file</div>
    </div>
    <input type="file" id="fileInput" accept=".po" multiple style="display:none" onchange="handleFileSelect(this)">

    <div class="file-list" id="fileList"></div>
  </aside>

  <main class="main">
    <div class="main-empty" id="emptyState">
      <div class="empty-icon">🌐</div>
      <div style="font-size:15px;font-weight:500;color:var(--text)" data-i18n="empty.title">Upload a .po file to start</div>
      <div style="font-size:12px" data-i18n="empty.sub">Compatible with any OpenAI API</div>
    </div>

    <div id="translationView" style="display:none;flex:1;flex-direction:column;overflow:hidden">
      <div class="toolbar">
        <button class="btn btn-primary btn-sm" id="btnTranslateAll" onclick="translateAll()" data-i18n="toolbar.translateAll">▶ Translate All</button>
        <button class="btn btn-ghost btn-sm" id="btnTranslateUntranslated" onclick="translateUntranslated()" data-i18n="toolbar.untranslated">Translate Untranslated</button>
        <button class="btn btn-ghost btn-sm" onclick="stopTranslation()" id="btnStop" style="display:none" data-i18n="toolbar.stop">■ Stop</button>
        <button class="btn btn-success btn-sm" onclick="downloadFile()" data-i18n="toolbar.download">⬇ Download</button>
        <button class="btn btn-ghost btn-sm" id="btnUpdateSource" onclick="document.getElementById('updateFileInput').click()" data-i18n="toolbar.updateSource">🔄 Update Source</button>
        <input type="file" id="updateFileInput" accept=".po" style="display:none" onchange="handleUpdateFileSelect(this)">
        <div class="run-progress" id="runProgress" style="display:none"><span class="dot"></span><span id="runProgressText"></span></div>
        <div style="margin-left:auto" class="stats" id="statsBar"></div>
      </div>

      <div class="progress-bar"><div class="progress-inner" id="progressInner"></div></div>

      <div class="filter-bar">
        <button class="filter-btn active" data-filter="all" onclick="setFilter('all',this)" data-i18n="filter.all">All</button>
        <button class="filter-btn" data-filter="untranslated" onclick="setFilter('untranslated',this)" data-i18n="filter.untranslated">Untranslated</button>
        <button class="filter-btn" data-filter="translated" onclick="setFilter('translated',this)" data-i18n="filter.translated">Translated</button>
        <button class="filter-btn" data-filter="failed" onclick="setFilter('failed',this)" data-i18n="filter.failed">Failed</button>
        <input type="text" class="search-input" id="searchInput" data-i18n-placeholder="search.placeholder" placeholder="Search..." oninput="onSearch(this.value)">
        <div class="select-wrap" style="flex-shrink:0">
          <select id="quickLang" title="目标语言" onchange="switchTargetLang(this.value)" style="font-size:12px;padding:3px 26px 3px 8px;background:var(--surface2);height:28px">
            <option value="Simplified Chinese">🇨🇳 简体中文</option>
            <option value="Traditional Chinese">🇹🇼 繁體中文</option>
            <option value="Japanese">🇯🇵 日本語</option>
            <option value="Korean">🇰🇷 한국어</option>
            <option value="French">🇫🇷 Français</option>
            <option value="German">🇩🇪 Deutsch</option>
            <option value="Spanish">🇪🇸 Español</option>
            <option value="Portuguese">🇧🇷 Português</option>
            <option value="Russian">🇷🇺 Русский</option>
            <option value="Italian">🇮🇹 Italiano</option>
            <option value="Arabic">🇸🇦 العربية</option>
            <option value="Thai">🇹🇭 ไทย</option>
            <option value="Vietnamese">🇻🇳 Tiếng Việt</option>
            <option value="Dutch">🇳🇱 Nederlands</option>
            <option value="Polish">🇵🇱 Polski</option>
            <option value="Turkish">🇹🇷 Türkçe</option>
            <option value="Indonesian">🇮🇩 Bahasa Indonesia</option>
            <option value="Ukrainian">🇺🇦 Українська</option>
          </select>
        </div>
      </div>

      <div class="table-wrap" id="tableWrap">
        <div class="vtable-head vtable-row-grid">
          <div class="col-num">#</div>
          <div class="col-msgid"><span data-i18n="table.msgid">Source (msgid)</span><span id="srcLangChip" class="lang-chip" style="display:none"></span></div>
          <div class="col-msgstr" data-i18n="table.msgstr">Translation (msgstr)</div>
          <div class="col-status" data-i18n="table.status">Status</div>
          <div class="col-action" data-i18n="table.action">Action</div>
        </div>
        <div class="vtable-sizer" id="vtableSizer">
          <div id="vtableRows"></div>
        </div>
      </div>
    </div>
  </main>
</div>

<!-- ── Settings Modal ── -->
<div class="modal-bg" id="settingsModal" onclick="onModalBgClick(event)">
  <div class="modal">
    <div class="modal-header">
      <h2 data-i18n="settings.title">⚙ Settings</h2>
      <button class="close-btn" onclick="closeSettings()">×</button>
    </div>
    <div class="modal-body">

      <!-- Section 1: AI Provider -->
      <div class="modal-section">
        <div class="modal-section-title" data-i18n="settings.provider">AI Provider</div>

        <div class="field">
          <label data-i18n="settings.preset">Quick preset</label>
          <div class="preset-grid" id="presetGrid">
            <button class="preset-pill" data-p="DeepSeek"  onclick="selectPreset('DeepSeek',this)">DeepSeek</button>
            <button class="preset-pill" data-p="OpenAI"    onclick="selectPreset('OpenAI',this)">OpenAI</button>
            <button class="preset-pill" data-p="Moonshot"  onclick="selectPreset('Moonshot',this)">Moonshot</button>
            <button class="preset-pill" data-p="Qwen"      onclick="selectPreset('Qwen',this)">通义千问</button>
            <button class="preset-pill" data-p="Zhipu"     onclick="selectPreset('Zhipu',this)">智谱 GLM</button>
            <button class="preset-pill" data-p="Gemini"    onclick="selectPreset('Gemini',this)">Gemini</button>
            <button class="preset-pill" data-p="Claude"    onclick="selectPreset('Claude',this)">Claude</button>
            <button class="preset-pill" data-p="Groq"      onclick="selectPreset('Groq',this)">Groq</button>
            <button class="preset-pill" data-p="Custom"    onclick="selectPreset('Custom',this)" data-i18n="preset.custom">Custom</button>
          </div>
        </div>

        <div class="field">
          <label>Base URL</label>
          <input type="text" id="cfgBaseUrl" placeholder="https://api.deepseek.com" oninput="onUrlChange()">
          <span class="hint" data-i18n="settings.baseUrlHint">OpenAI-compatible endpoint</span>
        </div>

        <div class="row-2">
          <div class="field">
            <label data-i18n="settings.model">Model name</label>
            <div class="input-row">
              <input type="text" id="cfgModel" placeholder="deepseek-chat" list="modelList" autocomplete="off">
            </div>
            <datalist id="modelList"></datalist>
          </div>
          <div class="field">
            <label>API Key</label>
            <div class="input-row">
              <input type="password" id="cfgApiKey" placeholder="sk-...">
              <button class="input-icon-btn" id="toggleKeyBtn" onclick="toggleKey()" data-i18n-title="btn.toggleKey" title="Show/Hide">👁</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 2: Translation -->
      <div class="modal-section">
        <div class="modal-section-title" data-i18n="settings.params">Parameters</div>

        <div class="row-2">
          <div class="field">
            <label data-i18n="settings.targetLang">Target language</label>
            <div class="select-wrap">
              <select id="cfgLang">
                <option value="Simplified Chinese">简体中文</option>
                <option value="Traditional Chinese">繁體中文</option>
                <option value="Japanese">日本語</option>
                <option value="Korean">한국어</option>
                <option value="French">Français</option>
                <option value="German">Deutsch</option>
                <option value="Spanish">Español</option>
                <option value="Portuguese">Português</option>
                <option value="Russian">Русский</option>
                <option value="Italian">Italiano</option>
                <option value="Arabic">العربية</option>
                <option value="Thai">ไทย</option>
                <option value="Vietnamese">Tiếng Việt</option>
                <option value="Dutch">Nederlands</option>
                <option value="Polish">Polski</option>
                <option value="Turkish">Türkçe</option>
                <option value="Indonesian">Bahasa Indonesia</option>
                <option value="Ukrainian">Українська</option>
                <option value="Czech">Čeština</option>
                <option value="Swedish">Svenska</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label data-i18n="settings.batch">Batch size (chars)</label>
            <div class="select-wrap">
              <select id="cfgBatch">
                <option value="500">500</option>
                <option value="1000" selected>1000</option>
                <option value="2000">2000</option>
                <option value="3000">3000</option>
                <option value="5000">5000</option>
              </select>
            </div>
            <span class="hint" data-i18n="settings.batchHint">Max chars per request</span>
          </div>
        </div>

        <div class="row-3">
          <div class="field">
            <label data-i18n="settings.temp">Temperature</label>
            <input type="number" id="cfgTemp" min="0" max="2" step="0.1" value="0.3">
          </div>
          <div class="field">
            <label data-i18n="settings.concurrent">Concurrent</label>
            <input type="number" id="cfgConcurrent" min="1" max="10" value="1">
            <span class="hint" data-i18n="settings.concurrentHint">Simultaneous requests</span>
          </div>
          <div class="field">
            <label data-i18n="settings.delay">Batch delay (ms)</label>
            <input type="number" id="cfgDelay" min="0" max="10000" step="100" value="300">
            <span class="hint" data-i18n="settings.delayHint">Avoid rate limiting</span>
          </div>
        </div>
      </div>

      <!-- Section 3: Interface Language -->
      <div class="modal-section">
        <div class="modal-section-title" data-i18n="settings.uiLang">Interface Language</div>
        <div class="field">
          <div class="select-wrap">
            <select id="cfgUiLang">
              <option value="en">English</option>
              <option value="zh">中文(简体)</option>
              <option value="zh-TW">中文(繁體)</option>
              <option value="ja">日本語</option>
              <option value="ko">한국어</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="es">Español</option>
              <option value="pt">Português</option>
              <option value="ru">Русский</option>
            </select>
          </div>
        </div>
      </div>

    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost btn-sm" onclick="closeSettings()" data-i18n="btn.cancel">Cancel</button>
      <button class="btn btn-primary btn-sm" onclick="saveSettings()" data-i18n="settings.save">Save Settings</button>
    </div>
  </div>
</div>

<!-- ── Login Modal ── -->
<div class="modal-bg" id="loginModal" onclick="onLoginBgClick(event)">
  <div class="modal login-modal">
    <div class="modal-header">
      <h2 data-i18n="login.title">Login</h2>
      <button class="close-btn" onclick="closeLogin()">×</button>
    </div>
    <div class="modal-body">
      <div class="mode-bar guest">
        <span class="mode-dot"></span>
        <span data-i18n="login.guestInfo">Guest mode: translations are not saved. Login to persist.</span>
      </div>
      <div class="field">
        <label data-i18n="login.username">Username</label>
        <input type="text" id="loginUser" placeholder="admin" autocomplete="username">
      </div>
      <div class="field">
        <label data-i18n="login.password">Password</label>
        <div class="input-row">
          <input type="password" id="loginPass" placeholder="••••••••" autocomplete="current-password"
            onkeydown="if(event.key==='Enter')doLogin()">
          <button class="input-icon-btn" onclick="toggleLoginPass()">👁</button>
        </div>
      </div>
      <div id="loginErr" style="display:none;font-size:12px;color:var(--error);padding:4px 0"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost btn-sm" onclick="closeLogin()" data-i18n="btn.cancel">Cancel</button>
      <button class="btn btn-primary btn-sm" id="btnDoLogin" onclick="doLogin()" data-i18n="auth.login">Login</button>
    </div>
  </div>
</div>

<div class="toast-container" id="toastContainer"></div>

<script>
// ─── i18n ────────────────────────────────────────────────────────────────────
const I18N = {
  'header.settings':     {en:'⚙ Settings',    zh:'⚙ 设置',       'zh-TW':'⚙ 設定',      ja:'⚙ 設定',         ko:'⚙ 설정',        fr:'⚙ Paramètres',  de:'⚙ Einstellungen',  es:'⚙ Ajustes',       pt:'⚙ Configurações',  ru:'⚙ Настройки'},
  'header.unconfigured': {en:'No API Key',    zh:'未配置 API Key','zh-TW':'未設定 API Key',ja:'API Key 未設定', ko:'API Key 미설정', fr:'Pas de clé API', de:'Kein API-Key',     es:'Sin API Key',     pt:'Sem API Key',      ru:'Нет API Key'},
  'auth.login':          {en:'Login',         zh:'登录',          'zh-TW':'登入',         ja:'ログイン',        ko:'로그인',         fr:'Connexion',      de:'Anmelden',         es:'Iniciar sesión',  pt:'Entrar',           ru:'Войти'},
  'auth.logout':         {en:'Logout',        zh:'退出',          'zh-TW':'登出',         ja:'ログアウト',      ko:'로그아웃',        fr:'Déconnexion',    de:'Abmelden',         es:'Cerrar sesión',   pt:'Sair',             ru:'Выйти'},
  'auth.user':           {en:'User',          zh:'用户',          'zh-TW':'用戶',         ja:'ユーザー',        ko:'사용자',          fr:'Utilisateur',    de:'Benutzer',         es:'Usuario',         pt:'Usuário',          ru:'Пользователь'},
  'sidebar.files':       {en:'Files',         zh:'文件列表',      'zh-TW':'檔案清單',      ja:'ファイル一覧',    ko:'파일 목록',       fr:'Fichiers',       de:'Dateien',          es:'Archivos',        pt:'Arquivos',         ru:'Файлы'},
  'mode.guest.label':    {en:'Guest Mode',    zh:'访客模式',      'zh-TW':'訪客模式',      ja:'ゲストモード',    ko:'게스트 모드',     fr:'Mode invité',    de:'Gastmodus',        es:'Modo invitado',   pt:'Modo visitante',   ru:'Гостевой режим'},
  'mode.guest.sub':      {en:'Not saved',     zh:'翻译不保存',    'zh-TW':'翻譯不儲存',    ja:'保存されません',  ko:'저장 안 됨',      fr:'Non enregistré', de:'Nicht gespeichert',es:'No guardado',     pt:'Não salvo',        ru:'Не сохраняется'},
  'mode.guest.sub.auth': {en:'Login to save', zh:'登录后可保存记录','zh-TW':'登入後可儲存', ja:'ログインで保存',  ko:'로그인으로 저장', fr:'Connectez-vous', de:'Anmelden zum Speichern',es:'Login para guardar',pt:'Login para salvar',ru:'Войдите для сохранения'},
  'mode.logged.sub':     {en:'Saved to DB',   zh:'翻译结果已持久化','zh-TW':'已儲存到資料庫',ja:'DBに保存済み',  ko:'DB에 저장됨',     fr:'Sauvegardé en BD',de:'In DB gespeichert',es:'Guardado en BD', pt:'Salvo no BD',      ru:'Сохранено в БД'},
  'upload.hint':         {en:'Click or drop .po file',zh:'点击或拖入 .po 文件','zh-TW':'點擊或拖入 .po 檔案',ja:'.poをクリックまたはドロップ',ko:'.po 파일 클릭 또는 드롭',fr:'Cliquez ou déposez un .po',de:'.po ablegen',es:'Clic o arrastre .po',pt:'Clique ou arraste .po',ru:'Нажмите или перетащите .po'},
  'upload.uploading':    {en:'Uploading...',zh:'上传中...',    'zh-TW':'上傳中...',     ja:'アップロード中...',ko:'업로드 중...',     fr:'Envoi...',       de:'Hochladen...',    es:'Subiendo...',     pt:'Enviando...',      ru:'Загрузка...'},
  'upload.updating':     {en:'Updating...', zh:'更新中...',    'zh-TW':'更新中...',     ja:'更新中...',        ko:'업데이트 중...',   fr:'Mise à jour...',  de:'Aktualisieren...', es:'Actualizando...',  pt:'Atualizando...',    ru:'Обновление...'},
  'files.empty':         {en:'No files',      zh:'暂无文件',      'zh-TW':'尚無檔案',      ja:'ファイルなし',    ko:'파일 없음',       fr:'Aucun fichier',  de:'Keine Dateien',    es:'Sin archivos',    pt:'Sem arquivos',     ru:'Нет файлов'},
  'empty.title':         {en:'Upload a .po file to start',zh:'上传 .po 文件开始翻译','zh-TW':'上傳 .po 檔案開始翻譯',ja:'.poファイルをアップロード',ko:'.po 파일을 업로드하여 시작',fr:'Chargez un .po pour commencer',de:'.po hochladen',es:'Sube un .po para empezar',pt:'Envie um .po',ru:'Загрузите .po для начала'},
  'empty.sub':           {en:'Compatible with any OpenAI API',zh:'兼容任意 OpenAI 格式接口','zh-TW':'相容任意 OpenAI 格式接口',ja:'OpenAI互換APIに対応',ko:'모든 OpenAI 호환 API 지원',fr:'Compatible avec toute API OpenAI',de:'Kompatibel mit jeder OpenAI API',es:'Compatible con cualquier API OpenAI',pt:'Compatível com qualquer API OpenAI',ru:'Совместим с любым OpenAI API'},
  'toolbar.translateAll':{en:'▶ Translate All',zh:'▶ 翻译全部','zh-TW':'▶ 翻譯全部',ja:'▶ すべて翻訳',ko:'▶ 전체 번역',fr:'▶ Tout traduire',de:'▶ Alles übersetzen',es:'▶ Traducir todo',pt:'▶ Traduzir tudo',ru:'▶ Перевести всё'},
  'toolbar.untranslated':{en:'Translate Untranslated',zh:'翻译未译','zh-TW':'翻譯未譯',ja:'未翻訳を翻訳',ko:'미번역 번역',fr:'Traduire non traduits',de:'Unübersetzte übersetzen',es:'Traducir sin traducir',pt:'Traduzir não traduzidos',ru:'Перевести непереведённые'},
  'toolbar.stop':        {en:'■ Stop',         zh:'■ 停止',        'zh-TW':'■ 停止',        ja:'■ 停止',          ko:'■ 정지',          fr:'■ Arrêter',      de:'■ Stopp',          es:'■ Detener',       pt:'■ Parar',          ru:'■ Стоп'},
  'toolbar.download':    {en:'⬇ Download',     zh:'⬇ 下载',        'zh-TW':'⬇ 下載',        ja:'⬇ ダウンロード',  ko:'⬇ 다운로드',      fr:'⬇ Télécharger',  de:'⬇ Herunterladen',  es:'⬇ Descargar',     pt:'⬇ Baixar',         ru:'⬇ Скачать'},
  'toolbar.updateSource':{en:'🔄 Update Source',zh:'🔄 更新源文件',  'zh-TW':'🔄 更新來源檔案',ja:'🔄 ソース更新',   ko:'🔄 소스 업데이트', fr:'🔄 Mettre à jour', de:'🔄 Quelle aktualisieren',es:'🔄 Actualizar origen',pt:'🔄 Atualizar origem',ru:'🔄 Обновить источник'},
  'filter.all':          {en:'All',            zh:'全部',          'zh-TW':'全部',          ja:'すべて',          ko:'전체',            fr:'Tout',           de:'Alle',             es:'Todo',            pt:'Todos',            ru:'Все'},
  'filter.untranslated': {en:'Untranslated',   zh:'未译',          'zh-TW':'未譯',          ja:'未翻訳',          ko:'미번역',          fr:'Non traduits',   de:'Unübersetzt',      es:'Sin traducir',    pt:'Não traduzidos',   ru:'Непереведённые'},
  'filter.translated':   {en:'Translated',     zh:'已译',          'zh-TW':'已譯',          ja:'翻訳済み',        ko:'번역됨',          fr:'Traduits',       de:'Übersetzt',        es:'Traducidos',      pt:'Traduzidos',       ru:'Переведённые'},
  'filter.failed':       {en:'Failed',         zh:'失败',          'zh-TW':'失敗',          ja:'失敗',            ko:'실패',            fr:'Échecs',         de:'Fehlgeschlagen',   es:'Fallidos',        pt:'Falhou',           ru:'Ошибки'},
  'search.placeholder':  {en:'Search source/translation...',zh:'搜索原文/译文...','zh-TW':'搜尋原文/譯文...',ja:'原文/翻訳を検索...',ko:'원문/번역 검색...',fr:'Rechercher...',de:'Suchen...',es:'Buscar...',pt:'Pesquisar...',ru:'Поиск...'},
  'table.msgid':         {en:'Source (msgid)', zh:'原文 (msgid)', 'zh-TW':'原文 (msgid)', ja:'原文 (msgid)',    ko:'원문 (msgid)',    fr:'Source (msgid)', de:'Quelle (msgid)',   es:'Fuente (msgid)',  pt:'Fonte (msgid)',    ru:'Источник (msgid)'},
  'table.msgstr':        {en:'Translation (msgstr)',zh:'译文 (msgstr)','zh-TW':'譯文 (msgstr)',ja:'翻訳 (msgstr)',ko:'번역 (msgstr)',fr:'Traduction (msgstr)',de:'Übersetzung (msgstr)',es:'Traducción (msgstr)',pt:'Tradução (msgstr)',ru:'Перевод (msgstr)'},
  'table.status':        {en:'Status',         zh:'状态',          'zh-TW':'狀態',          ja:'ステータス',      ko:'상태',            fr:'Statut',         de:'Status',           es:'Estado',          pt:'Status',           ru:'Статус'},
  'table.action':        {en:'Action',         zh:'操作',          'zh-TW':'操作',          ja:'操作',            ko:'작업',            fr:'Action',         de:'Aktion',           es:'Acción',          pt:'Ação',             ru:'Действие'},
  'table.editPlaceholder':{en:'Click to edit...',zh:'点击编辑...','zh-TW':'點擊編輯...',ja:'編集...',ko:'편집...',fr:'Modifier...',de:'Bearbeiten...',es:'Clic para editar...',pt:'Clique para editar...',ru:'Нажмите для редактирования...'},
  'table.translate':     {en:'Tr',             zh:'译',            'zh-TW':'譯',            ja:'訳',              ko:'번',              fr:'Tr',             de:'Üb',               es:'Tr',              pt:'Tr',               ru:'Пер'},
  'table.delete':        {en:'Delete',         zh:'删除',          'zh-TW':'刪除',          ja:'削除',            ko:'삭제',            fr:'Supprimer',      de:'Löschen',          es:'Eliminar',        pt:'Excluir',          ru:'Удалить'},
  'badge.translated':    {en:'Translated',     zh:'已译',          'zh-TW':'已譯',          ja:'翻訳済み',        ko:'번역됨',          fr:'Traduit',        de:'Übersetzt',        es:'Traducido',       pt:'Traduzido',        ru:'Переведено'},
  'badge.untranslated':  {en:'Untranslated',   zh:'未译',          'zh-TW':'未譯',          ja:'未翻訳',          ko:'미번역',          fr:'Non traduit',    de:'Unübersetzt',      es:'Sin traducir',    pt:'Não traduzido',    ru:'Не переведено'},
  'badge.failed':        {en:'Failed',         zh:'失败',          'zh-TW':'失敗',          ja:'失敗',            ko:'실패',            fr:'Échec',          de:'Fehlgeschlagen',   es:'Fallido',         pt:'Falhou',           ru:'Ошибка'},
  'badge.translating':   {en:'Translating',    zh:'翻译中',        'zh-TW':'翻譯中',        ja:'翻訳中',          ko:'번역 중',         fr:'En cours',       de:'Wird übersetzt',   es:'Traduciendo',     pt:'Traduzindo',       ru:'Переводится'},
  'stats.translated':    {en:'Translated',     zh:'已译',          'zh-TW':'已譯',          ja:'翻訳済み',        ko:'번역됨',          fr:'Traduits',       de:'Übersetzt',        es:'Traducidos',      pt:'Traduzidos',       ru:'Переведено'},
  'stats.untranslated':  {en:'Untranslated',   zh:'未译',          'zh-TW':'未譯',          ja:'未翻訳',          ko:'미번역',          fr:'Non traduits',   de:'Unübersetzt',      es:'Sin traducir',    pt:'Não traduzidos',   ru:'Не переведено'},
  'stats.failed':        {en:'Failed',         zh:'失败',          'zh-TW':'失敗',          ja:'失敗',            ko:'실패',            fr:'Échecs',         de:'Fehlgeschlagen',   es:'Fallidos',        pt:'Falhou',           ru:'Ошибок'},
  'stats.total':         {en:'Total',          zh:'共',            'zh-TW':'共',            ja:'合計',            ko:'전체',            fr:'Total',          de:'Gesamt',           es:'Total',           pt:'Total',            ru:'Всего'},
  'progress.translating':{en:'Translating {x}/{y}',zh:'翻译中 {x}/{y}','zh-TW':'翻譯中 {x}/{y}',ja:'翻訳中 {x}/{y}',ko:'번역 중 {x}/{y}',fr:'Traduction {x}/{y}',de:'Übersetze {x}/{y}',es:'Traduciendo {x}/{y}',pt:'Traduzindo {x}/{y}',ru:'Перевод {x}/{y}'},
  'progress.updating':   {en:'Updating {x}/{y}',zh:'更新中 {x}/{y}','zh-TW':'更新中 {x}/{y}',ja:'更新中 {x}/{y}',ko:'업데이트 중 {x}/{y}',fr:'Mise à jour {x}/{y}',de:'Aktualisiere {x}/{y}',es:'Actualizando {x}/{y}',pt:'Atualizando {x}/{y}',ru:'Обновление {x}/{y}'},
  'settings.title':      {en:'⚙ Settings',     zh:'⚙ 翻译设置',   'zh-TW':'⚙ 翻譯設定',   ja:'⚙ 翻訳設定',      ko:'⚙ 번역 설정',    fr:'⚙ Paramètres',  de:'⚙ Einstellungen',  es:'⚙ Ajustes',       pt:'⚙ Configurações',  ru:'⚙ Настройки'},
  'settings.provider':   {en:'AI Provider',    zh:'AI 提供商',     'zh-TW':'AI 提供商',     ja:'AIプロバイダー',  ko:'AI 제공자',       fr:'Fournisseur IA', de:'KI-Anbieter',      es:'Proveedor IA',    pt:'Provedor IA',      ru:'AI провайдер'},
  'settings.preset':     {en:'Quick preset',   zh:'快速选择预设',  'zh-TW':'快速選擇預設',  ja:'プリセット選択',  ko:'빠른 프리셋',     fr:'Préréglage',     de:'Schnellvoreinst.',es:'Preset rápido',   pt:'Predefinição',     ru:'Быстрый пресет'},
  'preset.custom':       {en:'Custom',         zh:'自定义',        'zh-TW':'自訂',          ja:'カスタム',        ko:'사용자 정의',     fr:'Personnalisé',   de:'Benutzerdefiniert',es:'Personalizado',   pt:'Personalizado',    ru:'Пользовательский'},
  'settings.baseUrlHint':{en:'OpenAI-compatible endpoint (include /v1)',zh:'OpenAI 兼容格式的接口地址（含 /v1）','zh-TW':'OpenAI 相容格式接口（含 /v1）',ja:'OpenAI互換エンドポイント（/v1含む）',ko:'OpenAI 호환 엔드포인트 (/v1 포함)',fr:'Endpoint OpenAI (avec /v1)',de:'OpenAI-kompatibler Endpunkt',es:'Endpoint compatible OpenAI',pt:'Endpoint compatível OpenAI',ru:'OpenAI-совместимый эндпоинт'},
  'settings.model':      {en:'Model name',     zh:'模型名称',      'zh-TW':'模型名稱',      ja:'モデル名',        ko:'모델 이름',       fr:'Nom du modèle',  de:'Modellname',       es:'Nombre del modelo',pt:'Nome do modelo',  ru:'Название модели'},
  'settings.params':     {en:'Parameters',     zh:'翻译参数',      'zh-TW':'翻譯參數',      ja:'翻訳パラメータ',  ko:'번역 파라미터',   fr:'Paramètres',     de:'Parameter',        es:'Parámetros',      pt:'Parâmetros',       ru:'Параметры'},
  'settings.targetLang': {en:'Target language',zh:'目标语言',      'zh-TW':'目標語言',      ja:'ターゲット言語',  ko:'대상 언어',       fr:'Langue cible',   de:'Zielsprache',      es:'Idioma destino',  pt:'Idioma alvo',      ru:'Целевой язык'},
  'settings.batch':      {en:'Batch size (chars)',zh:'批次大小（字符）','zh-TW':'批次大小（字元）',ja:'バッチサイズ（文字）',ko:'배치 크기 (문자)',fr:'Taille du lot (cars)',de:'Chargengröße (Zeichen)',es:'Tamaño lote (chars)',pt:'Tamanho lote (chars)',ru:'Размер пакета (симв.)'},
  'settings.batchHint':  {en:'Max chars per request',zh:'每次请求携带的最大字符数','zh-TW':'每次請求最大字元數',ja:'リクエストごとの最大文字数',ko:'요청당 최대 문자 수',fr:'Max chars par requête',de:'Max. Zeichen pro Anfrage',es:'Máx. chars por solicitud',pt:'Máx. chars por requisição',ru:'Макс. символов на запрос'},
  'settings.temp':       {en:'Temperature',    zh:'温度 (temperature)','zh-TW':'溫度 (temperature)',ja:'温度 (temperature)',ko:'온도 (temperature)',fr:'Température',de:'Temperatur',es:'Temperatura',pt:'Temperatura',ru:'Температура'},
  'settings.concurrent': {en:'Concurrent',     zh:'并发请求数',    'zh-TW':'並發請求數',    ja:'並行リクエスト数', ko:'동시 요청 수',   fr:'Requêtes simultanées',de:'Parallele Anfragen',es:'Solicitudes concurrentes',pt:'Requisições simultâneas',ru:'Параллельных запросов'},
  'settings.concurrentHint':{en:'Simultaneous requests',zh:'同时发送的请求数','zh-TW':'同時發送的請求數',ja:'同時送信リクエスト数',ko:'동시 전송 요청 수',fr:'Requêtes simultanées',de:'Gleichzeitige Anfragen',es:'Solicitudes simultáneas',pt:'Requisições simultâneas',ru:'Одновременных запросов'},
  'settings.delay':      {en:'Batch delay (ms)',zh:'批次间隔 (ms)', 'zh-TW':'批次間隔 (ms)', ja:'バッチ間隔 (ms)', ko:'배치 지연 (ms)',  fr:'Délai entre lots (ms)',de:'Stapelverzögerung (ms)',es:'Retraso lotes (ms)',pt:'Atraso lotes (ms)',ru:'Задержка пакетов (мс)'},
  'settings.delayHint':  {en:'Avoid rate limiting',zh:'避免触发限流','zh-TW':'避免觸發限流',ja:'レート制限を回避',ko:'속도 제한 방지',fr:'Éviter la limitation',de:'Rate-Limiting vermeiden',es:'Evitar limitación',pt:'Evitar limite de taxa',ru:'Избежать ограничений'},
  'settings.uiLang':     {en:'Interface Language',zh:'界面语言',    'zh-TW':'介面語言',      ja:'UI言語',          ko:'UI 언어',         fr:'Langue UI',      de:'UI-Sprache',        es:'Idioma UI',       pt:'Idioma UI',        ru:'Язык UI'},
  'settings.save':       {en:'Save Settings',  zh:'保存设置',      'zh-TW':'儲存設定',      ja:'設定を保存',      ko:'설정 저장',       fr:'Enregistrer',    de:'Speichern',        es:'Guardar',         pt:'Salvar',           ru:'Сохранить'},
  'btn.cancel':          {en:'Cancel',         zh:'取消',          'zh-TW':'取消',          ja:'キャンセル',      ko:'취소',            fr:'Annuler',        de:'Abbrechen',        es:'Cancelar',        pt:'Cancelar',         ru:'Отмена'},
  'btn.toggleKey':       {en:'Show/Hide',      zh:'显示/隐藏',     'zh-TW':'顯示/隱藏',     ja:'表示/非表示',     ko:'표시/숨기기',     fr:'Afficher/Masquer',de:'Anzeigen/Ausblenden',es:'Mostrar/Ocultar',pt:'Mostrar/Ocultar',  ru:'Показать/Скрыть'},
  'login.title':         {en:'Login',          zh:'登录',          'zh-TW':'登入',          ja:'ログイン',        ko:'로그인',          fr:'Connexion',      de:'Anmelden',         es:'Iniciar sesión',  pt:'Entrar',           ru:'Войти'},
  'login.guestInfo':     {en:'Guest mode: translations are not saved. Login to persist.',zh:'当前为访客模式，翻译结果不会保存到数据库。登录后可持久化记录。','zh-TW':'目前為訪客模式，翻譯結果不會儲存。登入後可持久化。',ja:'ゲストモードでは翻訳は保存されません。ログインで永続化。',ko:'게스트 모드: 번역이 저장되지 않습니다. 로그인하면 영구 저장됩니다.',fr:'Mode invité : les traductions ne sont pas sauvegardées. Connectez-vous.',de:'Gastmodus: Übersetzungen werden nicht gespeichert. Bitte anmelden.',es:'Modo invitado: las traducciones no se guardan. Inicie sesión para persistir.',pt:'Modo visitante: traduções não são salvas. Faça login para persistir.',ru:'Гостевой режим: переводы не сохраняются. Войдите для сохранения.'},
  'login.username':      {en:'Username',       zh:'用户名',        'zh-TW':'用戶名',        ja:'ユーザー名',      ko:'사용자명',        fr:"Nom d'utilisateur",de:'Benutzername',    es:'Usuario',         pt:'Nome de usuário',  ru:'Имя пользователя'},
  'login.password':      {en:'Password',       zh:'密码',          'zh-TW':'密碼',          ja:'パスワード',      ko:'비밀번호',        fr:'Mot de passe',   de:'Passwort',         es:'Contraseña',      pt:'Senha',            ru:'Пароль'},
  'login.loading':       {en:'Logging in...',  zh:'登录中...',     'zh-TW':'登入中...',     ja:'ログイン中...',   ko:'로그인 중...',    fr:'Connexion...',   de:'Anmelden...',      es:'Iniciando...',    pt:'Entrando...',      ru:'Вход...'},
  'login.emptyError':    {en:'Username and password required',zh:'请填写用户名和密码','zh-TW':'請填寫用戶名和密碼',ja:'ユーザー名とパスワードを入力してください',ko:'사용자명과 비밀번호를 입력하세요',fr:'Veuillez renseigner les deux champs',de:'Benutzername und Passwort erforderlich',es:'Usuario y contraseña requeridos',pt:'Usuário e senha obrigatórios',ru:'Требуются имя и пароль'},
  'toast.loginSuccess':  {en:'Logged in — persistence enabled',zh:'登录成功，已切换至持久化模式','zh-TW':'登入成功，已切換至持久化模式',ja:'ログイン成功、永続化モード',ko:'로그인 성공, 지속 모드로 전환',fr:'Connecté, persistance activée',de:'Angemeldet, Persistenz aktiviert',es:'Sesión iniciada, persistencia activa',pt:'Conectado, persistência ativada',ru:'Вошли, сохранение включено'},
  'toast.logoutSuccess': {en:'Logged out',     zh:'已退出登录',    'zh-TW':'已登出',        ja:'ログアウトしました',ko:'로그아웃됨',     fr:'Déconnecté',     de:'Abgemeldet',       es:'Sesión cerrada',  pt:'Desconectado',     ru:'Вышли из системы'},
  'toast.settingsSaved': {en:'Settings saved', zh:'设置已保存',    'zh-TW':'設定已儲存',    ja:'設定を保存しました',ko:'설정 저장됨',    fr:'Paramètres enregistrés',de:'Einstellungen gespeichert',es:'Ajustes guardados',pt:'Configurações salvas',ru:'Настройки сохранены'},
  'toast.deleted':       {en:'Deleted',        zh:'已删除',        'zh-TW':'已刪除',        ja:'削除しました',    ko:'삭제됨',          fr:'Supprimé',       de:'Gelöscht',         es:'Eliminado',       pt:'Excluído',         ru:'Удалено'},
  'toast.stopped':       {en:'Translation stopped',zh:'翻译已停止','zh-TW':'翻譯已停止',    ja:'翻訳を停止しました',ko:'번역 중지됨',   fr:'Traduction arrêtée',de:'Übersetzung gestoppt',es:'Traducción detenida',pt:'Tradução parada',ru:'Перевод остановлен'},
  'toast.done':          {en:'Translation complete',zh:'翻译完成','zh-TW':'翻譯完成',       ja:'翻訳完了',        ko:'번역 완료',       fr:'Traduction terminée',de:'Übersetzung abgeschlossen',es:'Traducción completada',pt:'Tradução concluída',ru:'Перевод завершён'},
  'toast.fileSaved':     {en:' saved',          zh:' 已保存',       'zh-TW':' 已儲存',       ja:' を保存しました', ko:' 저장됨',         fr:' sauvegardé',    de:' gespeichert',     es:' guardado',       pt:' salvo',           ru:' сохранён'},
  'toast.fileLoadedGuest':{en:' loaded (guest)',zh:' 已加载（访客模式）','zh-TW':' 已載入（訪客模式）',ja:' を読み込みました（ゲスト）',ko:' 로드됨 (게스트)',fr:' chargé (invité)',de:' geladen (Gast)',es:' cargado (invitado)',pt:' carregado (visitante)',ru:' загружен (гость)'},
  'toast.mergeSummary':  {en:'Updated: {a} added, {r} removed, {u} reused',zh:'已更新：新增 {a} 条，移除 {r} 条，复用翻译 {u} 条','zh-TW':'已更新：新增 {a} 筆，移除 {r} 筆，複用翻譯 {u} 筆',ja:'更新完了：追加 {a} 件、削除 {r} 件、再利用 {u} 件',ko:'업데이트됨: 추가 {a}건, 삭제 {r}건, 재사용 {u}건',fr:'Mis à jour : {a} ajoutés, {r} supprimés, {u} réutilisés',de:'Aktualisiert: {a} hinzugefügt, {r} entfernt, {u} wiederverwendet',es:'Actualizado: {a} añadidos, {r} eliminados, {u} reutilizados',pt:'Atualizado: {a} adicionados, {r} removidos, {u} reutilizados',ru:'Обновлено: добавлено {a}, удалено {r}, переиспользовано {u}'},
  'error.network':       {en:'Network error, please retry',zh:'网络错误，请重试','zh-TW':'網路錯誤，請重試',ja:'ネットワークエラー',ko:'네트워크 오류',fr:'Erreur réseau',de:'Netzwerkfehler',es:'Error de red',pt:'Erro de rede',ru:'Ошибка сети'},
  'error.baseUrl':       {en:'Please fill in Base URL',zh:'请填写 Base URL','zh-TW':'請填寫 Base URL',ja:'Base URLを入力してください',ko:'Base URL을 입력하세요',fr:'Veuillez saisir la Base URL',de:'Bitte Base URL eingeben',es:'Ingrese Base URL',pt:'Preencha a Base URL',ru:'Введите Base URL'},
  'error.loadFiles':     {en:'Failed to load file list',zh:'加载文件列表失败','zh-TW':'載入檔案清單失敗',ja:'ファイル一覧の読み込み失敗',ko:'파일 목록 로드 실패',fr:'Échec du chargement',de:'Laden fehlgeschlagen',es:'Error al cargar archivos',pt:'Falha ao carregar arquivos',ru:'Ошибка загрузки файлов'},
  'error.loadEntries':   {en:'Failed to load entries',zh:'加载条目失败','zh-TW':'載入條目失敗',ja:'条目の読み込み失敗',ko:'항목 로드 실패',fr:'Échec du chargement des entrées',de:'Laden der Einträge fehlgeschlagen',es:'Error al cargar entradas',pt:'Falha ao carregar entradas',ru:'Ошибка загрузки записей'},
  'error.uploadFailed':  {en:'Upload failed: ',zh:'上传失败: ','zh-TW':'上傳失敗: ',ja:'アップロード失敗: ',ko:'업로드 실패: ',fr:'Échec : ',de:'Fehler: ',es:'Error: ',pt:'Falha: ',ru:'Ошибка: '},
  'error.parseFailed':   {en:'Parse failed: ', zh:'解析失败: ','zh-TW':'解析失敗: ',ja:'解析失敗: ',ko:'파싱 실패: ',fr:"Erreur d'analyse : ",de:'Analysefehler: ',es:'Error de análisis: ',pt:'Falha na análise: ',ru:'Ошибка разбора: '},
  'error.mergeFailed':   {en:'Merge failed: ', zh:'合并失败: ','zh-TW':'合併失敗: ',ja:'マージ失敗: ',ko:'병합 실패: ',fr:'Échec de la fusion : ',de:'Zusammenführung fehlgeschlagen: ',es:'Error al fusionar: ',pt:'Falha na mesclagem: ',ru:'Ошибка слияния: '},
  'error.deleteFailed':  {en:'Delete failed',  zh:'删除失败',      'zh-TW':'刪除失敗',      ja:'削除に失敗',      ko:'삭제 실패',       fr:'Échec de la suppression',de:'Löschen fehlgeschlagen',es:'Error al eliminar',pt:'Falha ao excluir',ru:'Ошибка удаления'},
  'error.noApiKey':      {en:'Please configure API Key first',zh:'请先配置 API Key','zh-TW':'請先設定 API Key',ja:'API Keyを設定してください',ko:'먼저 API Key를 설정하세요',fr:"Configurez d'abord la clé API",de:'Zuerst API-Schlüssel konfigurieren',es:'Configure primero la API Key',pt:'Configure primeiro a API Key',ru:'Сначала настройте API Key'},
  'error.noEntries':     {en:'No entries to translate',zh:'没有需要翻译的条目','zh-TW':'沒有需要翻譯的條目',ja:'翻訳する項目がありません',ko:'번역할 항목이 없습니다',fr:'Aucune entrée à traduire',de:'Keine Einträge zu übersetzen',es:'No hay entradas para traducir',pt:'Nenhuma entrada para traduzir',ru:'Нет записей для перевода'},
  'error.busyTranslating':{en:'A translation is already running',zh:'正在翻译中，请稍候','zh-TW':'正在翻譯中，請稍候',ja:'翻訳中です、しばらくお待ちください',ko:'번역이 진행 중입니다',fr:'Une traduction est déjà en cours',de:'Es läuft bereits eine Übersetzung',es:'Ya hay una traducción en curso',pt:'Já há uma tradução em andamento',ru:'Перевод уже выполняется'},
  'error.busyUpdating':  {en:'A source update is already running',zh:'正在更新源文件，请稍候','zh-TW':'正在更新來源檔案，請稍候',ja:'ソース更新中です、しばらくお待ちください',ko:'소스 업데이트가 진행 중입니다',fr:'Une mise à jour est déjà en cours',de:'Es läuft bereits eine Aktualisierung',es:'Ya hay una actualización en curso',pt:'Já há uma atualização em andamento',ru:'Обновление уже выполняется'},
  'error.batchFailed':   {en:'Batch failed: ', zh:'批次失败: ','zh-TW':'批次失敗: ',ja:'バッチ失敗: ',ko:'배치 실패: ',fr:'Échec du lot : ',de:'Stapelfehler: ',es:'Error de lote: ',pt:'Falha no lote: ',ru:'Ошибка пакета: '},
  'error.noDownload':    {en:'No content to download',zh:'没有可下载的内容','zh-TW':'沒有可下載的內容',ja:'ダウンロードするコンテンツがありません',ko:'다운로드할 내용이 없습니다',fr:'Aucun contenu à télécharger',de:'Kein Inhalt zum Herunterladen',es:'Sin contenido para descargar',pt:'Sem conteúdo para baixar',ru:'Нет содержимого для скачивания'},
  'error.downloadFailed':{en:'Download failed',zh:'下载失败','zh-TW':'下載失敗',ja:'ダウンロードに失敗',ko:'다운로드 실패',fr:'Échec du téléchargement',de:'Download fehlgeschlagen',es:'Error de descarga',pt:'Falha no download',ru:'Ошибка скачивания'},
  'confirm.deleteFile':  {en:'Delete this file?',zh:'确定删除这个文件？','zh-TW':'確定刪除這個檔案？',ja:'このファイルを削除しますか？',ko:'이 파일을 삭제하겠습니까?',fr:'Supprimer ce fichier ?',de:'Diese Datei löschen?',es:'¿Eliminar este archivo?',pt:'Excluir este arquivo?',ru:'Удалить этот файл?'},
};

const UI_LANGS = [
  {code:'en',    name:'English'},
  {code:'zh',    name:'中文(简体)'},
  {code:'zh-TW', name:'中文(繁體)'},
  {code:'ja',    name:'日本語'},
  {code:'ko',    name:'한국어'},
  {code:'fr',    name:'Français'},
  {code:'de',    name:'Deutsch'},
  {code:'es',    name:'Español'},
  {code:'pt',    name:'Português'},
  {code:'ru',    name:'Русский'},
];

let uiLang = 'en';

function detectUiLang() {
  const saved = localStorage.getItem('po_ui_lang');
  if (saved && UI_LANGS.find(l => l.code === saved)) return saved;
  const nav = (navigator.language || (navigator.languages && navigator.languages[0]) || 'en').toLowerCase();
  if (nav.startsWith('zh-tw') || nav.startsWith('zh-hant')) return 'zh-TW';
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('ko')) return 'ko';
  if (nav.startsWith('fr')) return 'fr';
  if (nav.startsWith('de')) return 'de';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('pt')) return 'pt';
  if (nav.startsWith('ru')) return 'ru';
  return 'en';
}

function t(key) {
  const entry = I18N[key];
  if (!entry) return key;
  return entry[uiLang] || entry['en'] || key;
}

function applyI18n() {
  document.documentElement.lang = uiLang.toLowerCase();
  document.querySelectorAll('[data-i18n]').forEach(function(el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(function(el) {
    el.title = t(el.getAttribute('data-i18n-title'));
  });
  var ls = document.getElementById('uiLangSelect');
  if (ls) ls.value = uiLang;
}

function switchUiLang(lang) {
  uiLang = lang;
  localStorage.setItem('po_ui_lang', lang);
  applyI18n();
  updateAuthUI();
  updateHeaderBadge();
  if (S.entries.length) { renderTable(); renderStats(); }
  if (S.files.length || S.activeFileId === 'guest') renderFileList();
}

// ─── State ────────────────────────────────────────────────────────────────────
const S = {
  files: [],
  activeFileId: null,
  entries: [],        // { id: number|string, msgctxt, msgid, msgstr, status }
  filter: 'all',
  search: '',
  translating: false,
  updating: false,
  stopFlag: false,
  // auth / mode
  loggedIn: false,
  username: null,
  authEnabled: false,
  // guest-only: keep raw .po content for download reconstruction
  guestRaw: null,
  guestFilename: null,
};

// Virtual table: fixed row height keeps windowing simple/robust — see .vtable-row CSS.
const ROW_H = 40;
const ROW_OVERSCAN = 12;

let cfg = {
  preset:     'DeepSeek',
  baseUrl:    'https://api.deepseek.com',
  model:      'deepseek-chat',
  apiKey:     '',
  lang:       'Simplified Chinese',
  batch:      1000,
  temp:       0.3,
  concurrent: 1,
  delay:      300,
};

const PRESETS = {
  DeepSeek: { url: 'https://api.deepseek.com',         models: ['deepseek-chat','deepseek-reasoner'] },
  OpenAI:   { url: 'https://api.openai.com/v1',        models: ['gpt-4o','gpt-4o-mini','gpt-4-turbo','gpt-3.5-turbo'] },
  Moonshot: { url: 'https://api.moonshot.cn/v1',       models: ['moonshot-v1-8k','moonshot-v1-32k','moonshot-v1-128k'] },
  Qwen:     { url: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-turbo','qwen-plus','qwen-max','qwen-long'] },
  Zhipu:    { url: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4-flash','glm-4-air','glm-4','glm-4-plus'] },
  Gemini:   { url: 'https://generativelanguage.googleapis.com/v1beta/openai', models: ['gemini-2.0-flash','gemini-1.5-pro','gemini-1.5-flash'] },
  Claude:   { url: 'https://api.anthropic.com/v1',    models: ['claude-sonnet-4-6','claude-opus-4-8','claude-haiku-4-5'] },
  Groq:     { url: 'https://api.groq.com/openai/v1',  models: ['llama-3.3-70b-versatile','llama-3.1-8b-instant','mixtral-8x7b-32768'] },
  Custom:   { url: '',                                 models: [] },
};

// ─── Init ─────────────────────────────────────────────────────────────────────
(async function init() {
  // UI language — detect before rendering anything
  uiLang = detectUiLang();
  if (!localStorage.getItem('po_ui_lang')) {
    localStorage.setItem('po_ui_lang', uiLang);
  }
  applyI18n();

  const saved = localStorage.getItem('po_cfg_v2');
  if (saved) try { Object.assign(cfg, JSON.parse(saved)); } catch(e) {}
  updateHeaderBadge();

  // Sync quick language picker
  const ql = document.getElementById('quickLang');
  if (ql) ql.value = cfg.lang;

  await checkAuthStatus();

  const zone = document.getElementById('uploadZone');
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('drag');
    const files = [...e.dataTransfer.files].filter(f => f.name.endsWith('.po'));
    if (files.length) uploadFiles(files);
  });
})();

// ─── Header badge ─────────────────────────────────────────────────────────────
function updateHeaderBadge() {
  const dot  = document.getElementById('headerDot');
  const text = document.getElementById('headerBadgeText');
  if (cfg.apiKey) {
    dot.classList.remove('off');
    const label = cfg.preset === 'Custom' ? new URL(cfg.baseUrl).hostname : cfg.preset;
    text.textContent = label + ' · ' + cfg.model;
  } else {
    dot.classList.add('off');
    text.textContent = t('header.unconfigured');
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
async function checkAuthStatus() {
  try {
    const r = await fetch('/api/auth/status');
    const d = await r.json();
    S.loggedIn    = d.loggedIn;
    S.username    = d.username;
    S.authEnabled = d.authEnabled;
  } catch(_) { S.loggedIn = false; S.authEnabled = false; }
  updateAuthUI();
  if (S.loggedIn) { await loadServerSettings(); loadFiles(); }
}

function updateAuthUI() {
  const btnLogin  = document.getElementById('btnLogin');
  const btnLogout = document.getElementById('btnLogout');
  const strip     = document.getElementById('sidebarMode');
  const labelEl   = document.getElementById('modeLabelText');
  const subEl     = document.getElementById('modeSubText');
  const actionEl  = document.getElementById('modeActionBtn');

  if (S.loggedIn) {
    // ── Logged in ──
    btnLogin.style.display  = 'none';
    btnLogout.style.display = '';
    btnLogout.textContent   = (S.username || t('auth.user')) + ' · ' + t('auth.logout');

    strip.className   = 'sidebar-mode logged';
    labelEl.textContent = S.username || t('auth.login');
    subEl.textContent   = t('mode.logged.sub');
    actionEl.textContent = t('auth.logout');
  } else {
    // ── Guest ──
    btnLogin.style.display  = '';
    btnLogout.style.display = 'none';

    strip.className   = 'sidebar-mode guest';
    labelEl.textContent = t('mode.guest.label');
    subEl.textContent   = S.authEnabled ? t('mode.guest.sub.auth') : t('mode.guest.sub');
    actionEl.textContent = t('auth.login');
    strip.style.cursor = 'pointer';
  }
}

function openLogin() {
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
  document.getElementById('loginErr').style.display = 'none';
  document.getElementById('loginModal').classList.add('open');
  setTimeout(() => document.getElementById('loginUser').focus(), 50);
}
function closeLogin() {
  document.getElementById('loginModal').classList.remove('open');
}
function onLoginBgClick(e) {
  if (e.target === document.getElementById('loginModal')) closeLogin();
}
function toggleLoginPass() {
  const inp = document.getElementById('loginPass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

async function doLogin() {
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  const errEl    = document.getElementById('loginErr');
  const btn      = document.getElementById('btnDoLogin');

  if (!username || !password) {
    errEl.textContent = t('login.emptyError');
    errEl.style.display = '';
    return;
  }

  btn.disabled = true; btn.textContent = t('login.loading');
  errEl.style.display = 'none';

  try {
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const d = await r.json();
    if (!r.ok) {
      errEl.textContent = d.error || t('auth.login') + ' failed';
      errEl.style.display = '';
      return;
    }
    S.loggedIn = true; S.username = d.username;
    closeLogin();
    updateAuthUI();
    toast(t('toast.loginSuccess'), 'ok');
    // Load saved AI settings from server, then files
    await loadServerSettings();
    await loadFiles();
  } catch(_) {
    errEl.textContent = t('error.network');
    errEl.style.display = '';
  } finally {
    btn.disabled = false; btn.textContent = t('auth.login');
  }
}

async function doLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  S.loggedIn = false; S.username = null;
  // Clear D1-backed state, back to guest mode
  S.files = []; S.activeFileId = null; S.entries = [];
  S.guestRaw = null; S.guestFilename = null;
  renderFileList();
  document.getElementById('emptyState').style.display = 'flex';
  document.getElementById('translationView').style.display = 'none';
  updateAuthUI();
  toast(t('toast.logoutSuccess'), 'info');
}

// ─── Settings ─────────────────────────────────────────────────────────────────
function openSettings() {
  // Fill preset pills
  document.querySelectorAll('.preset-pill').forEach(p => {
    p.classList.toggle('active', p.dataset.p === cfg.preset);
  });
  document.getElementById('cfgBaseUrl').value     = cfg.baseUrl;
  document.getElementById('cfgModel').value       = cfg.model;
  document.getElementById('cfgApiKey').value      = cfg.apiKey;
  document.getElementById('cfgLang').value        = cfg.lang;
  document.getElementById('cfgBatch').value       = cfg.batch;
  document.getElementById('cfgTemp').value        = cfg.temp;
  document.getElementById('cfgConcurrent').value  = cfg.concurrent;
  document.getElementById('cfgDelay').value       = cfg.delay;
  document.getElementById('cfgUiLang').value      = uiLang;
  updateModelSuggestions(cfg.preset);
  document.getElementById('settingsModal').classList.add('open');
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('open');
}

function onModalBgClick(e) {
  if (e.target === document.getElementById('settingsModal')) closeSettings();
}

function selectPreset(name, btn) {
  document.querySelectorAll('.preset-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const p = PRESETS[name];
  if (p.url) document.getElementById('cfgBaseUrl').value = p.url;
  if (p.models.length) document.getElementById('cfgModel').value = p.models[0];
  updateModelSuggestions(name);
}

function onUrlChange() {
  // deactivate preset pills if URL edited manually
  const url = document.getElementById('cfgBaseUrl').value.trim();
  const matched = Object.entries(PRESETS).find(([,v]) => v.url && url.startsWith(v.url.split('/v1')[0]));
  document.querySelectorAll('.preset-pill').forEach(p => {
    p.classList.toggle('active', matched ? p.dataset.p === matched[0] : p.dataset.p === 'Custom');
  });
}

function updateModelSuggestions(preset) {
  const dl = document.getElementById('modelList');
  const models = PRESETS[preset]?.models || [];
  dl.innerHTML = models.map(m => '<option value="'+m+'">').join('');
}

function toggleKey() {
  const inp = document.getElementById('cfgApiKey');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function saveSettings() {
  const baseUrl = document.getElementById('cfgBaseUrl').value.trim();
  if (!baseUrl) { toast(t('error.baseUrl'), 'err'); return; }

  // detect preset from active pill
  const activePill = document.querySelector('.preset-pill.active');
  cfg.preset     = activePill ? activePill.dataset.p : 'Custom';
  cfg.baseUrl    = baseUrl;
  cfg.model      = document.getElementById('cfgModel').value.trim() || 'gpt-4o';
  cfg.apiKey     = document.getElementById('cfgApiKey').value.trim();
  cfg.lang       = document.getElementById('cfgLang').value;
  cfg.batch      = parseInt(document.getElementById('cfgBatch').value) || 1000;
  cfg.temp       = parseFloat(document.getElementById('cfgTemp').value) || 0.3;
  cfg.concurrent = parseInt(document.getElementById('cfgConcurrent').value) || 1;
  cfg.delay      = parseInt(document.getElementById('cfgDelay').value) || 300;

  localStorage.setItem('po_cfg_v2', JSON.stringify(cfg));
  // Sync quick lang picker
  const ql = document.getElementById('quickLang');
  if (ql) ql.value = cfg.lang;
  // Apply UI language if changed
  const newUiLang = document.getElementById('cfgUiLang').value;
  if (newUiLang !== uiLang) switchUiLang(newUiLang);
  updateHeaderBadge();
  // Persist to server if logged in
  if (S.loggedIn) {
    fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cfg }),
    }).catch(() => {});
  }
  closeSettings();
  toast(t('toast.settingsSaved'), 'ok');
}

// ─── Server settings ──────────────────────────────────────────────────────────
async function loadServerSettings() {
  try {
    const r = await fetch('/api/settings');
    if (!r.ok) return;
    const data = await r.json();
    if (!data.cfg) return;
    // Merge server cfg into local cfg (server wins), skip apiKey for security awareness
    Object.assign(cfg, data.cfg);
    localStorage.setItem('po_cfg_v2', JSON.stringify(cfg));
    updateHeaderBadge();
    const ql = document.getElementById('quickLang');
    if (ql) ql.value = cfg.lang;
  } catch(_) {}
}

// ─── Files ────────────────────────────────────────────────────────────────────
async function loadFiles() {
  if (!S.loggedIn) { renderFileList(); return; }
  try {
    const r = await fetch('/api/files');
    if (r.status === 401) return; // silently skip if not authed
    const data = await r.json();
    S.files = data.files || [];
    renderFileList();
  } catch(e) { toast(t('error.loadFiles'), 'err'); }
}

function renderFileList() {
  const el = document.getElementById('fileList');
  if (!S.files.length) {
    el.innerHTML = '<div style="padding:16px 8px;text-align:center;color:var(--muted);font-size:12px">'+t('files.empty')+'</div>';
    return;
  }
  el.innerHTML = S.files.map(f => {
    const pct = f.entry_count > 0 ? Math.round(f.translated_count / f.entry_count * 100) : 0;
    const active = f.id === S.activeFileId ? ' active' : '';
    return \`<div class="file-item\${active}" onclick="selectFile('\${f.id}')">
      <div style="flex:1;min-width:0">
        <div class="file-item-name" title="\${esc(f.filename)}">\${esc(f.filename)}</div>
        <div class="file-meta">
          <span>\${f.translated_count}/\${f.entry_count}</span>
          <span class="tag-lang">\${esc(f.target_lang)}</span>
        </div>
        <div class="file-prog"><div class="file-prog-inner" style="width:\${pct}%"></div></div>
      </div>
      <button class="file-del" onclick="deleteFile(event,'\${f.id}')" title="\${t('table.delete')}">×</button>
    </div>\`;
  }).join('');
}

async function selectFile(id) {
  S.activeFileId = id;
  resetScroll();
  S.filter = 'all';
  S.search = '';
  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
  renderFileList();
  await loadEntries(id);
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('translationView').style.display = 'flex';
}

async function loadEntries(fileId) {
  try {
    const r = await fetch('/api/files/'+fileId+'/entries');
    const data = await r.json();
    S.entries = data.entries || [];
    updateSrcLangChip(S.entries);
    renderTable();
    renderStats();
  } catch(e) { toast(t('error.loadEntries'), 'err'); }
}

async function deleteFile(e, id) {
  e.stopPropagation();
  if (!confirm(t('confirm.deleteFile'))) return;
  try {
    await fetch('/api/files/'+id, { method:'DELETE' });
    S.files = S.files.filter(f => f.id !== id);
    if (S.activeFileId === id) {
      S.activeFileId = null; S.entries = [];
      document.getElementById('emptyState').style.display = 'flex';
      document.getElementById('translationView').style.display = 'none';
    }
    renderFileList();
    toast(t('toast.deleted'), 'ok');
  } catch(e) { toast(t('error.deleteFailed'), 'err'); }
}

// ─── Upload ───────────────────────────────────────────────────────────────────
function handleFileSelect(input) {
  const files = [...input.files].filter(f => f.name.endsWith('.po'));
  input.value = '';
  if (files.length) uploadFiles(files);
}

async function uploadFiles(files) {
  const zone = document.getElementById('uploadZone');
  const txtEl = zone && zone.querySelector('.upl-text');
  function setUploading(on) {
    if (!zone) return;
    zone.classList.toggle('uploading', on);
    if (txtEl) txtEl.textContent = on ? t('upload.uploading') : t('upload.hint');
  }
  for (const file of files) {
    setUploading(true);
    if (S.loggedIn) {
      // ── Logged-in: save to D1 ──
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('target_lang', cfg.lang);
        const r = await fetch('/api/files', { method:'POST', body:fd });
        const data = await r.json();
        if (data.error) { toast(t('error.uploadFailed')+data.error, 'err'); continue; }
        S.files.unshift(data.file);
        renderFileList();
        toast(file.name + t('toast.fileSaved'), 'ok');
        if (!S.activeFileId) selectFile(data.file.id);
      } catch(e) { toast(t('error.uploadFailed')+e.message, 'err'); }
    } else {
      // ── Guest: parse only, keep in memory ──
      try {
        const fd = new FormData();
        fd.append('file', file);
        const r = await fetch('/api/parse', { method:'POST', body:fd });
        const data = await r.json();
        if (data.error) { toast(t('error.parseFailed')+data.error, 'err'); continue; }
        S.guestRaw      = data.rawContent;
        S.guestFilename = data.filename;
        S.activeFileId  = 'guest';
        S.entries = data.entries || [];
        resetScroll(); S.filter = 'all'; S.search = '';
        document.getElementById('searchInput').value = '';
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('translationView').style.display = 'flex';
        updateSrcLangChip(S.entries);
        renderTable(); renderStats();
        toast(file.name + t('toast.fileLoadedGuest'), 'info');
      } catch(e) { toast(t('error.parseFailed')+e.message, 'err'); }
    }
    setUploading(false);
  }
}

// ─── Merge-update (incremental) ──────────────────────────────────────────────
function entryKey(msgctxt, msgid) { return (msgctxt||'') + ' ' + msgid; }

// Pure diff: reused when an old entry with the same (msgctxt,msgid) had a translation,
// added when the key is brand new, removed when an old key has no match in newEntries.
// Shared by guest (fully local) and logged-in (local diff + chunked server writes) flows.
function mergeEntries(oldEntries, newEntries) {
  const oldMap = new Map();
  for (const e of oldEntries) oldMap.set(entryKey(e.msgctxt, e.msgid), e.msgstr);

  let added = 0, reused = 0;
  const matched = new Set();
  const merged = newEntries.map(e => {
    const key = entryKey(e.msgctxt, e.msgid);
    const old = oldMap.get(key);
    if (old !== undefined) {
      matched.add(key);
      if (old) { reused++; return { ...e, msgstr: old, status: 'translated' }; }
      return { ...e, status: 'untranslated' };
    }
    added++;
    return { ...e, status: e.msgstr ? 'translated' : 'untranslated' };
  });
  const removed = oldMap.size - matched.size;
  return { merged, added, removed, reused };
}

function handleUpdateFileSelect(input) {
  const file = input.files[0];
  input.value = '';
  if (!file || !file.name.endsWith('.po')) return;
  if (S.translating) { toast(t('error.busyTranslating'), 'info'); return; }
  if (S.activeFileId === 'guest') updateGuestFile(file);
  else if (S.activeFileId) updateSavedFile(file);
}

async function updateGuestFile(file) {
  const btn = document.getElementById('btnUpdateSource');
  if (btn) { btn.disabled = true; btn.textContent = t('upload.updating'); }
  try {
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/api/parse', { method:'POST', body:fd });
    const data = await r.json();
    if (data.error) { toast(t('error.mergeFailed')+data.error, 'err'); return; }

    const { merged, added, removed, reused } = mergeEntries(S.entries, data.entries || []);

    S.guestRaw = data.rawContent;
    S.guestFilename = data.filename;
    S.entries = merged;
    resetScroll(); S.filter = 'all'; S.search = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    updateSrcLangChip(S.entries);
    renderTable(); renderStats();
    toast(t('toast.mergeSummary').replace('{a}', added).replace('{r}', removed).replace('{u}', reused), 'ok');
  } catch(e) { toast(t('error.mergeFailed')+e.message, 'err'); }
  finally { if (btn) { btn.disabled = false; btn.textContent = t('toolbar.updateSource'); } }
}

// Logged-in flow: diff happens locally (mergeEntries), only the resulting rows are pushed
// to the server — in chunks, so we get real per-chunk progress instead of one opaque request.
async function updateSavedFile(file) {
  if (S.updating) return;
  S.updating = true;
  const btn = document.getElementById('btnUpdateSource');
  const prog = document.getElementById('runProgress');
  const progText = document.getElementById('runProgressText');
  ['btnTranslateAll','btnTranslateUntranslated'].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = true; });
  if (btn) btn.disabled = true;
  if (prog) prog.style.display = '';
  try {
    const fd = new FormData();
    fd.append('file', file);
    const parseRes = await fetch('/api/parse', { method:'POST', body:fd });
    const parseData = await parseRes.json();
    if (parseData.error) { toast(t('error.mergeFailed')+parseData.error, 'err'); return; }

    const { merged, added, removed, reused } = mergeEntries(S.entries, parseData.entries || []);

    const startRes = await fetch('/api/files/'+S.activeFileId+'/replace-start', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ filename: parseData.filename, rawContent: parseData.rawContent }),
    });
    const startData = await startRes.json();
    if (startData.error) { toast(t('error.mergeFailed')+startData.error, 'err'); return; }

    const CHUNK = 200;
    const savedEntries = [];
    let translatedCount = 0;
    for (let i = 0; i < merged.length; i += CHUNK) {
      const slice = merged.slice(i, i + CHUNK).map(e => ({ msgctxt: e.msgctxt || '', msgid: e.msgid, msgstr: e.msgstr || '' }));
      const chunkRes = await fetch('/api/files/'+S.activeFileId+'/replace-chunk', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ entries: slice, target_lang: startData.target_lang }),
      });
      const chunkData = await chunkRes.json();
      if (chunkData.error) throw new Error(chunkData.error);
      savedEntries.push(...chunkData.entries);
      translatedCount += chunkData.translatedInChunk;
      const done = Math.min(i + CHUNK, merged.length);
      if (progText) progText.textContent = t('progress.updating').replace('{x}', done).replace('{y}', merged.length);
    }

    const finishRes = await fetch('/api/files/'+S.activeFileId+'/replace-finish', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ entry_count: merged.length, translated_count: translatedCount }),
    });
    const finishData = await finishRes.json();

    const f = S.files.find(x => x.id === S.activeFileId);
    if (f && finishData.file) Object.assign(f, finishData.file);
    renderFileList();

    S.entries = savedEntries;
    resetScroll(); S.filter = 'all'; S.search = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    updateSrcLangChip(S.entries);
    renderTable(); renderStats();

    toast(t('toast.mergeSummary').replace('{a}', added).replace('{r}', removed).replace('{u}', reused), 'ok');
  } catch(e) { toast(t('error.mergeFailed')+e.message, 'err'); }
  finally {
    S.updating = false;
    ['btnTranslateAll','btnTranslateUntranslated'].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = false; });
    if (btn) btn.disabled = false;
    if (prog) prog.style.display = 'none';
  }
}

// ─── Table ────────────────────────────────────────────────────────────────────
function getFiltered() {
  let list = S.entries;
  if (S.filter !== 'all') list = list.filter(e => e.status === S.filter);
  if (S.search) {
    const q = S.search.toLowerCase();
    list = list.filter(e => e.msgid.toLowerCase().includes(q) || (e.msgstr||'').toLowerCase().includes(q));
  }
  return list;
}

// ─── Status helpers ───────────────────────────────────────────────────────────
function needsTranslation(msgid) {
  const s = (msgid || '').trim();
  if (!s) return false;
  if (s.startsWith('http://') || s.startsWith('https://')) return false;
  let hasWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c > 127) { hasWord = true; break; }
  }
  if (!hasWord) return false;
  if (s.indexOf(' ') < 0) {
    let isCode = true;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i), ch = s[i];
      if (!((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) ||
            ch === '_' || ch === '.' || ch === ':' || ch === '-' || ch === '/' || ch === '@')) {
        isCode = false; break;
      }
    }
    if (isCode) return false;
  }
  return true;
}
function computeStatus(msgid, msgstr) {
  const val = (msgstr || '').trim();
  if (!val) return 'untranslated';
  if (val === (msgid || '').trim() && needsTranslation(msgid)) return 'untranslated';
  return 'translated';
}
function detectSourceLang(entries) {
  const sample = entries.slice(0, 40).map(e => e.msgid || '').join(' ');
  if (/[぀-ヿ]/.test(sample)) return 'JA';
  if (/[가-힯]/.test(sample)) return 'KO';
  if (/[一-鿿㐀-䶿]/.test(sample)) return 'ZH';
  if (/[Ѐ-ӿ]/.test(sample)) return 'RU';
  if (/[؀-ۿ]/.test(sample)) return 'AR';
  if (/[֐-׿]/.test(sample)) return 'HE';
  if (/[ऀ-ॿ]/.test(sample)) return 'HI';
  if (/[a-zA-Z]/.test(sample)) return 'EN';
  return '';
}
function updateSrcLangChip(entries) {
  const chip = document.getElementById('srcLangChip');
  if (!chip) return;
  const lang = detectSourceLang(entries);
  chip.textContent = lang;
  chip.style.display = lang ? '' : 'none';
}

function renderTable() {
  const filtered = getFiltered();
  document.getElementById('vtableSizer').style.height = (filtered.length * ROW_H) + 'px';
  renderVisibleRows(filtered);
}

// Only the rows currently scrolled into view (+ overscan buffer) ever touch the DOM —
// row height is fixed (ROW_H / .vtable-row CSS) so the visible index range is O(1) to compute.
function renderVisibleRows(filtered) {
  const wrap = document.getElementById('tableWrap');
  const scrollTop = wrap.scrollTop;
  const viewH = wrap.clientHeight || 600;
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_H) - ROW_OVERSCAN);
  const endIdx = Math.min(filtered.length, Math.ceil((scrollTop + viewH) / ROW_H) + ROW_OVERSCAN);
  const ph = t('table.editPlaceholder');

  document.getElementById('vtableRows').innerHTML = filtered.slice(startIdx, endIdx).map((e, i) => {
    const idx = startIdx + i;
    const vId  = e.msgid  ? esc(e.msgid)  : \`<span class="cell-placeholder">\${ph}</span>\`;
    const vStr = e.msgstr ? esc(e.msgstr) : \`<span class="cell-placeholder">\${ph}</span>\`;
    return \`<div class="vtable-row vtable-row-grid" id="row-\${e.id}" style="top:\${idx*ROW_H}px">
      <div class="col-num">\${idx+1}</div>
      <div class="col-msgid">
        <div class="cell-view" onclick="startEdit(this)" title="\${esc(e.msgid||'')}">\${vId}</div>
        <textarea class="cell-edit" rows="1" oninput="autoResize(this)" onblur="commitEdit(this,'\${e.id}','msgid')">\${esc(e.msgid||'')}</textarea>
      </div>
      <div class="col-msgstr">
        <div class="cell-view" onclick="startEdit(this)" title="\${esc(e.msgstr||'')}">\${vStr}</div>
        <textarea class="cell-edit" rows="1" oninput="autoResize(this)" onblur="commitEdit(this,'\${e.id}','msgstr')">\${esc(e.msgstr||'')}</textarea>
      </div>
      <div class="col-status">\${badge(e.status)}</div>
      <div class="col-action"><button class="btn btn-ghost btn-sm" onclick="translateOne('\${e.id}')">\${t('table.translate')}</button></div>
    </div>\`;
  }).join('');
}

let _scrollRaf = null;
function onTableScroll() {
  if (_scrollRaf) return;
  _scrollRaf = requestAnimationFrame(() => { _scrollRaf = null; renderVisibleRows(getFiltered()); });
}
function resetScroll() {
  const wrap = document.getElementById('tableWrap');
  if (wrap) wrap.scrollTop = 0;
}
(function bindTableScroll() {
  const wrap = document.getElementById('tableWrap');
  if (wrap) wrap.addEventListener('scroll', onTableScroll);
  window.addEventListener('resize', onTableScroll);
})();

function startEdit(viewEl) {
  const td = viewEl.parentElement;
  const ta = td.querySelector('.cell-edit');
  viewEl.style.display = 'none';
  ta.style.display = 'block';
  autoResize(ta);
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
}

async function commitEdit(ta, id, field) {
  const td = ta.parentElement;
  const viewEl = td.querySelector('.cell-view');
  ta.style.display = 'none';
  viewEl.style.display = '';
  const value = ta.value;
  const e = S.entries.find(x => String(x.id) === String(id));
  if (!e) return;
  const prev = e[field] || '';
  if (value === prev) return;
  e[field] = value;
  if (field === 'msgstr') {
    e.status = value.trim() ? 'translated' : 'untranslated';
  }
  const ph = t('table.editPlaceholder');
  viewEl.innerHTML = value ? esc(value) : \`<span class="cell-placeholder">\${ph}</span>\`;
  setRowBadge(id, e.status);
  renderStats();
  await persistEntry(id, field, value, field === 'msgstr' ? e.status : null);
}

function updateCellDisplay(id, field, value) {
  const row = document.getElementById('row-' + id);
  if (!row) return;
  const col = row.querySelector(field === 'msgid' ? '.col-msgid' : '.col-msgstr');
  if (!col) return;
  const ta = col.querySelector('.cell-edit');
  const viewEl = col.querySelector('.cell-view');
  if (ta) { ta.value = value; autoResize(ta); }
  if (viewEl) {
    const ph = t('table.editPlaceholder');
    viewEl.innerHTML = value ? esc(value) : \`<span class="cell-placeholder">\${ph}</span>\`;
  }
}

function badge(s) {
  if (s==='translated')  return '<span class="badge badge-done">'+t('badge.translated')+'</span>';
  if (s==='failed')      return '<span class="badge badge-fail">'+t('badge.failed')+'</span>';
  if (s==='translating') return '<span class="badge badge-ing">'+t('badge.translating')+'</span>';
  return '<span class="badge badge-todo">'+t('badge.untranslated')+'</span>';
}

function setFilter(f,btn) {
  S.filter=f; resetScroll();
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderTable();
}
function onSearch(val) { S.search=val; resetScroll(); renderTable(); }
// Capped, not unlimited growth — an edit textarea that grows past the fixed row height
// would break the virtual table's positioning math. Long content scrolls internally instead.
function autoResize(ta) { ta.style.height='auto'; ta.style.height=Math.min(ta.scrollHeight,150)+'px'; }

async function switchTargetLang(lang) {
  cfg.lang = lang;
  localStorage.setItem('po_cfg_v2', JSON.stringify(cfg));
  if (S.loggedIn) {
    fetch('/api/settings', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({cfg})}).catch(()=>{});
  }
  // If no active file, nothing else to do
  if (!S.activeFileId) return;

  if (S.activeFileId === 'guest') {
    // Guest: clear all msgstr since we have no cache for other languages
    S.entries.forEach(e => { e.msgstr = ''; e.status = 'untranslated'; });
    renderTable(); renderStats();
    return;
  }

  // Logged-in: ask server to reload entries from cache for new language
  if (!S.loggedIn) return;
  const ql = document.getElementById('quickLang');
  if (ql) ql.disabled = true;
  try {
    await fetch('/api/files/' + S.activeFileId + '/switch-lang', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({lang}),
    });
    await loadEntries(S.activeFileId);
    toast(lang, 'info');
  } catch(e) {
    toast('切换失败', 'err');
  } finally {
    if (ql) ql.disabled = false;
  }
}

function renderStats() {
  const total=S.entries.length,
        done=S.entries.filter(e=>e.status==='translated').length,
        todo=S.entries.filter(e=>e.status==='untranslated').length,
        fail=S.entries.filter(e=>e.status==='failed').length;
  document.getElementById('statsBar').innerHTML =
    \`<span class="stat"><span class="stat-dot dot-done"></span><b>\${done}</b> \${t('stats.translated')}</span>
     <span class="stat"><span class="stat-dot dot-todo"></span><b>\${todo}</b> \${t('stats.untranslated')}</span>
     <span class="stat"><span class="stat-dot dot-fail"></span><b>\${fail}</b> \${t('stats.failed')}</span>
     <span class="stat"><span class="stat-dot dot-total"></span><b>\${total}</b> \${t('stats.total')}</span>\`;
  if (!S.translating) {
    // While a translation run is active, startTranslation() owns this bar's width
    // (run progress) instead of the aggregate done/total ratio — see there.
    const pct = total>0 ? done/total*100 : 0;
    document.getElementById('progressInner').style.width = pct+'%';
  }
  const f = S.files.find(x=>x.id===S.activeFileId);
  if (f) { f.translated_count=done; f.entry_count=total; renderFileList(); }
}

// ─── Persist Entry ────────────────────────────────────────────────────────────
// status=null → manual edit (preserve server status); status=string → explicit status change
async function persistEntry(id, field, value, status) {
  const e = S.entries.find(x => String(x.id) === String(id));
  if (!e || !S.loggedIn || typeof e.id !== 'number') return;
  try {
    let body;
    if (field === 'msgid') {
      body = { msgid: value };
    } else if (status !== null) {
      body = { msgstr: value, status };
    } else {
      body = { msgstr: value };
    }
    await fetch('/api/entries/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch(_) {}
}
function setRowBadge(id, status) {
  const row=document.getElementById('row-'+id);
  if (!row) return;
  const c=row.querySelector('.col-status');
  if (c) c.innerHTML=badge(status);
}

// ─── Translation ──────────────────────────────────────────────────────────────
async function translateOne(id) {
  if (!cfg.apiKey) { openSettings(); toast(t('error.noApiKey'), 'err'); return; }
  const e = S.entries.find(x=>String(x.id)===String(id));
  if (!e) return;
  setRowBadge(id,'translating');
  try {
    const results = await callTranslate([{id:e.id, msgid:e.msgid}]);
    if (results[0]) {
      e.msgstr = results[0].msgstr;
      e.status = 'translated';
      setRowBadge(id, 'translated');
      updateCellDisplay(id, 'msgstr', e.msgstr);
      renderStats();
    }
  } catch(err) { e.status='failed'; setRowBadge(id,'failed'); toast(err.message,'err'); }
}

async function translateAll()          { await startTranslation(S.entries); }
async function translateUntranslated() { await startTranslation(S.entries.filter(e=>e.status==='untranslated'||e.status==='failed')); }

function stopTranslation() { S.stopFlag = true; }

async function startTranslation(entries) {
  if (!cfg.apiKey) { openSettings(); toast(t('error.noApiKey'), 'err'); return; }
  if (S.translating) return;
  if (S.updating) { toast(t('error.busyUpdating'), 'info'); return; }
  if (!entries.length) { toast(t('error.noEntries'), 'info'); return; }

  S.translating=true; S.stopFlag=false;
  const runTotal = entries.length;
  let processed = 0;
  const prog = document.getElementById('runProgress');
  const progText = document.getElementById('runProgressText');
  const progressInner = document.getElementById('progressInner');
  const updateRunProgress = () => {
    if (progText) progText.textContent = t('progress.translating').replace('{x}', processed).replace('{y}', runTotal);
    if (progressInner) progressInner.style.width = (runTotal>0 ? processed/runTotal*100 : 0)+'%';
  };
  ['btnTranslateAll','btnTranslateUntranslated','btnUpdateSource'].forEach(id=>{ document.getElementById(id).disabled=true; });
  document.getElementById('btnStop').style.display='';
  if (prog) prog.style.display = '';
  updateRunProgress();

  try {
    // Build batches
    const batches=[]; let cur=[],chars=0;
    for (const e of entries) {
      if (chars+e.msgid.length>cfg.batch && cur.length) { batches.push(cur); cur=[]; chars=0; }
      cur.push(e); chars+=e.msgid.length;
    }
    if (cur.length) batches.push(cur);

    // Process with concurrency
    const concur = Math.max(1, cfg.concurrent||1);
    for (let i=0; i<batches.length && !S.stopFlag; i+=concur) {
      const chunk = batches.slice(i, i+concur);
      // mark all as translating
      chunk.flat().forEach(e=>{ e.status='translating'; setRowBadge(e.id,'translating'); });

      await Promise.all(chunk.map(async batch => {
        try {
          const results = await callTranslate(batch.map(e=>({id:e.id, msgid:e.msgid})));
          for (const r of results) {
            const entry=S.entries.find(x=>String(x.id)===String(r.id));
            if (entry) {
              entry.msgstr = r.msgstr;
              entry.status = 'translated';
              setRowBadge(r.id, 'translated');
              updateCellDisplay(r.id, 'msgstr', entry.msgstr);
            }
          }
        } catch(err) {
          batch.forEach(e=>{ e.status='failed'; setRowBadge(e.id,'failed'); });
          toast(t('error.batchFailed')+err.message,'err');
        } finally {
          processed += batch.length;
        }
      }));

      updateRunProgress();
      renderStats();
      if (i+concur<batches.length && cfg.delay>0) await sleep(cfg.delay);
    }
    toast(S.stopFlag ? t('toast.stopped') : t('toast.done'),'ok');
  } finally {
    S.translating=false; S.stopFlag=false;
    ['btnTranslateAll','btnTranslateUntranslated','btnUpdateSource'].forEach(id=>{ document.getElementById(id).disabled=false; });
    document.getElementById('btnStop').style.display='none';
    if (prog) prog.style.display = 'none';
    renderStats();
  }
}

async function callTranslate(items) {
  const r = await fetch('/api/translate', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      items,
      apiKey:      cfg.apiKey,
      baseUrl:     cfg.baseUrl,
      model:       cfg.model,
      temperature: cfg.temp,
      targetLanguage: cfg.lang,
    }),
  });
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  return data.results;
}

// ─── Download ─────────────────────────────────────────────────────────────────
async function downloadFile() {
  if (!S.activeFileId) return;
  try {
    let r;
    if (S.loggedIn && S.activeFileId !== 'guest') {
      // D1-backed download
      r = await fetch('/api/files/'+S.activeFileId+'/download');
    } else {
      // Guest: send raw + translations to server for reconstruction
      if (!S.guestRaw) { toast(t('error.noDownload'), 'err'); return; }
      const translations = {};
      for (const e of S.entries) if (e.msgstr) translations[e.msgid] = e.msgstr;
      r = await fetch('/api/download-guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawContent: S.guestRaw, translations, filename: S.guestFilename }),
      });
    }
    if (!r.ok) { toast(t('error.downloadFailed'),'err'); return; }
    const blob = await r.blob();
    const f = S.files.find(x=>x.id===S.activeFileId);
    const base = f ? f.filename : (S.guestFilename || 'translated');
    const name = base.replace(/\\.po$/i,'')+'_translated.po';
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'),{href:url,download:name}).click();
    URL.revokeObjectURL(url);
  } catch(e) { toast(t('error.downloadFailed')+': '+e.message,'err'); }
}

// ─── Utils ────────────────────────────────────────────────────────────────────
function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }
function toast(msg, type='info') {
  const c=document.getElementById('toastContainer');
  const t=document.createElement('div');
  t.className='toast toast-'+type; t.textContent=msg;
  c.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),250); },3000);
}
</script>
</body>
</html>`;
}
