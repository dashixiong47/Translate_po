const ENC = new TextEncoder();

async function hmacSha256(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', ENC.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign']
  );
  const buf = await crypto.subtle.sign('HMAC', key, ENC.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

export async function createToken(username: string, secret: string): Promise<string> {
  const payload = btoa(JSON.stringify({ u: username, t: Date.now() }));
  const sig = await hmacSha256(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyToken(token: string, secret: string): Promise<string | null> {
  try {
    const dot = token.lastIndexOf('.');
    if (dot < 0) return null;
    const payload = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    const expected = await hmacSha256(payload, secret);
    if (expected !== sig) return null;
    const data = JSON.parse(atob(payload));
    return typeof data.u === 'string' ? data.u : null;
  } catch {
    return null;
  }
}

export async function checkPassword(input: string, expected: string): Promise<boolean> {
  // constant-time compare via HMAC
  const key = await crypto.subtle.importKey(
    'raw', ENC.encode('compare'),
    { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign']
  );
  const [a, b] = await Promise.all([
    crypto.subtle.sign('HMAC', key, ENC.encode(input)),
    crypto.subtle.sign('HMAC', key, ENC.encode(expected)),
  ]);
  const va = new Uint8Array(a), vb = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}
