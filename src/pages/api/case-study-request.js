/**
 * Nroma — Case Study Request API Endpoint
 *
 * Secure server-side handler for case study inquiries.
 * Dispatches internal notification to marketing@nroma.co via Resend.
 * Compatible with Astro SSR and Vercel serverless functions.
 */

export const prerender = false;

// Simple in-memory rate limiting map (IP -> timestamp)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

/**
 * Validates international phone format
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.trim().replace(/[\s\-\(\)]/g, '');
  // Matches international format: optional + followed by 7 to 15 digits
  return /^\+?[0-9]{7,15}$/.test(cleaned);
}

/**
 * Escapes HTML to prevent injection in email templates
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Generates branded HTML email template
 */
function buildEmailTemplate({ name, phone, projectName, timestamp, sourceUrl, locale }) {
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeProject = escapeHtml(projectName);
  const safeUrl = escapeHtml(sourceUrl || 'https://nroma.co');
  const safeLocale = locale === 'ar' ? 'العربية (AR)' : 'English (EN)';

  return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Case Study Request</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0d0d12; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f0f0f2;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0d0d12; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 580px; background-color: #16161f; border: 1px solid #2a2a38; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
          
          <!-- Header Banner -->
          <tr>
            <td style="padding: 32px 32px 24px 32px; background: linear-gradient(135deg, #1b162f 0%, #16161f 100%); border-bottom: 2px solid #6d40db;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
                      نروما <span style="color: #6d40db;">•</span> NROMA
                    </span>
                    <span style="display: block; font-size: 11px; font-weight: 700; color: #d7ff7b; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 4px;">
                      طلب دراسة حالة جديدة
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 32px;">
              <h1 style="font-size: 18px; font-weight: 700; color: #ffffff; margin: 0 0 16px 0; line-height: 1.4;">
                تم استلام طلب جديد لدراسة الحالة الكاملة
              </h1>
              <p style="font-size: 14px; color: #9ca3af; margin: 0 0 24px 0; line-height: 1.6;">
                قام أحد زوار الموقع بطلب الاطلاع على دراسة الحالة التفصيلية للمشروع التالي:
              </p>

              <!-- Highlight Project Card -->
              <div style="background-color: #201e2e; border: 1px solid #6d40db; border-radius: 8px; padding: 16px 20px; margin-bottom: 28px;">
                <span style="display: block; font-size: 11px; color: #d7ff7b; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; margin-bottom: 4px;">
                  المشروع المطلوب
                </span>
                <span style="display: block; font-size: 18px; font-weight: 800; color: #ffffff;">
                  ${safeProject}
                </span>
              </div>

              <!-- Details Table -->
              <table width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 28px; border-collapse: separate; border-spacing: 0;">
                <tr>
                  <td style="padding: 12px 14px; background-color: #1b1b24; border-bottom: 1px solid #2a2a38; color: #9ca3af; font-size: 13px; width: 35%; font-weight: 600;">
                    اسم العميل
                  </td>
                  <td style="padding: 12px 14px; background-color: #1b1b24; border-bottom: 1px solid #2a2a38; color: #ffffff; font-size: 14px; font-weight: 600;">
                    ${safeName}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; background-color: #16161f; border-bottom: 1px solid #2a2a38; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    رقم الجوال
                  </td>
                  <td style="padding: 12px 14px; background-color: #16161f; border-bottom: 1px solid #2a2a38; color: #d7ff7b; font-size: 14px; font-weight: 700; direction: ltr; text-align: right;">
                    <a href="tel:${safePhone}" style="color: #d7ff7b; text-decoration: none;">${safePhone}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; background-color: #1b1b24; border-bottom: 1px solid #2a2a38; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    وقت وتاريخ الطلب
                  </td>
                  <td style="padding: 12px 14px; background-color: #1b1b24; border-bottom: 1px solid #2a2a38; color: #ffffff; font-size: 13px;">
                    ${escapeHtml(timestamp)}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; background-color: #16161f; border-bottom: 1px solid #2a2a38; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    لغة التصفح
                  </td>
                  <td style="padding: 12px 14px; background-color: #16161f; border-bottom: 1px solid #2a2a38; color: #ffffff; font-size: 13px;">
                    ${safeLocale}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 14px; background-color: #1b1b24; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    رابط الصفحة
                  </td>
                  <td style="padding: 12px 14px; background-color: #1b1b24; color: #8b6ae0; font-size: 12px; word-break: break-all;">
                    <a href="${safeUrl}" style="color: #8b6ae0; text-decoration: none;">${safeUrl}</a>
                  </td>
                </tr>
              </table>

              <!-- Notice -->
              <p style="font-size: 12px; color: #6b7280; line-height: 1.5; margin: 0; padding: 12px; background-color: #121218; border-radius: 6px;">
                * ملاحظة أمنية: لم يتم إرسال أي وثائق سرية أو تقارير داخلية للعميل مباشرة. يُرجى مراجعة الطلب والتواصل معه يدوياً وفق إجراءات وكالة نروما المعتمدة.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 32px; background-color: #121218; border-top: 1px solid #242430; text-align: center;">
              <p style="font-size: 11px; color: #6b7280; margin: 0;">
                نظام إشعارات وكالة نروما — Nroma Agency Notification Engine
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * POST handler
 */
export async function POST({ request, clientAddress }) {
  try {
    // 1. IP Rate Limiting
    const ip = clientAddress || 'unknown';
    const now = Date.now();
    const clientRequests = rateLimitMap.get(ip) || [];
    const recentRequests = clientRequests.filter((time) => now - time < RATE_LIMIT_WINDOW_MS);

    if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Too many requests. Please try again in a few moments.'
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }
    recentRequests.push(now);
    rateLimitMap.set(ip, recentRequests);

    // 2. Parse JSON body
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid JSON payload.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { name, phone, projectName, locale, sourceUrl, _hp } = body;

    // 3. Honeypot check for bots
    if (_hp) {
      // Return fake 200 to drop bot submissions silently
      return new Response(
        JSON.stringify({ success: true, message: 'Request accepted.' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Validate Inputs
    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid name provided.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!isValidPhone(phone)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid phone number format.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!projectName || typeof projectName !== 'string' || projectName.trim().length < 2) {
      return new Response(
        JSON.stringify({ success: false, error: 'Project name is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Check Resend configuration
    const env = (typeof process !== 'undefined' && process.env) ? process.env : (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
    const resendApiKey = env.RESEND_API_KEY;
    
    if (!resendApiKey) {
      console.error('RESEND_API_KEY is not configured in environment variables.');
      return new Response(
        JSON.stringify({ success: false, error: 'Email service configuration missing.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Sender configuration (must always be from verified domain @nroma.co)
    let fromEmail = 'Naroma Agency <marketing@nroma.co>';
    if (env.RESEND_FROM_EMAIL && env.RESEND_FROM_EMAIL.includes('@nroma.co')) {
      fromEmail = env.RESEND_FROM_EMAIL.includes('<')
        ? env.RESEND_FROM_EMAIL
        : `Naroma Agency <${env.RESEND_FROM_EMAIL.trim()}>`;
    }

    // Recipients configuration (loaded directly from .env: CONTACT_NOTIFICATION_EMAIL)
    const configuredTo = env.CONTACT_NOTIFICATION_EMAIL;
    let recipients = [];

    if (configuredTo && typeof configuredTo === 'string') {
      recipients = configuredTo
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0 && e.includes('@'));
    }

    // Fallback if CONTACT_NOTIFICATION_EMAIL is missing from environment
    if (recipients.length === 0) {
      recipients = ['marketing@nroma.co'];
    }

    const cleanProjectName = projectName.trim();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    // Formatted timestamp in KSA/UTC time
    const timestamp = new Intl.DateTimeFormat('ar-SA', {
      dateStyle: 'full',
      timeStyle: 'medium',
      timeZone: 'Asia/Riyadh'
    }).format(new Date());

    const emailSubject = `New Case Study Request — ${cleanProjectName}`;
    const emailHtml = buildEmailTemplate({
      name: cleanName,
      phone: cleanPhone,
      projectName: cleanProjectName,
      timestamp: `${timestamp} (Riyadh Time)`,
      sourceUrl: sourceUrl || 'https://nroma.co',
      locale: locale || 'ar'
    });

    // Optional reply-to address from .env
    const replyTo = env.RESEND_REPLY_TO || (env.RESEND_FROM_EMAIL ? env.RESEND_FROM_EMAIL.trim() : undefined);

    // 6. Send Email via Resend REST API
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject: emailSubject,
        html: emailHtml
      })
    });

    const resendResult = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error('Resend API error:', resendResult);
      return new Response(
        JSON.stringify({
          success: false,
          error: resendResult?.message || 'Failed to dispatch notification email.'
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 7. Successful Confirmation
    return new Response(
      JSON.stringify({
        success: true,
        id: resendResult.id,
        message: 'Case study request dispatched successfully.'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('Unexpected error in case-study-request handler:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'An unexpected server error occurred.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
