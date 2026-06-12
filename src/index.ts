import { Hono } from 'hono';
import { logger } from 'hono/logger';
import type { AppType } from './types';
import { apiRoutes } from './routes/api';
import { authRoutes } from './routes/auth';
import { renderApp } from './templates/app';

const app = new Hono<AppType>();

app.use('*', logger());

app.get('/', (c) => c.html(renderApp()));

app.get('/favicon.svg', (c) => c.body(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="PO Translate"><defs><linearGradient id="pt-bg" x1="8" y1="6" x2="58" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#111827"/><stop offset="1" stop-color="#05070b"/></linearGradient><linearGradient id="pt-mark" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse"><stop stop-color="#60a5fa"/><stop offset=".58" stop-color="#22c55e"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="14" fill="url(#pt-bg)"/><rect x="4.75" y="4.75" width="54.5" height="54.5" rx="13.25" fill="none" stroke="#263241" stroke-width="1.5"/><path d="M11 22h10M11 31h8M11 40h10M11 49h7" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><path d="M24 32H43" stroke="url(#pt-mark)" stroke-width="7" stroke-linecap="round"/><path d="M37 24L46 32L37 40" fill="none" stroke="url(#pt-mark)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 11l1.6 4.4L54 17l-4.4 1.6L48 23l-1.6-4.4L42 17l4.4-1.6z" fill="#facc15"/></svg>`,
  200,
  { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }
));

app.route('/api/auth', authRoutes);
app.route('/api', apiRoutes);

export default app;
