/**
 * Nroma — Supabase Keep-Alive Cron Endpoint
 * Path: /api/cron/supabase-keepalive
 *
 * Invoked once daily via Vercel Cron Jobs (0 8 * * *) to generate legitimate
 * read activity on the Supabase PostgreSQL database, helping prevent inactivity-based
 * pausing on Supabase's Free plan.
 *
 * Security & Architecture:
 * - Serverless SSR execution only (never prerendered / static).
 * - Authenticated via Vercel's automated `Authorization: Bearer <CRON_SECRET>`.
 * - Constant-time token verification to mitigate timing attacks.
 * - Least-privilege query against public.brand_logos using PUBLIC_SUPABASE_ANON_KEY.
 * - Zero write operations (never pollutes database with heartbeat/log rows).
 * - Bounded 8-second timeout via AbortController.
 * - Cache-Control: no-store to prevent edge/CDN response caching.
 */
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export const prerender = false;

/**
 * Performs a constant-time comparison of two strings to prevent timing side-channel attacks.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Standard headers applied to all responses from this endpoint.
 */
const NO_CACHE_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
};

/**
 * Handles incoming GET requests dispatched by Vercel Cron.
 *
 * @param {import('astro').APIContext} context
 * @returns {Promise<Response>}
 */
export async function GET(context) {
  const requestStart = Date.now();
  const timestamp = new Date().toISOString();

  // 1. Resolve environment configuration
  const env = (typeof process !== 'undefined' && process.env)
    ? process.env
    : (typeof import.meta !== 'undefined' && import.meta.env)
      ? import.meta.env
      : {};

  const cronSecret = env.CRON_SECRET
    || (typeof import.meta !== 'undefined' && import.meta.env?.CRON_SECRET);

  const supabaseUrl = env.PUBLIC_SUPABASE_URL
    || (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SUPABASE_URL);

  const supabaseAnonKey = env.PUBLIC_SUPABASE_ANON_KEY
    || (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SUPABASE_ANON_KEY);

  // 2. Fail closed if required server/Supabase configuration is missing
  if (!cronSecret || typeof cronSecret !== 'string' || cronSecret.trim().length === 0 || !supabaseUrl || !supabaseAnonKey) {
    console.error(JSON.stringify({
      event: 'supabase_keepalive',
      outcome: 'config_error',
      status: 500,
      timestamp,
      message: 'Required server or Supabase environment variables are missing',
    }));
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Server configuration error',
        timestamp,
      }),
      {
        status: 500,
        headers: NO_CACHE_HEADERS,
      }
    );
  }

  // 3. Authenticate Bearer token from Authorization header (never log header/secret)
  const authHeader = context.request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    console.warn(JSON.stringify({
      event: 'supabase_keepalive',
      outcome: 'unauthorized',
      status: 401,
      timestamp,
      reason: 'missing_bearer_token',
    }));
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Unauthorized',
        timestamp,
      }),
      {
        status: 401,
        headers: {
          ...NO_CACHE_HEADERS,
          'WWW-Authenticate': 'Bearer realm="cron"',
        },
      }
    );
  }

  const token = authHeader.slice(7).trim();
  if (!timingSafeEqual(token, cronSecret.trim())) {
    console.warn(JSON.stringify({
      event: 'supabase_keepalive',
      outcome: 'unauthorized',
      status: 401,
      timestamp,
      reason: 'invalid_token',
    }));
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Unauthorized',
        timestamp,
      }),
      {
        status: 401,
        headers: {
          ...NO_CACHE_HEADERS,
          'WWW-Authenticate': 'Bearer realm="cron"',
        },
      }
    );
  }

  // 4. Perform lightweight database read with a bounded 8-second timeout
  const abortController = new AbortController();
  const timeoutMs = 8000;
  const timeoutId = setTimeout(() => abortController.abort(), timeoutMs);

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const queryStart = Date.now();

    // Query a single non-sensitive row from public.brand_logos (respects RLS)
    const { data, error } = await supabase
      .from('brand_logos')
      .select('id, updated_at')
      .limit(1)
      .abortSignal(abortController.signal);

    clearTimeout(timeoutId);
    const queryDurationMs = Date.now() - queryStart;
    const totalDurationMs = Date.now() - requestStart;

    if (error) {
      console.error(JSON.stringify({
        event: 'supabase_keepalive',
        outcome: 'db_query_error',
        status: 502,
        timestamp,
        queryDurationMs,
        totalDurationMs,
        errorCode: error.code || 'unknown',
      }));
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Database query failed',
          timestamp,
          durationMs: queryDurationMs,
        }),
        {
          status: 502,
          headers: NO_CACHE_HEADERS,
        }
      );
    }

    if (!data || !Array.isArray(data) || data.length === 0) {
      console.error(JSON.stringify({
        event: 'supabase_keepalive',
        outcome: 'db_empty_result',
        status: 502,
        timestamp,
        queryDurationMs,
        totalDurationMs,
      }));
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Database returned no rows',
          timestamp,
          durationMs: queryDurationMs,
        }),
        {
          status: 502,
          headers: NO_CACHE_HEADERS,
        }
      );
    }

    // 5. Successful database read
    console.info(JSON.stringify({
      event: 'supabase_keepalive',
      outcome: 'success',
      status: 200,
      timestamp,
      queryDurationMs,
      totalDurationMs,
      rowsRead: data.length,
    }));

    return new Response(
      JSON.stringify({
        success: true,
        status: 'active',
        timestamp,
        durationMs: queryDurationMs,
      }),
      {
        status: 200,
        headers: NO_CACHE_HEADERS,
      }
    );
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err?.name === 'AbortError' || abortController.signal.aborted;
    const totalDurationMs = Date.now() - requestStart;

    console.error(JSON.stringify({
      event: 'supabase_keepalive',
      outcome: isTimeout ? 'db_timeout' : 'db_connection_error',
      status: 503,
      timestamp,
      totalDurationMs,
      timeoutMs: isTimeout ? timeoutMs : undefined,
    }));

    return new Response(
      JSON.stringify({
        success: false,
        error: isTimeout ? 'Database request timed out' : 'Database unavailable',
        timestamp,
        durationMs: totalDurationMs,
      }),
      {
        status: 503,
        headers: NO_CACHE_HEADERS,
      }
    );
  }
}

/**
 * Rejects non-GET requests with HTTP 405 Method Not Allowed.
 *
 * @returns {Response}
 */
export async function ALL() {
  return new Response(
    JSON.stringify({
      success: false,
      error: 'Method Not Allowed',
    }),
    {
      status: 405,
      headers: {
        ...NO_CACHE_HEADERS,
        'Allow': 'GET',
      },
    }
  );
}

