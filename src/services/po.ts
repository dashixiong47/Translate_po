export interface ParsedEntry {
  msgctxt: string;
  msgid: string;
  msgstr: string;
}

export function entryKey(msgctxt: string, msgid: string): string {
  return (msgctxt || '') + ' ' + msgid;
}

function unquote(s: string): string {
  s = s.trim();
  if (s.startsWith('"') && s.endsWith('"')) {
    s = s.slice(1, -1);
  }
  return s
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\r/g, '\r')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function quote(s: string): string {
  const escaped = s
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r');
  return `"${escaped}"`;
}

export function parsePO(content: string): ParsedEntry[] {
  const entries: ParsedEntry[] = [];
  const lines = content.split('\n');

  let current: Partial<ParsedEntry> & { _mode?: string } = {};

  function flush() {
    if (current.msgid !== undefined && current.msgid !== '') {
      entries.push({
        msgctxt: current.msgctxt ?? '',
        msgid: current.msgid,
        msgstr: current.msgstr ?? '',
      });
    }
    current = {};
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '') {
      flush();
      continue;
    }

    if (trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('msgctxt ')) {
      current._mode = 'msgctxt';
      current.msgctxt = unquote(trimmed.slice(8));
      continue;
    }

    if (trimmed.startsWith('msgid_plural ')) {
      current._mode = 'none';
      continue;
    }

    if (trimmed.startsWith('msgid ')) {
      current._mode = 'msgid';
      current.msgid = unquote(trimmed.slice(6));
      continue;
    }

    if (trimmed.startsWith('msgstr ') || trimmed.startsWith('msgstr[')) {
      current._mode = 'msgstr';
      const val = trimmed.startsWith('msgstr[')
        ? trimmed.replace(/^msgstr\[\d+\]\s*/, '')
        : trimmed.slice(7);
      if (!current.msgstr) current.msgstr = unquote(val);
      continue;
    }

    if (trimmed.startsWith('"') && current._mode) {
      const val = unquote(trimmed);
      if (current._mode === 'msgctxt') current.msgctxt = (current.msgctxt ?? '') + val;
      if (current._mode === 'msgid') current.msgid = (current.msgid ?? '') + val;
      if (current._mode === 'msgstr') current.msgstr = (current.msgstr ?? '') + val;
    }
  }

  flush();
  return entries;
}

export function compilePO(
  originalContent: string,
  translations: Record<string, string>
): string {
  const lines = originalContent.split('\n');
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('msgid ')) {
      let msgid = unquote(trimmed.slice(6));
      let j = i + 1;
      while (j < lines.length && lines[j].trim().startsWith('"')) {
        msgid += unquote(lines[j].trim());
        j++;
      }

      for (let k = i; k < j; k++) result.push(lines[k]);
      i = j;

      if (i < lines.length && (lines[i].trim().startsWith('msgstr ') || lines[i].trim().startsWith('msgstr['))) {
        let k = i + 1;
        while (k < lines.length && lines[k].trim().startsWith('"')) k++;

        const translation = msgid !== '' ? translations[msgid] : undefined;
        if (translation !== undefined && translation !== '') {
          result.push(`msgstr ${quote(translation)}`);
        } else {
          for (let m = i; m < k; m++) result.push(lines[m]);
        }
        i = k;
      }
      continue;
    }

    result.push(line);
    i++;
  }

  return result.join('\n');
}
