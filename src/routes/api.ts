import { Hono } from 'hono';
import type { AppType } from '../types';
import { parsePO, compilePO, entryKey } from '../services/po';
import { getAuthUser } from './auth';

export const apiRoutes = new Hono<AppType>();

function uuid(): string {
  return crypto.randomUUID();
}

// ─── Guest: parse only (no D1) ────────────────────────────────────────────────
apiRoutes.post('/parse', async (c) => {
  try {
    const form = await c.req.formData();
    const file = form.get('file') as File | null;
    if (!file) return c.json({ error: 'No file provided' }, 400);
    if (!file.name.endsWith('.po')) return c.json({ error: 'Only .po files supported' }, 400);

    const rawContent = await file.text();
    const entries = parsePO(rawContent);
    if (!entries.length) return c.json({ error: 'No translatable entries found' }, 400);

    return c.json({
      filename: file.name,
      rawContent,
      entries: entries.map((e, i) => ({
        id: `guest_${i}`,
        msgctxt: e.msgctxt,
        msgid: e.msgid,
        msgstr: e.msgstr || '',
        status: e.msgstr ? 'translated' : 'untranslated',
      })),
    });
  } catch (err: any) {
    return c.json({ error: err?.message || 'Parse failed' }, 500);
  }
});

// ─── Guest: download without D1 ──────────────────────────────────────────────
apiRoutes.post('/download-guest', async (c) => {
  try {
    const { rawContent, translations, filename } = await c.req.json<{
      rawContent: string;
      translations: Record<string, string>;
      filename: string;
    }>();
    if (!rawContent) return c.json({ error: 'rawContent required' }, 400);

    const output = compilePO(rawContent, translations);
    const outName = (filename || 'translated').replace(/\.po$/i, '') + '_translated.po';

    return new Response(output, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${outName}"`,
      },
    });
  } catch (err: any) {
    return c.json({ error: err?.message || 'Download failed' }, 500);
  }
});

// ─── List files (auth required) ───────────────────────────────────────────────
apiRoutes.get('/files', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const rows = await c.env.DB.prepare(
    'SELECT id, filename, target_lang, entry_count, translated_count, created_at FROM po_files ORDER BY created_at DESC'
  ).all();
  return c.json({ files: rows.results });
});

// ─── Upload & save (auth required) ───────────────────────────────────────────
apiRoutes.post('/files', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  try {
    const form = await c.req.formData();
    const file = form.get('file') as File | null;
    const targetLang = (form.get('target_lang') as string) || 'Simplified Chinese';

    if (!file) return c.json({ error: 'No file provided' }, 400);
    if (!file.name.endsWith('.po')) return c.json({ error: 'Only .po files supported' }, 400);

    const rawContent = await file.text();
    const entries = parsePO(rawContent);

    if (!entries.length) return c.json({ error: 'No translatable entries found in file' }, 400);

    const fileId = uuid();
    const now = Date.now();

    // Upload raw .po to R2 (key: files/{fileId}/{filename})
    const r2Key = `files/${fileId}/${file.name}`;
    await c.env.FILES.put(r2Key, rawContent, {
      httpMetadata: { contentType: 'text/plain; charset=utf-8' },
    });

    // Store file record — raw_content kept empty, r2_key points to R2
    await c.env.DB.prepare(
      'INSERT INTO po_files (id, filename, target_lang, entry_count, translated_count, raw_content, r2_key, created_at) VALUES (?, ?, ?, ?, 0, \'\', ?, ?)'
    ).bind(fileId, file.name, targetLang, entries.length, r2Key, now).run();

    // Build cache map by querying in chunks of 50 (D1 param limit safe)
    const cacheMap: Record<string, string> = {};
    const CACHE_CHUNK = 50;
    for (let i = 0; i < entries.length; i += CACHE_CHUNK) {
      const chunk = entries.slice(i, i + CACHE_CHUNK).map(e => e.msgid);
      const ph = chunk.map(() => '?').join(',');
      const rows = await c.env.DB.prepare(
        `SELECT msgid, msgstr FROM translation_cache WHERE target_lang = ? AND msgid IN (${ph})`
      ).bind(targetLang, ...chunk).all();
      for (const row of (rows.results as any[])) {
        cacheMap[row.msgid] = row.msgstr;
      }
    }

    // Insert entries in batches of 50
    const BATCH = 50;
    let translatedCount = 0;
    for (let i = 0; i < entries.length; i += BATCH) {
      const slice = entries.slice(i, i + BATCH);
      const stmts = slice.map(e => {
        const cached = cacheMap[e.msgid];
        const msgstr = cached || e.msgstr || '';
        const status = msgstr ? 'translated' : 'untranslated';
        if (msgstr) translatedCount++;
        return c.env.DB.prepare(
          'INSERT INTO po_entries (file_id, msgctxt, msgid, msgstr, status) VALUES (?, ?, ?, ?, ?)'
        ).bind(fileId, e.msgctxt, e.msgid, msgstr, status);
      });
      await c.env.DB.batch(stmts);
    }

    await c.env.DB.prepare(
      'UPDATE po_files SET translated_count = ? WHERE id = ?'
    ).bind(translatedCount, fileId).run();

    return c.json({
      file: {
        id: fileId,
        filename: file.name,
        target_lang: targetLang,
        entry_count: entries.length,
        translated_count: translatedCount,
        created_at: now,
      }
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    return c.json({ error: err?.message || 'Internal server error' }, 500);
  }
});

// ─── Merge-update a file from a newer source .po (auth required) ────────────
apiRoutes.post('/files/:id/merge-update', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const fileId = c.req.param('id');
  try {
    const fileRow = await c.env.DB.prepare(
      'SELECT filename, target_lang, r2_key FROM po_files WHERE id = ?'
    ).bind(fileId).first() as { filename: string; target_lang: string; r2_key: string | null } | null;
    if (!fileRow) return c.json({ error: 'File not found' }, 404);

    const form = await c.req.formData();
    const file = form.get('file') as File | null;
    if (!file) return c.json({ error: 'No file provided' }, 400);
    if (!file.name.endsWith('.po')) return c.json({ error: 'Only .po files supported' }, 400);

    const rawContent = await file.text();
    const newEntries = parsePO(rawContent);
    if (!newEntries.length) return c.json({ error: 'No translatable entries found' }, 400);

    // Build old translation map from currently stored entries
    const oldRows = await c.env.DB.prepare(
      'SELECT msgctxt, msgid, msgstr FROM po_entries WHERE file_id = ?'
    ).bind(fileId).all<{ msgctxt: string; msgid: string; msgstr: string }>();
    const oldMap = new Map<string, string>();
    for (const row of oldRows.results) oldMap.set(entryKey(row.msgctxt, row.msgid), row.msgstr);

    // Cache lookup for genuinely new entries (not present in the old file)
    const cacheMap: Record<string, string> = {};
    const newMsgids = newEntries
      .filter(e => !oldMap.has(entryKey(e.msgctxt, e.msgid)))
      .map(e => e.msgid);
    const CHUNK = 50;
    for (let i = 0; i < newMsgids.length; i += CHUNK) {
      const chunk = newMsgids.slice(i, i + CHUNK);
      const ph = chunk.map(() => '?').join(',');
      const rows = await c.env.DB.prepare(
        `SELECT msgid, msgstr FROM translation_cache WHERE target_lang = ? AND msgid IN (${ph})`
      ).bind(fileRow.target_lang, ...chunk).all<{ msgid: string; msgstr: string }>();
      for (const row of rows.results) cacheMap[row.msgid] = row.msgstr;
    }

    let added = 0, removed = 0, reused = 0;
    const matchedKeys = new Set<string>();
    const merged = newEntries.map(e => {
      const key = entryKey(e.msgctxt, e.msgid);
      const old = oldMap.get(key);
      if (old !== undefined) {
        matchedKeys.add(key);
        if (old) { reused++; return { ...e, msgstr: old }; }
        return e;
      }
      added++;
      const cached = cacheMap[e.msgid];
      return cached ? { ...e, msgstr: cached } : e;
    });
    removed = oldMap.size - matchedKeys.size;

    // Overwrite stored raw content in R2
    const r2Key = fileRow.r2_key || `files/${fileId}/${file.name}`;
    await c.env.FILES.put(r2Key, rawContent, {
      httpMetadata: { contentType: 'text/plain; charset=utf-8' },
    });

    // Replace entries
    await c.env.DB.prepare('DELETE FROM po_entries WHERE file_id = ?').bind(fileId).run();
    const BATCH = 50;
    let translatedCount = 0;
    for (let i = 0; i < merged.length; i += BATCH) {
      const slice = merged.slice(i, i + BATCH);
      const stmts = slice.map(e => {
        const msgstr = e.msgstr || '';
        const status = msgstr ? 'translated' : 'untranslated';
        if (msgstr) translatedCount++;
        return c.env.DB.prepare(
          'INSERT INTO po_entries (file_id, msgctxt, msgid, msgstr, status) VALUES (?, ?, ?, ?, ?)'
        ).bind(fileId, e.msgctxt, e.msgid, msgstr, status);
      });
      await c.env.DB.batch(stmts);
    }

    await c.env.DB.prepare(
      'UPDATE po_files SET filename = ?, entry_count = ?, translated_count = ?, r2_key = ? WHERE id = ?'
    ).bind(file.name, merged.length, translatedCount, r2Key, fileId).run();

    return c.json({
      summary: { added, removed, reused },
      file: { id: fileId, filename: file.name, entry_count: merged.length, translated_count: translatedCount },
    });
  } catch (err: any) {
    console.error('Merge-update error:', err);
    return c.json({ error: err?.message || 'Merge failed' }, 500);
  }
});

// ─── Switch target language for a file ───────────────────────────────────────
apiRoutes.post('/files/:id/switch-lang', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const fileId = c.req.param('id');
  const { lang } = await c.req.json<{ lang: string }>();
  if (!lang) return c.json({ error: 'Missing lang' }, 400);

  await c.env.DB.prepare('UPDATE po_files SET target_lang = ? WHERE id = ?').bind(lang, fileId).run();

  const entryRows = await c.env.DB.prepare(
    'SELECT id, msgid FROM po_entries WHERE file_id = ? ORDER BY id ASC'
  ).bind(fileId).all<{ id: number; msgid: string }>();
  const entries = entryRows.results;

  // Build cache map for new language
  const cacheMap: Record<string, string> = {};
  const CHUNK = 50;
  for (let i = 0; i < entries.length; i += CHUNK) {
    const chunk = entries.slice(i, i + CHUNK).map(e => e.msgid);
    const ph = chunk.map(() => '?').join(',');
    const rows = await c.env.DB.prepare(
      `SELECT msgid, msgstr FROM translation_cache WHERE target_lang = ? AND msgid IN (${ph})`
    ).bind(lang, ...chunk).all<{ msgid: string; msgstr: string }>();
    for (const row of rows.results) cacheMap[row.msgid] = row.msgstr;
  }

  // Update all entries
  let translatedCount = 0;
  const BATCH = 50;
  for (let i = 0; i < entries.length; i += BATCH) {
    const slice = entries.slice(i, i + BATCH);
    const stmts = slice.map(e => {
      const msgstr = cacheMap[e.msgid] || '';
      const status = msgstr ? 'translated' : 'untranslated';
      if (msgstr) translatedCount++;
      return c.env.DB.prepare('UPDATE po_entries SET msgstr = ?, status = ? WHERE id = ?')
        .bind(msgstr, status, e.id);
    });
    await c.env.DB.batch(stmts);
  }

  await c.env.DB.prepare('UPDATE po_files SET translated_count = ? WHERE id = ?')
    .bind(translatedCount, fileId).run();

  return c.json({ ok: true, translatedCount });
});

// ─── Get entries (auth required) ─────────────────────────────────────────────
apiRoutes.get('/files/:id/entries', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const fileId = c.req.param('id');
  const rows = await c.env.DB.prepare(
    'SELECT id, msgctxt, msgid, msgstr, status FROM po_entries WHERE file_id = ? ORDER BY id ASC'
  ).bind(fileId).all();
  return c.json({ entries: rows.results });
});

// ─── Delete file (auth required) ─────────────────────────────────────────────
apiRoutes.delete('/files/:id', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const fileId = c.req.param('id');

  // Delete from R2 if applicable
  const row = await c.env.DB.prepare(
    'SELECT r2_key FROM po_files WHERE id = ?'
  ).bind(fileId).first() as { r2_key: string | null } | null;
  if (row?.r2_key) {
    await c.env.FILES.delete(row.r2_key);
  }

  await c.env.DB.prepare('DELETE FROM po_files WHERE id = ?').bind(fileId).run();
  return c.json({ ok: true });
});

// ─── Download (auth required) ─────────────────────────────────────────────────
apiRoutes.get('/files/:id/download', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const fileId = c.req.param('id');

  const file = await c.env.DB.prepare(
    'SELECT filename, r2_key, raw_content FROM po_files WHERE id = ?'
  ).bind(fileId).first() as { filename: string; r2_key: string | null; raw_content: string } | null;

  if (!file) return c.json({ error: 'File not found' }, 404);

  // Prefer R2; fall back to legacy raw_content column
  let rawContent: string;
  if (file.r2_key) {
    const obj = await c.env.FILES.get(file.r2_key);
    if (!obj) return c.json({ error: 'File not found in storage' }, 404);
    rawContent = await obj.text();
  } else {
    rawContent = file.raw_content;
  }

  const rows = await c.env.DB.prepare(
    'SELECT msgid, msgstr FROM po_entries WHERE file_id = ? AND status = ?'
  ).bind(fileId, 'translated').all();

  const translations: Record<string, string> = {};
  for (const row of (rows.results as any[])) {
    translations[row.msgid] = row.msgstr;
  }

  const output = compilePO(rawContent, translations);
  const outName = file.filename.replace(/\.po$/i, '_translated.po');

  return new Response(output, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${outName}"`,
    },
  });
});

// ─── User settings (auth required) ───────────────────────────────────────────
apiRoutes.get('/settings', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const row = await c.env.DB.prepare(
    'SELECT value FROM user_settings WHERE key = ?'
  ).bind('cfg').first<{ value: string }>();
  if (!row) return c.json({ cfg: null });
  try { return c.json({ cfg: JSON.parse(row.value) }); }
  catch { return c.json({ cfg: null }); }
});

apiRoutes.put('/settings', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const { cfg } = await c.req.json<{ cfg: unknown }>();
  if (!cfg) return c.json({ error: 'Missing cfg' }, 400);
  await c.env.DB.prepare(
    'INSERT INTO user_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  ).bind('cfg', JSON.stringify(cfg), Date.now()).run();
  return c.json({ ok: true });
});

// ─── Update entry (auth required) ────────────────────────────────────────────
apiRoutes.patch('/entries/:id', async (c) => {
  if (!await getAuthUser(c)) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  const body = await c.req.json<{ msgstr?: string; msgid?: string; status?: string }>();

  if (body.msgid !== undefined) {
    await c.env.DB.prepare('UPDATE po_entries SET msgid = ? WHERE id = ?')
      .bind(body.msgid, id).run();
  } else if (body.status !== undefined) {
    // AI translation: update both msgstr and status
    await c.env.DB.prepare('UPDATE po_entries SET msgstr = ?, status = ? WHERE id = ?')
      .bind(body.msgstr ?? '', body.status, id).run();
    await c.env.DB.prepare(`
      UPDATE po_files SET translated_count = (
        SELECT COUNT(*) FROM po_entries WHERE file_id = po_files.id AND status = 'translated'
      ) WHERE id = (SELECT file_id FROM po_entries WHERE id = ?)
    `).bind(id).run();
  } else {
    // Manual edit: update only msgstr, preserve existing status
    await c.env.DB.prepare('UPDATE po_entries SET msgstr = ? WHERE id = ?')
      .bind(body.msgstr ?? '', id).run();
  }

  return c.json({ ok: true });
});

// ─── Translate (proxy to AI, no auth required) ───────────────────────────────
apiRoutes.post('/translate', async (c) => {
  let body: any;
  try { body = await c.req.json(); } catch { return c.json({ error: 'Invalid JSON body' }, 400); }

  const { items, apiKey, baseUrl, model, temperature, targetLanguage } = body as {
    items: { id: number | string; msgid: string }[];
    apiKey: string;
    baseUrl: string;
    model: string;
    temperature?: number;
    targetLanguage: string;
  };

  if (!items?.length) return c.json({ error: 'No items provided' }, 400);
  if (!apiKey)        return c.json({ error: 'API key required' }, 400);
  if (!baseUrl)       return c.json({ error: 'Base URL required' }, 400);

  const loggedIn = !!(await getAuthUser(c));
  const baseURL   = baseUrl.replace(/\/$/, '');

  // D1 cache lookup — only for logged-in users (guest IDs are strings like "guest_0")
  const cacheMap: Record<string, string> = {};
  if (loggedIn) {
    const msgids = items.map(i => i.msgid);
    const CHUNK = 50;
    for (let i = 0; i < msgids.length; i += CHUNK) {
      const chunk = msgids.slice(i, i + CHUNK);
      const ph = chunk.map(() => '?').join(',');
      const rows = await c.env.DB.prepare(
        `SELECT msgid, msgstr FROM translation_cache WHERE target_lang = ? AND msgid IN (${ph})`
      ).bind(targetLanguage, ...chunk).all();
      for (const row of (rows.results as any[])) {
        cacheMap[row.msgid] = row.msgstr;
      }
    }
  }

  const results: { id: number | string; msgstr: string }[] = [];
  const needTranslate = items.filter(i => !cacheMap[i.msgid]);

  // Return from cache immediately
  for (const item of items) {
    if (cacheMap[item.msgid]) {
      results.push({ id: item.id, msgstr: cacheMap[item.msgid] });
    }
  }

  if (needTranslate.length > 0) {
    const texts = needTranslate.map(i => i.msgid);

    const messages: any[] = [
      {
        role: 'system',
        content: `You are a professional translation API. Your ONLY task is to translate text to ${targetLanguage}.

CRITICAL RULES:
1. Translate ALL text to ${targetLanguage}
2. Return ONLY valid JSON: {"translations":["..."]}
3. NO markdown, NO extra text
4. Preserve placeholders like {{0}}, {variable}, %s, %d exactly
5. Array length must match input exactly`,
      },
      { role: 'user',      content: JSON.stringify(["Hello, '{{0}}'!", "Confirm", "Settings"]) },
      { role: 'assistant', content: JSON.stringify({ translations: getExampleTranslation(targetLanguage) }) },
      { role: 'user',      content: JSON.stringify(texts) },
    ];

    const reqBody: any = {
      model,
      temperature: temperature ?? 0.3,
      max_tokens: 8192,
      response_format: { type: 'json_object' },
      messages,
    };
    if (baseURL.includes('deepseek.com')) reqBody.thinking = { type: 'disabled' };

    const resp = await fetch(`${baseURL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify(reqBody),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return c.json({ error: `AI API error ${resp.status}: ${errText}` }, 500);
    }

    const aiData: any = await resp.json();
    const rawContent: string = aiData.choices?.[0]?.message?.content || '';

    let translated: string[] = [];
    try {
      const cleaned = rawContent
        .replace(/^```json\s*/i, '').replace(/\s*```$/i, '')
        .replace(/^```\s*/i,    '').replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      translated = Array.isArray(parsed) ? parsed
        : Array.isArray(parsed.translations) ? parsed.translations : [];
    } catch {
      return c.json({ error: 'Failed to parse AI response', raw: rawContent }, 500);
    }

    if (translated.length !== texts.length) {
      return c.json({ error: `Length mismatch: expected ${texts.length}, got ${translated.length}` }, 500);
    }

    // Persist newly translated items to cache + entries
    if (loggedIn) {
      const numericItems = needTranslate.filter(i => typeof i.id === 'number');
      if (numericItems.length > 0) {
        const now = Date.now();
        const idxMap = new Map(needTranslate.map((it, idx) => [it.id, idx]));
        const cacheStmts = numericItems.map(item =>
          c.env.DB.prepare(
            'INSERT INTO translation_cache (msgid, msgstr, target_lang, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(msgid, target_lang) DO UPDATE SET msgstr=excluded.msgstr'
          ).bind(item.msgid, translated[idxMap.get(item.id)!], targetLanguage, now)
        );
        const entryStmts = numericItems.map(item =>
          c.env.DB.prepare(
            "UPDATE po_entries SET msgstr = ?, status = 'translated' WHERE id = ?"
          ).bind(translated[idxMap.get(item.id)!], item.id as number)
        );
        await c.env.DB.batch([...cacheStmts, ...entryStmts]);
      }
    }

    for (let i = 0; i < needTranslate.length; i++) {
      results.push({ id: needTranslate[i].id, msgstr: translated[i] });
    }
  }

  // Also persist cache-hit results to po_entries (so refresh shows correct status)
  if (loggedIn) {
    const cacheHitNumeric = items.filter(i => cacheMap[i.msgid] && typeof i.id === 'number');
    if (cacheHitNumeric.length > 0) {
      const BATCH = 50;
      for (let i = 0; i < cacheHitNumeric.length; i += BATCH) {
        const slice = cacheHitNumeric.slice(i, i + BATCH);
        await c.env.DB.batch(slice.map(item =>
          c.env.DB.prepare("UPDATE po_entries SET msgstr = ?, status = 'translated' WHERE id = ?")
            .bind(cacheMap[item.msgid], item.id as number)
        ));
      }
    }
    // Update translated_count
    const firstNumeric = [...items].find(i => typeof i.id === 'number');
    if (firstNumeric) {
      const fileRow = await c.env.DB.prepare('SELECT file_id FROM po_entries WHERE id = ?')
        .bind(firstNumeric.id as number).first() as { file_id: string } | null;
      if (fileRow) {
        await c.env.DB.prepare(`
          UPDATE po_files SET translated_count = (
            SELECT COUNT(*) FROM po_entries WHERE file_id = ? AND status = 'translated'
          ) WHERE id = ?
        `).bind(fileRow.file_id, fileRow.file_id).run();
      }
    }
  }

  return c.json({ results });
});

function getExampleTranslation(lang: string): string[] {
  const map: Record<string, string[]> = {
    'Japanese':           ["こんにちは、'{{0}}'！", "確認", "設定"],
    'Simplified Chinese': ["你好，'{{0}}'！",       "确认", "设置"],
    'Traditional Chinese':["你好，'{{0}}'！",       "確認", "設置"],
    'Korean':             ["안녕하세요, '{{0}}'!",  "확인", "설정"],
    'French':             ["Bonjour, '{{0}}'!",    "Confirmer", "Paramètres"],
    'German':             ["Hallo, '{{0}}'!",      "Bestätigen", "Einstellungen"],
    'Spanish':            ["Hola, '{{0}}'!",       "Confirmar", "Configuración"],
    'Russian':            ["Привет, '{{0}}'!",     "Подтвердить", "Настройки"],
  };
  return map[lang] || ["Hello, '{{0}}'!", "Confirm", "Settings"];
}
