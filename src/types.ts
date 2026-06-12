export type Env = {
  DB: D1Database;
  FILES: R2Bucket;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  JWT_SECRET?: string;
};

export type AppType = {
  Bindings: Env;
};

export type POEntry = {
  id?: number;
  file_id: string;
  msgctxt: string;
  msgid: string;
  msgstr: string;
  status: 'untranslated' | 'translated' | 'failed';
};

export type POFile = {
  id: string;
  filename: string;
  target_lang: string;
  entry_count: number;
  translated_count: number;
  created_at: number;
};
