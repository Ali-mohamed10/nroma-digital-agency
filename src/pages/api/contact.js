/**
 * Nroma — Contact Form API Endpoint
 *
 * Secure server-side handler for contact page inquiries.
 * Dispatches internal notification to notification emails via Resend.
 * Compatible with Astro SSR and Vercel serverless functions.
 */

export const prerender = false;

// In-memory rate limiting map (IP -> timestamps array)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

/**
 * Validates standard email address
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  // RFC 5322 compliant regex for practical email validation
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates international phone format
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.trim().replace(/[\s\-\(\)]/g, '');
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
 * Generates branded HTML email template for contact inquiries
 */
function buildContactEmailTemplate({ name, email, phone, service, message, timestamp, sourceUrl, locale }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeService = escapeHtml(service || 'استشارة عامة / General Inquiry');
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');
  const safeUrl = escapeHtml(sourceUrl || 'https://nroma.co/ar/contact/');
  const safeLocale = locale === 'en' ? 'English (EN)' : 'العربية (AR)';

  // Clean numeric phone for direct WhatsApp quick-link
  const rawDigits = phone.replace(/[^0-9]/g, '');

  return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Contact Inquiry — Nroma</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0a0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f0f0f2; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0a0a0f; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 620px; background-color: #16161f; border: 1px solid #2a2a38; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.6);">
          
          <!-- Header Banner -->
          <tr>
            <td style="padding: 32px 32px 28px 32px; background: linear-gradient(135deg, #1f1738 0%, #16161f 100%); border-bottom: 2px solid #6d40db;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
                      نروما <span style="color: #6d40db;">•</span> NROMA
                    </span>
                    <span style="display: block; font-size: 11px; font-weight: 700; color: #d7ff7b; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 6px;">
                      رسالة تواصل جديدة عبر الموقع
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body Content -->
          <tr>
            <td style="padding: 36px 32px;">
              <h1 style="font-size: 19px; font-weight: 700; color: #ffffff; margin: 0 0 16px 0; line-height: 1.4;">
                تم استلام استفسار جديد من صفحة "تواصل معنا"
              </h1>
              <p style="font-size: 14px; color: #9ca3af; margin: 0 0 28px 0; line-height: 1.6;">
                قام أحد العملاء بملء نموذج التواصل عبر موقع وكالة نروما. تفاصيل الرسالة أدناه:
              </p>

              <!-- Requested Service Box -->
              <div style="background-color: #1f1d2e; border: 1px solid #6d40db; border-radius: 10px; padding: 18px 20px; margin-bottom: 28px;">
                <span style="display: block; font-size: 11px; color: #d7ff7b; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 4px;">
                  الخدمة أو الهدف المطلوب
                </span>
                <span style="display: block; font-size: 17px; font-weight: 800; color: #ffffff;">
                  ${safeService}
                </span>
              </div>

              <!-- Contact Information Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #1c1c28; border: 1px solid #2a2a38; border-radius: 10px; margin-bottom: 28px; overflow: hidden;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #2a2a38; width: 35%; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    اسم العميل:
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #2a2a38; color: #ffffff; font-size: 14px; font-weight: 700;">
                    ${safeName}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #2a2a38; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    البريد الإلكتروني:
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #2a2a38; font-size: 14px;">
                    <a href="mailto:${safeEmail}" style="color: #8b6ae0; text-decoration: none; font-weight: 600;">
                      ${safeEmail}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; color: #9ca3af; font-size: 13px; font-weight: 600;">
                    رقم الجوال:
                  </td>
                  <td style="padding: 16px 20px; font-size: 14px;" dir="ltr" align="right">
                    <a href="tel:${safePhone}" style="color: #d7ff7b; text-decoration: none; font-weight: 700; font-family: monospace;">
                      ${safePhone}
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Message Section -->
              <div style="margin-bottom: 28px;">
                <span style="display: block; font-size: 13px; color: #9ca3af; font-weight: 700; margin-bottom: 8px;">
                  نص الرسالة / تفاصيل المشروع:
                </span>
                <div style="background-color: #14141d; border: 1px solid #2e2e40; border-radius: 10px; padding: 20px; font-size: 14px; line-height: 1.7; color: #e5e5ea;">
                  ${safeMessage}
                </div>
              </div>

              <!-- Quick Action Buttons -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 28px;">
                <tr>
                  <td align="center" style="padding-top: 8px;">
                    <a href="mailto:${safeEmail}?subject=Re:%20Inquiry%20from%20Nroma%20Agency" style="display: inline-block; background-color: #6d40db; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 12px 24px; border-radius: 8px; margin: 4px;">
                      الرد مباشرة عبر البريد الإلكتروني
                    </a>
                    ${rawDigits ? `
                    <a href="https://wa.me/${rawDigits}" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 12px 24px; border-radius: 8px; margin: 4px;">
                      محادثة عبر واتساب
                    </a>
                    ` : ''}
                  </td>
                </tr>
              </table>

              <!-- Meta Details -->
              <div style="border-top: 1px solid #2a2a38; padding-top: 20px; font-size: 12px; color: #6b7280; line-height: 1.6;">
                <div><strong style="color: #9ca3af;">وقت الإرسال:</strong> ${escapeHtml(timestamp)}</div>
                <div><strong style="color: #9ca3af;">اللغة:</strong> ${safeLocale}</div>
                <div><strong style="color: #9ca3af;">صفحة المصدر:</strong> <a href="${safeUrl}" style="color: #6d40db; text-decoration: none;">${safeUrl}</a></div>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 32px; background-color: #111119; border-top: 1px solid #222230; text-align: center; font-size: 11px; color: #6b7280;">
              © ${new Date().getFullYear()} وكالة ناروما للتسويق (Nroma Agency). تم إرسال هذا الإشعار الآمن عبر Resend.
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
          error: 'Too many requests. Please wait a moment before trying again.'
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

    const { name, email, phone, service, message, locale, sourceUrl, _hp } = body;

    // 3. Honeypot check for spam bots
    if (_hp) {
      return new Response(
        JSON.stringify({ success: true, message: 'Message accepted.' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Validate Inputs
    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      return new Response(
        JSON.stringify({ success: false, error: 'Please provide a valid name (2-100 characters).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!isValidEmail(email)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Please provide a valid email address.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!isValidPhone(phone)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Please provide a valid international phone number.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!message || typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 3000) {
      return new Response(
        JSON.stringify({ success: false, error: 'Please provide a message between 10 and 3,000 characters.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Environment configuration
    const env = (typeof process !== 'undefined' && process.env)
      ? process.env
      : (typeof import.meta !== 'undefined' && import.meta.env)
        ? import.meta.env
        : {};

    const resendApiKey = env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.error('RESEND_API_KEY is not configured in environment variables.');
      return new Response(
        JSON.stringify({ success: false, error: 'Email service configuration missing.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Sender configuration (must be verified domain @nroma.co)
    let fromEmail = 'Naroma Agency <marketing@nroma.co>';
    if (env.RESEND_FROM_EMAIL && env.RESEND_FROM_EMAIL.includes('@nroma.co')) {
      fromEmail = env.RESEND_FROM_EMAIL.includes('<')
        ? env.RESEND_FROM_EMAIL
        : `Naroma Agency <${env.RESEND_FROM_EMAIL.trim()}>`;
    }

    // Recipients configuration (from .env: CONTACT_NOTIFICATION_EMAIL)
    const configuredTo = env.CONTACT_NOTIFICATION_EMAIL;
    let recipients = [];

    if (configuredTo && typeof configuredTo === 'string') {
      recipients = configuredTo
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0 && e.includes('@'));
    }

    if (recipients.length === 0) {
      recipients = ['marketing@nroma.co'];
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanService = (service || 'استشارة عامة').trim();
    const cleanMessage = message.trim();

    // Formatted timestamp in KSA/Riyadh time
    const timestamp = new Intl.DateTimeFormat('ar-SA', {
      dateStyle: 'full',
      timeStyle: 'medium',
      timeZone: 'Asia/Riyadh'
    }).format(new Date());

    const emailSubject = `رسالة تواصل جديدة: ${cleanService} — ${cleanName}`;
    const emailHtml = buildContactEmailTemplate({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      service: cleanService,
      message: cleanMessage,
      timestamp: `${timestamp} (توقيت الرياض)`,
      sourceUrl: sourceUrl || 'https://nroma.co/ar/contact/',
      locale: locale || 'ar'
    });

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
        reply_to: cleanEmail,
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
          error: resendResult?.message || 'Failed to dispatch email via Resend.'
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Your message has been sent successfully.',
        id: resendResult?.id
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unhandled server error in /api/contact:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'An unexpected internal error occurred. Please try again later.'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

