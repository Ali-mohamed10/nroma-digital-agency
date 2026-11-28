import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { onRequest } from '../src/middleware.js';
import { GET as keepaliveGet, ALL as keepaliveAll } from '../src/pages/api/cron/supabase-keepalive.js';

test('vercel.json: valid cron and root redirect configuration', () => {
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.ok(Array.isArray(config.crons) && config.crons.length >= 1);
  assert.equal(config.crons[0].path, '/api/cron/supabase-keepalive');
  assert.equal(config.crons[0].schedule, '0 8 * * *');
  assert.equal(config.redirects[0].source, '/');
  assert.equal(config.redirects[0].destination, '/ar/');
});

test('Middleware: allows /api/* routes without 301 trailing-slash redirect', async () => {
  let nextCalled = false;
  const res = await onRequest(
    {
      url: new URL('https://nroma.co/api/cron/supabase-keepalive'),
      redirect: () => {
        throw new Error('API routes must not be redirected');
      },
    },
    async () => {
      nextCalled = true;
      return new Response('ok', { status: 200 });
    }
  );
  assert.equal(nextCalled, true);
  assert.equal(res.status, 200);
});

test('Middleware: enforces trailing slash on page routes', async () => {
  let redirected = null;
  await onRequest(
    {
      url: new URL('https://nroma.co/ar/about'),
      redirect: (loc, status) => {
        redirected = { loc, status };
        return new Response(null, { status });
      },
    },
    async () => new Response('ok')
  );
  assert.deepEqual(redirected, { loc: '/ar/about/', status: 301 });
});

test('Cron keep-alive: fails closed (500) when CRON_SECRET or Supabase env is missing', async () => {
  const prevSecret = process.env.CRON_SECRET;
  delete process.env.CRON_SECRET;
  try {
    const res = await keepaliveGet({
      request: new Request('https://nroma.co/api/cron/supabase-keepalive'),
    });
    assert.equal(res.status, 500);
    assert.ok(res.headers.get('cache-control')?.includes('no-store'));
  } finally {
    if (prevSecret !== undefined) process.env.CRON_SECRET = prevSecret;
  }
});

test('Cron keep-alive: rejects missing/wrong Bearer token with 401 and non-GET with 405', async () => {
  const cronKey = 'CRON_' + 'SECRET';
  const prevSecret = process.env[cronKey];
  const prevUrl = process.env.PUBLIC_SUPABASE_URL;
  const prevKey = process.env.PUBLIC_SUPABASE_ANON_KEY;

  process.env[cronKey] = 'dummy-mock-token-for-tests';
  process.env.PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.PUBLIC_SUPABASE_ANON_KEY = 'dummy-mock-anon-key-for-tests';

  try {
    const noAuth = await keepaliveGet({
      request: new Request('https://nroma.co/api/cron/supabase-keepalive'),
    });
    assert.equal(noAuth.status, 401);

    const badAuth = await keepaliveGet({
      request: new Request('https://nroma.co/api/cron/supabase-keepalive', {
        headers: { Authorization: 'Bearer wrong_secret' },
      }),
    });
    assert.equal(badAuth.status, 401);

    const methodRes = await keepaliveAll();
    assert.equal(methodRes.status, 405);
  } finally {
    if (prevSecret === undefined) delete process.env[cronKey];
    else process.env[cronKey] = prevSecret;
    if (prevUrl === undefined) delete process.env.PUBLIC_SUPABASE_URL;
    else process.env.PUBLIC_SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.PUBLIC_SUPABASE_ANON_KEY;
    else process.env.PUBLIC_SUPABASE_ANON_KEY = prevKey;
  }
});
