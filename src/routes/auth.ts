import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { AppType } from '../types';
import { createToken, verifyToken, checkPassword } from '../services/auth';

export const authRoutes = new Hono<AppType>();

const COOKIE = 'po_session';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function getAuthUser(c: any): Promise<string | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  const secret = c.env.JWT_SECRET || 'dev-secret';
  return verifyToken(token, secret);
}

// GET /api/auth/status
authRoutes.get('/status', async (c) => {
  const username = await getAuthUser(c);
  const hasAuth = !!(c.env.ADMIN_USERNAME && c.env.ADMIN_PASSWORD);
  return c.json({ loggedIn: !!username, username: username ?? null, authEnabled: hasAuth });
});

// POST /api/auth/login
authRoutes.post('/login', async (c) => {
  const { username, password } = await c.req.json<{ username: string; password: string }>();

  const expectedUser = c.env.ADMIN_USERNAME;
  const expectedPass = c.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return c.json({ error: '未配置管理员账号，请在环境变量中设置 ADMIN_USERNAME 和 ADMIN_PASSWORD' }, 503);
  }

  const userOk = username === expectedUser;
  const passOk = await checkPassword(password, expectedPass);

  if (!userOk || !passOk) {
    return c.json({ error: '用户名或密码错误' }, 401);
  }

  const secret = c.env.JWT_SECRET || 'dev-secret';
  const token = await createToken(username, secret);

  setCookie(c, COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });

  return c.json({ ok: true, username });
});

// POST /api/auth/logout
authRoutes.post('/logout', (c) => {
  deleteCookie(c, COOKIE, { path: '/' });
  return c.json({ ok: true });
});
