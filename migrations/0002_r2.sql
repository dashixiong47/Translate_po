-- Add r2_key column; raw_content kept for backward-compat (old rows still readable)
ALTER TABLE po_files ADD COLUMN r2_key TEXT;
