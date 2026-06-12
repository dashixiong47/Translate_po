CREATE TABLE IF NOT EXISTS po_files (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  target_lang TEXT NOT NULL,
  entry_count INTEGER DEFAULT 0,
  translated_count INTEGER DEFAULT 0,
  raw_content TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS po_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id TEXT NOT NULL,
  msgctxt TEXT DEFAULT '',
  msgid TEXT NOT NULL,
  msgstr TEXT DEFAULT '',
  status TEXT DEFAULT 'untranslated',
  FOREIGN KEY (file_id) REFERENCES po_files(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS translation_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  msgid TEXT NOT NULL,
  msgstr TEXT NOT NULL,
  target_lang TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(msgid, target_lang)
);

CREATE INDEX IF NOT EXISTS idx_po_entries_file_id ON po_entries(file_id);
CREATE INDEX IF NOT EXISTS idx_cache_lookup ON translation_cache(msgid, target_lang);
