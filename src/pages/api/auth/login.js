/**
 * Nroma — Admin Login API Endpoint
 *
 * Handles admin authentication via Supabase Auth.
 * Enforces server-side admin role authorization, rate limiting,
 * generic error reporting, and secure cookie session persistence.
 */
import { createAstroSupabaseClient } from '../../../lib/supabase/server.js';

export const prerender = false;

// Simple in-memory rate limiting map (IP -> failed attempt timestamps)
const failedAttemptsMap = new Map();
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_FAILED_ATTEMPTS = 5;

/**
 * Checks and records rate limiting per IP address.
 * @param {string} ip
 * @returns {boolean} true if request is allowed, false if blocked
 */
function isRateLimitExceeded(ip) {
  const now = Date.now();
  const attempts = failedAttemptsMap.get(ip) || [];
  const recentAttempts = attempts.filter((time) => now - time < RATE_LIMIT_WINDOW_MS);
  failedAttemptsMap.set(ip, recentAttempts);
  return recentAttempts.length >= MAX_FAILED_ATTEMPTS;
}

/**
 * Records a failed attempt for the IP.
 * @param {string} ip
 */
function recordFailedAttempt(ip) {
  const attempts = failedAttemptsMap.get(ip) || [];
  attempts.push(Date.now());
  failedAttemptsMap.set(ip, attempts);
}

/**
 * Clears failed attempts upon successful login.
 * @param {string} ip
 */
function clearFailedAttempts(ip) {
  failedAttemptsMap.delete(ip);
}

/**
 * POST handler
 */
export async function POST(context) {
  const { request, clientAddress } = context;
  const ip = clientAddress || 'unknown';

  // 1. Check Rate Limit
  if (isRateLimitExceeded(ip)) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'محاولات دخول خاطئة متعددة. يُرجى الانتظار 5 دقائق قبل المحاولة مرة أخرى.',
        errorEn: 'Too many failed login attempts. Please wait 5 minutes before trying again.',
      }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 2. Parse payload safely (JSON or FormData)
  let email = '';
  let password = '';
  let remember = false;

  const contentType = request.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      const body = await request.json();
      email = typeof body.email === 'string' ? body.email.trim() : '';
      password = typeof body.password === 'string' ? body.password : '';
      remember = Boolean(body.remember);
    } else if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      email = String(formData.get('email') || '').trim();
      password = String(formData.get('password') || '');
      remember = formData.get('remember') === 'on' || formData.get('remember') === 'true';
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: 'بيانات غير صالحة.', errorEn: 'Invalid request payload.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 3. Basic Input Validation
  if (!email || !password || email.length < 5 || password.length < 6) {
    recordFailedAttempt(ip);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'يُرجى إدخال البريد الإلكتروني وكلمة المرور بشكل صحيح.',
        errorEn: 'Please enter a valid email address and password.',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 4. Authenticate with Supabase Auth
  const supabase = createAstroSupabaseClient(context);

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    recordFailedAttempt(ip);
    // Generic error: never disclose if email exists
    return new Response(
      JSON.stringify({
        success: false,
        error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        errorEn: 'Invalid email address or password.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const user = authData.user;

  // 5. Verify Database Role Authorization in public.profiles
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, email, role, status')
    .eq('id', user.id)
    .single();

  if (profileError || !profile || profile.role !== 'admin' || profile.status !== 'active') {
    // Non-admin user: invalidate the auth session immediately
    await supabase.auth.signOut();
    recordFailedAttempt(ip);

    return new Response(
      JSON.stringify({
        success: false,
        error: 'غير مصرح لك بالوصول. هذا الحساب لا يملك صلاحيات المسؤول (Admin).',
        errorEn: 'Access denied. This account does not have administrator privileges.',
      }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // 6. Authentication & Authorization Succeeded
  clearFailedAttempts(ip);

  // If user opted out of "remember me", set a session cookie policy
  if (!remember) {
    // Note: @supabase/ssr handles cookie maxAge by default, but we can customize if needed
  }

  return new Response(
    JSON.stringify({
      success: true,
      message: 'تم تسجيل الدخول بنجاح.',
      redirect: '/dashboard/',
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

