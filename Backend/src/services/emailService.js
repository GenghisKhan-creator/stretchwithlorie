import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { pool } from '../config/db.js';
import {
  generateBookingReceiptPdfBuffer,
  generateGiftPassReceiptPdfBuffer
} from './pdfReceiptService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEV_OUTBOX_DIR = path.resolve(__dirname, '../../dev_outbox');
const ENV_FILE_PATH = path.resolve(__dirname, '../../.env');
const BUNDLED_ASSETS_DIR = path.resolve(__dirname, '../assets');
const FRONTEND_ASSETS_DIR = path.resolve(__dirname, '../../../frontend/src/assets');

/**
 * Strips accidental surrounding quotes pasted into hosting dashboards (e.g. Render UI).
 */
function cleanEnv(val = '') {
  return String(val || '').trim().replace(/^["']+|["']+$/g, '').trim();
}

function parseNameAndEmail(rawFrom = '', fallbackEmail = 'sanctuary@stretchwithlorie.com') {
  const cleaned = cleanEnv(rawFrom);
  const angleMatch = cleaned.match(/^(.+?)\s*<([^>]+)>$/);
  if (angleMatch) {
    return {
      name: cleanEnv(angleMatch[1]) || 'Stretch with Lorie Sanctuary',
      email: angleMatch[2].trim()
    };
  }
  if (cleaned.includes('@')) {
    return { name: 'Stretch with Lorie Sanctuary', email: cleaned };
  }
  return { name: 'Stretch with Lorie Sanctuary', email: fallbackEmail };
}

function resolveBrandAssetPath(file) {
  const bundled = path.join(BUNDLED_ASSETS_DIR, file);
  if (fs.existsSync(bundled)) return bundled;
  const fe = path.join(FRONTEND_ASSETS_DIR, file);
  if (fs.existsSync(fe)) return fe;
  return null;
}

function loadInlineBrandAttachments() {
  const inline = [];
  const specs = [
    { file: 'logo_full.png', cid: 'swl-logo', filename: 'logo_full.png' },
    { file: 'lorie_pose_garden.jpg', cid: 'swl-hero-pose', filename: 'lorie_pose_garden.jpg' },
    { file: 'lorie_avatar.jpg', cid: 'swl-avatar', filename: 'lorie_avatar.jpg' }
  ];
  for (const spec of specs) {
    try {
      const fullPath = resolveBrandAssetPath(spec.file);
      if (fullPath) {
        inline.push({
          filename: spec.filename,
          path: fullPath,
          cid: spec.cid,
          contentDisposition: 'inline'
        });
      }
    } catch {
      // skip if asset unavailable
    }
  }
  return inline;
}

function formatReadableDate(rawDate = '') {
  const str = String(rawDate || '').trim();
  if (!str) return 'Scheduled Session';
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const dt = new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 12, 0, 0));
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
      });
    }
  }
  return str;
}

let schemaReadyPromise = null;
let cachedTransporter = null;
let transporterMode = 'uninitialized'; // 'smtp' | 'ethereal' | 'dev_outbox'

/**
 * Ensures email tracking columns and `email_logs` table exist on existing PostgreSQL databases.
 */
export function ensureEmailSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await pool.query(`
        ALTER TABLE registrations ADD COLUMN IF NOT EXISTS scheduled_start_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
        ALTER TABLE registrations ADD COLUMN IF NOT EXISTS scheduled_end_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
        ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_email_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
        ALTER TABLE registrations ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
        ALTER TABLE registrations ADD COLUMN IF NOT EXISTS missed_email_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

        ALTER TABLE gift_cards ADD COLUMN IF NOT EXISTS receipt_email_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

        CREATE TABLE IF NOT EXISTS email_logs (
          id VARCHAR(60) PRIMARY KEY,
          email_type VARCHAR(50) NOT NULL,
          recipient_email VARCHAR(150) NOT NULL,
          recipient_name VARCHAR(150),
          subject VARCHAR(255) NOT NULL,
          reference_id VARCHAR(80),
          registration_id VARCHAR(60),
          status VARCHAR(40) NOT NULL DEFAULT 'sent',
          preview_url TEXT DEFAULT NULL,
          error_message TEXT DEFAULT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_registrations_scheduled_start ON registrations(scheduled_start_at);
        CREATE INDEX IF NOT EXISTS idx_email_logs_reference ON email_logs(reference_id);
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      console.error('[EmailService] Schema migration warning:', err.message);
    });
  }
  return schemaReadyPromise;
}

function isDeliverableEmail(addr) {
  if (!addr || typeof addr !== 'string') return false;
  const clean = addr.trim().toLowerCase();
  if (!clean.includes('@') || !clean.includes('.')) return false;
  if (clean === 'passholder@stretchwithlorie.com' || clean.endsWith('@example.com')) return false;
  return true;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFirstName(fullName = '') {
  const trimmed = String(fullName || '').trim();
  if (!trimmed) return 'Friend';
  return trimmed.split(/\s+/)[0];
}

async function getMailTransporter() {
  // Always reload .env if not yet locked onto live SMTP so editing .env works without manual server restart
  if (transporterMode !== 'smtp') {
    dotenv.config({ path: ENV_FILE_PATH, override: true });
  }

  if (cachedTransporter && transporterMode === 'smtp') {
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  const smtpHost = cleanEnv(process.env.SMTP_HOST);
  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const rawPass = cleanEnv(process.env.SMTP_PASS);
  const isGmail = smtpHost.includes('gmail.com') || smtpUser.endsWith('@gmail.com');
  const smtpPass = isGmail ? rawPass.replace(/\s+/g, '') : rawPass;
  const smtpPort = parseInt(cleanEnv(process.env.SMTP_PORT) || '587', 10);
  const smtpSecure = cleanEnv(process.env.SMTP_SECURE).toLowerCase() === 'true' || smtpPort === 465;

  // 1. Live Production SMTP (forces IPv4 + bounded timeouts for cloud hosts)
  if ((smtpHost && (!isGmail || (smtpUser && smtpPass))) || (smtpUser.endsWith('@gmail.com') && smtpPass)) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost || 'smtp.gmail.com',
      port: smtpHost ? smtpPort : 465,
      secure: smtpHost ? smtpSecure : true,
      family: 4,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined
    });
    transporterMode = 'smtp';
    console.log(`✅ [EmailService] Connected to live SMTP (${smtpHost || 'smtp.gmail.com'}:${smtpPort} as ${smtpUser})`);
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  if (cachedTransporter) {
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  // 2. Local Development Fallback: try Ethereal preview account with fast timeout, else local Dev Outbox
  try {
    const testAccount = await Promise.race([
      nodemailer.createTestAccount(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Ethereal timeout')), 3000))
    ]);
    cachedTransporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    transporterMode = 'ethereal';
    console.log(`[EmailService] Running with Ethereal preview inbox (${testAccount.user})`);
    return { transporter: cachedTransporter, mode: transporterMode };
  } catch {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    transporterMode = 'dev_outbox';
    console.log(`[EmailService] SMTP_HOST not configured — writing email & PDF previews to backend/dev_outbox/`);
    return { transporter: cachedTransporter, mode: transporterMode };
  }
}

async function recordEmailLog({
  emailType,
  recipientEmail,
  recipientName = '',
  subject,
  referenceId = null,
  registrationId = null,
  status = 'sent',
  previewUrl = null,
  errorMessage = null
}) {
  try {
    await ensureEmailSchema();
    const id = `em-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    await pool.query(
      `INSERT INTO email_logs (
        id, email_type, recipient_email, recipient_name, subject,
        reference_id, registration_id, status, preview_url, error_message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        emailType,
        recipientEmail,
        recipientName || null,
        subject.slice(0, 255),
        referenceId,
        registrationId,
        status,
        previewUrl,
        errorMessage
      ]
    );
  } catch (err) {
    console.warn('[EmailService] Failed to write email_logs row:', err.message);
  }
}

/**
 * Builds a 100% mobile-responsive, stacked editorial itinerary card (zero squished columns).
 */
function buildEditorialDetailCard({
  cardTitle = 'RESERVATION DETAILS',
  badgeLeft = '',
  badgeRight = '',
  items = []
}) {
  const rowsHtml = items
    .filter((item) => item && item.value)
    .map((item, idx, arr) => {
      const isLast = idx === arr.length - 1;
      return `
        <div style="padding:13px 0;${isLast ? '' : 'border-bottom:1px solid #E6E1D8;'}">
          <div style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7A8B71;margin-bottom:4px;">
            ${escapeHtml(item.label)}
          </div>
          <div style="font-size:15px;font-weight:${item.bold ? '700' : '500'};color:${item.accent ? '#232D21' : '#2B2E31'};line-height:1.45;${item.mono ? "font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;letter-spacing:0.04em;" : ''}">
            ${escapeHtml(item.value)}
          </div>
          ${item.subtext ? `<div style="font-size:12.5px;color:#7A746B;margin-top:2px;line-height:1.4;">${escapeHtml(item.subtext)}</div>` : ''}
        </div>
      `;
    })
    .join('');

  return `
    <div style="background-color:#FAF8F5;border:1px solid #E6E1D8;border-top:3px solid #C8A253;border-radius:18px;padding:20px 20px 10px;margin:24px 0;">
      <div style="margin-bottom:12px;">
        <div style="font-size:10px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#8C6D23;margin-bottom:10px;">
          ${escapeHtml(cardTitle)}
        </div>
        ${(badgeLeft || badgeRight) ? `
        <div style="margin-bottom:4px;">
          ${badgeLeft ? `<span style="display:inline-block;background-color:#232D21;color:#F7E7C4;font-family:'SFMono-Regular',Consolas,monospace;font-size:12px;font-weight:700;letter-spacing:0.06em;padding:5px 12px;border-radius:999px;margin:0 6px 6px 0;">${escapeHtml(badgeLeft)}</span>` : ''}
          ${badgeRight ? `<span style="display:inline-block;background-color:#E5ECE2;color:#232D21;border:1px solid #C6D5C0;font-size:12px;font-weight:700;padding:4px 12px;border-radius:999px;margin:0 0 6px 0;">${escapeHtml(badgeRight)}</span>` : ''}
        </div>` : ''}
      </div>
      ${rowsHtml}
    </div>
  `;
}

/**
 * Warm personal human sign-off with Lorie's circular portrait avatar.
 */
function buildLorieSignature(closingLine = 'With warmth & stillness,') {
  return `
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid #EFEAE2;">
      <p style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14.5px;color:#5A6952;">
        ${escapeHtml(closingLine)}
      </p>
      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td style="vertical-align:middle;padding-right:13px;">
            <img src="cid:swl-avatar" alt="Lorie" width="46" height="46" style="display:block;width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #C8A253;" />
          </td>
          <td style="vertical-align:middle;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:700;color:#232D21;line-height:1.2;">Lorie</div>
            <div style="font-size:12px;color:#7A8B71;margin-top:2px;">Founder &amp; Lead Yoga Specialist • stretchwithlorie</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

/**
 * Shared Hero-Inspired Botanical Sanctuary HTML Email Shell
 * Echoes the website Hero: warm alabaster, soft linen editorial band, sage-green
 * sculptural portrait medallion with white & gold rings, and crisp mobile-first typography.
 */
function buildSanctuaryEmailHtml({
  eyebrow = 'STRETCH WITH LORIE SANCTUARY',
  heading,
  subheading = '',
  bodyHtml,
  ctaLabel = '',
  ctaUrl = '',
  usePortraitHero = true
}) {
  const studioWhatsapp = process.env.STUDIO_WHATSAPP || '+233 24 123 4567';
  const whatsappDigits = studioWhatsapp.replace(/[^0-9]/g, '');
  const clientUrl = process.env.CLIENT_URL || 'https://stretchwithlorie.com';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>${escapeHtml(heading)}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-outer-pad { padding: 10px 6px !important; }
      .email-hero-pad { padding: 24px 18px 26px !important; }
      .email-body-pad { padding: 24px 18px 26px !important; }
      .email-footer-pad { padding: 20px 18px !important; }
      .email-heading { font-size: 24px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F3EFE8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#2B2E31;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F3EFE8;">
    <tr>
      <td align="center" class="email-outer-pad" style="padding:26px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E6E1D8;border-radius:26px;overflow:hidden;box-shadow:0 20px 50px rgba(35,45,33,0.09);">

          <!-- 1. TOP BRAND MASTHEAD (CLEAN IVORY + GOLD HAIRLINE) -->
          <tr>
            <td align="center" style="background-color:#FAF8F5;padding:18px 20px 14px;border-bottom:1px solid #EDE7DC;">
              <img src="cid:swl-logo" alt="stretchwithlorie" width="128" style="display:block;width:128px;max-width:100%;height:auto;margin:0 auto;" />
            </td>
          </tr>

          <!-- 2. HERO-INSPIRED HUMAN PORTRAIT & EDITORIAL HEADER -->
          <tr>
            <td align="center" class="email-hero-pad" style="background-color:#EEE9E1;padding:30px 28px 28px;border-bottom:2px solid #C8A253;">
              ${usePortraitHero ? `
              <!-- Sculptural Sage Green + White + Gold Ring Portrait (echoes Hero Center Circle) -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 18px;">
                <tr>
                  <td align="center" style="padding:5px;border-radius:999px;border:1px solid #C8A253;background-color:#FFFFFF;">
                    <div style="width:116px;height:116px;border-radius:999px;background-color:#7A8B71;padding:6px;box-sizing:border-box;">
                      <img src="cid:swl-hero-pose" alt="Lorie — Stretch with Lorie Sanctuary" width="104" height="104" style="display:block;width:104px;height:104px;border-radius:999px;object-fit:cover;border:2px solid #FFFFFF;" />
                    </div>
                  </td>
                </tr>
              </table>` : ''}

              <div style="font-size:10px;font-weight:700;letter-spacing:0.26em;text-transform:uppercase;color:#5A6952;margin-bottom:10px;">
                <span style="color:#C8A253;">✦</span>&nbsp;&nbsp;${escapeHtml(eyebrow)}&nbsp;&nbsp;<span style="color:#C8A253;">✦</span>
              </div>

              <h1 class="email-heading" style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;font-weight:400;color:#232D21;letter-spacing:0.01em;">
                ${escapeHtml(heading)}
              </h1>

              ${subheading ? `
              <p style="margin:10px auto 0;max-width:440px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:14.5px;line-height:1.5;color:#5C6260;">
                ${escapeHtml(subheading)}
              </p>` : ''}
            </td>
          </tr>

          <!-- 3. MAIN EDITORIAL BODY -->
          <tr>
            <td class="email-body-pad" style="background-color:#FFFFFF;padding:28px 28px 30px;font-size:15px;line-height:1.7;color:#2B2E31;">
              ${bodyHtml}

              ${ctaLabel && ctaUrl ? `
              <div style="margin-top:26px;text-align:center;">
                <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#232D21;color:#F7F4EF;text-decoration:none;padding:14px 28px;border-radius:999px;border:1px solid #C8A253;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">
                  ${escapeHtml(ctaLabel)}
                </a>
              </div>` : ''}
            </td>
          </tr>

          <!-- 4. SOFT LINEN SANCTUARY FOOTER -->
          <tr>
            <td align="center" class="email-footer-pad" style="background-color:#FAF8F5;padding:22px 24px;border-top:1px solid #E6E1D8;font-size:12.5px;color:#5C6260;line-height:1.65;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:700;color:#232D21;margin-bottom:3px;">
                stretchwithlorie Sanctuary
              </div>
              <div>Suite 4B, East Legon, Accra, Ghana</div>
              <div style="margin-top:10px;">
                <a href="https://wa.me/${whatsappDigits}" style="display:inline-block;background-color:#E5ECE2;color:#232D21;text-decoration:none;font-weight:700;font-size:11.5px;padding:7px 14px;border-radius:999px;border:1px solid #C8D7C2;margin:0 4px 6px;">
                  WhatsApp Lorie
                </a>
                <a href="${escapeHtml(clientUrl)}" style="display:inline-block;background-color:#FFFFFF;color:#5A6952;text-decoration:none;font-weight:700;font-size:11.5px;padding:7px 14px;border-radius:999px;border:1px solid #E6E1D8;margin:0 4px 6px;">
                  Visit Sanctuary
                </a>
              </div>
              <div style="margin-top:10px;font-size:11px;color:#8A8277;">
                Prāṇa &amp; Śānti • Movement, Mindfulness &amp; Renewal
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Replaces `cid:swl-*` inline image references with public HTTPS URLs (for HTTP APIs like Brevo)
 * using Render's automatic RENDER_EXTERNAL_URL or PUBLIC_API_URL.
 */
function replaceCidWithPublicUrls(html = '') {
  const publicBase = cleanEnv(process.env.PUBLIC_API_URL || process.env.RENDER_EXTERNAL_URL).replace(/\/+$/, '');
  if (!publicBase) return html;
  return html
    .replace(/cid:swl-logo/g, `${publicBase}/assets/email/logo_full.png`)
    .replace(/cid:swl-hero-pose/g, `${publicBase}/assets/email/lorie_pose_garden.jpg`)
    .replace(/cid:swl-avatar/g, `${publicBase}/assets/email/lorie_avatar.jpg`);
}

/**
 * Sends email via Brevo Transactional HTTPS API (Port 443 — works 100% on Render Free Tier!).
 */
async function sendViaBrevoApi({ apiKey, sender, replyTo, to, recipientName, subject, html, text, attachments = [] }) {
  const brevoAttachments = attachments
    .filter((att) => att.content && att.filename)
    .map((att) => ({
      name: att.filename,
      content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : Buffer.from(att.content).toString('base64')
    }));

  const payload = {
    sender: { name: sender.name, email: sender.email },
    to: [{ email: to.trim(), name: recipientName || to.trim() }],
    replyTo: { email: replyTo },
    subject,
    htmlContent: replaceCidWithPublicUrls(html),
    textContent: text
  };
  if (brevoAttachments.length > 0) {
    payload.attachment = brevoAttachments;
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'content-type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Brevo API ${res.status}: ${errText}`);
  }
  return res.json().catch(() => ({}));
}

/**
 * Sends email via Resend HTTPS API (Port 443 — works 100% on Render Free Tier!).
 */
async function sendViaResendApi({ apiKey, fromAddress, replyTo, to, subject, html, text, attachments = [] }) {
  const inlineBrand = loadInlineBrandAttachments().map((att) => ({
    filename: att.filename,
    content: fs.readFileSync(att.path).toString('base64'),
    content_id: att.cid
  }));
  const fileAttachments = attachments
    .filter((att) => att.content && att.filename)
    .map((att) => ({
      filename: att.filename,
      content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : Buffer.from(att.content).toString('base64')
    }));

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromAddress,
      reply_to: replyTo,
      to: [to.trim()],
      subject,
      html,
      text,
      attachments: [...inlineBrand, ...fileAttachments]
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Resend API ${res.status}: ${errText}`);
  }
  return res.json().catch(() => ({}));
}

/**
 * Core dispatch helper with HTTPS API support (Brevo / Resend for Render Free Tier),
 * hardened SMTP, and automatic PDF/HTML Dev Outbox fallback.
 */
async function dispatchEmail({
  to,
  recipientName = '',
  subject,
  html,
  text,
  attachments = [],
  emailType,
  referenceId = null,
  registrationId = null
}) {
  if (!isDeliverableEmail(to)) {
    return { skipped: true, reason: 'No deliverable recipient email address' };
  }

  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const rawFrom = cleanEnv(process.env.EMAIL_FROM);
  const sender = parseNameAndEmail(
    smtpUser && (!rawFrom || rawFrom.includes('sanctuary@stretchwithlorie.com'))
      ? `Stretch with Lorie Sanctuary <${smtpUser}>`
      : rawFrom,
    smtpUser || 'sanctuary@stretchwithlorie.com'
  );
  const fromAddress = `"${sender.name}" <${sender.email}>`;
  const replyTo = cleanEnv(process.env.EMAIL_REPLY_TO) || sender.email;

  const brevoApiKey = cleanEnv(process.env.BREVO_API_KEY);
  const resendApiKey = cleanEnv(process.env.RESEND_API_KEY);

  try {
    let previewUrl = null;
    let status = 'sent';

    // 1. Prefer HTTPS Email APIs over Port 443 (never blocked on Render Free Tier)
    if (brevoApiKey) {
      await sendViaBrevoApi({
        apiKey: brevoApiKey,
        sender,
        replyTo,
        to,
        recipientName,
        subject,
        html,
        text,
        attachments
      });
      console.log(`📧 [Brevo HTTPS API - ${emailType}] Delivered to ${to} (${subject})`);
    } else if (resendApiKey) {
      await sendViaResendApi({
        apiKey: resendApiKey,
        fromAddress,
        replyTo,
        to,
        subject,
        html,
        text,
        attachments
      });
      console.log(`📧 [Resend HTTPS API - ${emailType}] Delivered to ${to} (${subject})`);
    } else {
      // 2. Standard SMTP (or local Ethereal / Dev Outbox fallback)
      const { transporter, mode } = await getMailTransporter();
      const inlineBrand = loadInlineBrandAttachments();
      const mergedAttachments = [...inlineBrand, ...attachments];

      const info = await transporter.sendMail({
        from: fromAddress,
        replyTo,
        to: to.trim(),
        subject,
        text,
        html,
        attachments: mergedAttachments
      });

      if (mode === 'ethereal') {
        previewUrl = nodemailer.getTestMessageUrl(info) || null;
        status = 'sent_ethereal';
        if (previewUrl) {
          console.log(`📧 [Email Preview - ${emailType}] To: ${to} -> ${previewUrl}`);
        }
      } else if (mode === 'dev_outbox') {
        status = 'simulated_dev';
        fs.mkdirSync(DEV_OUTBOX_DIR, { recursive: true });
        const safeSlug = `${Date.now()}_${emailType}_${String(referenceId || 'mail').replace(/[^a-zA-Z0-9_-]/g, '')}`;
        const htmlPath = path.join(DEV_OUTBOX_DIR, `${safeSlug}.html`);
        fs.writeFileSync(htmlPath, html, 'utf8');

        for (const att of attachments) {
          if (att.content && att.filename) {
            fs.writeFileSync(path.join(DEV_OUTBOX_DIR, `${safeSlug}_${att.filename}`), att.content);
          }
        }
        previewUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
        console.log(`📧 [Dev Outbox - ${emailType}] Saved HTML + ${attachments.length} attachment(s) for ${to} -> ${htmlPath}`);
      } else {
        console.log(`📧 [SMTP Sent - ${emailType}] Delivered to ${to} (${subject})`);
      }
    }

    await recordEmailLog({
      emailType,
      recipientEmail: to.trim(),
      recipientName,
      subject,
      referenceId,
      registrationId,
      status,
      previewUrl
    });

    return { success: true, status, previewUrl };
  } catch (err) {
    const isTimeout = /timeout|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(err.message || '');
    if (isTimeout) {
      console.error(
        `❌ [EmailService] SMTP connection blocked/timed out (${err.message}). On Render Free Tier, outbound SMTP ports 25/465/587 are blocked — set BREVO_API_KEY or RESEND_API_KEY in Render Environment Variables to send over HTTPS port 443.`
      );
    } else {
      console.error(`❌ [EmailService] Failed sending ${emailType} to ${to}:`, err.message);
    }
    await recordEmailLog({
      emailType,
      recipientEmail: to.trim(),
      recipientName,
      subject,
      referenceId,
      registrationId,
      status: 'failed',
      errorMessage: err.message
    });
    return { success: false, error: err.message };
  }
}

/**
 * 1A. Send Booking Payment Receipt + Official Entry Pass PDF
 */
export async function sendBookingReceiptEmail(registration) {
  if (!registration || !isDeliverableEmail(registration.email)) {
    return { skipped: true };
  }

  await ensureEmailSchema();
  const firstName = getFirstName(registration.studentName);
  const pdfBuffer = await generateBookingReceiptPdfBuffer(registration);
  const pdfFilename = `StretchWithLorie_Pass_${registration.bookingRef}.pdf`;

  const subject = `Payment Confirmed & Entry Pass (${registration.bookingRef}) — ${registration.className}`;
  const fullLocation = registration.clientAddress
    ? `${registration.locationType} (${registration.clientAddress})`
    : `${registration.locationType || 'Studio Sanctuary'} — Suite 4B, East Legon, Accra`;
  const niceDate = formatReadableDate(registration.classDate);

  const detailCardHtml = buildEditorialDetailCard({
    cardTitle: 'CONFIRMED RESERVATION SUMMARY',
    badgeLeft: registration.bookingRef,
    badgeRight: `✓ Paid • GH₵ ${Number(registration.amount || 0).toFixed(2)}`,
    items: [
      { label: 'Yoga Experience', value: registration.className, bold: true },
      { label: 'Scheduled Date', value: niceDate, bold: true },
      { label: 'Session Time', value: registration.classTime || '60 min' },
      { label: 'Sanctuary Location', value: fullLocation },
      { label: 'Payment Method', value: registration.paymentMethod || 'Paystack' }
    ]
  });

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15.5px;">Warm greetings <strong>${escapeHtml(firstName)}</strong>,</p>
    <p style="margin:0 0 6px;color:#4B524E;">Thank you for reserving your mat with us. Your payment has been confirmed and we cannot wait to welcome you into stillness and mindful movement.</p>

    ${detailCardHtml}

    <div style="background-color:#E5ECE2;border:1px solid #C6D5C0;border-radius:14px;padding:14px 16px;margin:0 0 20px;font-size:13.5px;color:#232D21;line-height:1.5;">
      <strong>📎 Official PDF Entry Pass Attached</strong><br />
      <span style="color:#465442;">Save <strong>${escapeHtml(pdfFilename)}</strong> from the attachment below and present it on arrival.</span>
    </div>

    <div style="font-size:13.5px;color:#5C6260;line-height:1.65;">
      <p style="margin:0 0 8px;"><span style="color:#C8A253;">✦</span> <strong>Arrive 10–15 minutes early</strong> so you can breathe and settle calmly onto your mat.</p>
      <p style="margin:0 0 8px;"><span style="color:#C8A253;">✦</span> <strong>Complimentary amenities:</strong> Manduka Pro mat, cork blocks, bolsters &amp; herbal tea ritual.</p>
      <p style="margin:0;"><span style="color:#C8A253;">✦</span> We will also send you a gentle reminder <strong>4 hours before your session</strong>.</p>
    </div>

    ${buildLorieSignature('With warmth & stillness,')}
  `;

  const html = buildSanctuaryEmailHtml({
    eyebrow: 'OFFICIAL RECEIPT & ENTRY PASS',
    heading: 'Your Sanctuary Mat is Reserved',
    subheading: `${registration.className} • ${niceDate}`,
    bodyHtml
  });

  const text = `Hi ${firstName},\n\nYour booking (${registration.bookingRef}) for ${registration.className} (${registration.classDate} at ${registration.classTime}) is confirmed! Amount paid: GH₵ ${Number(registration.amount || 0).toFixed(2)}.\n\nYour official PDF receipt and studio entry pass (${pdfFilename}) is attached to this email.\n\nWarmly,\nLorie — stretchwithlorie Sanctuary`;

  const result = await dispatchEmail({
    to: registration.email,
    recipientName: registration.studentName,
    subject,
    html,
    text,
    attachments: [
      {
        filename: pdfFilename,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ],
    emailType: 'booking_receipt',
    referenceId: registration.bookingRef,
    registrationId: registration.id
  });

  if (result.success) {
    await pool.query(
      'UPDATE registrations SET receipt_email_sent_at = CURRENT_TIMESTAMP WHERE id = $1',
      [registration.id]
    );
  }

  return result;
}

/**
 * 1B. Send Monthly Flow Pass / Mindful Gift Card Receipt PDF to Buyer (+ Gift Delivery to Recipient if applicable)
 */
export async function sendGiftCardReceiptEmails(giftCard) {
  if (!giftCard) return { skipped: true };

  await ensureEmailSchema();
  const isSub = giftCard.cardType === 'subscription';
  const buyerEmail = (giftCard.buyerEmail || '').trim().toLowerCase();
  const recipientEmail = (giftCard.recipientEmail || '').trim().toLowerCase();

  if (!isDeliverableEmail(buyerEmail) && !isDeliverableEmail(recipientEmail)) {
    return { skipped: true };
  }

  const pdfBuffer = await generateGiftPassReceiptPdfBuffer(giftCard);
  const pdfFilename = `StretchWithLorie_Pass_${giftCard.code}.pdf`;
  const primaryBuyerTarget = isDeliverableEmail(buyerEmail) ? buyerEmail : recipientEmail;
  const buyerFirst = getFirstName(giftCard.buyerName || giftCard.recipientName);

  const buyerSubject = isSub
    ? `Your Sanctuary Keycard & Receipt (${giftCard.code}) — ${giftCard.planName}`
    : `Payment Receipt & Gift Voucher (${giftCard.code}) — GH₵ ${Number(giftCard.amount).toFixed(2)}`;

  const buyerDetailCard = buildEditorialDetailCard({
    cardTitle: isSub ? 'MEMBERSHIP KEYCARD SUMMARY' : 'MINDFUL GIFT CARD SUMMARY',
    badgeLeft: giftCard.code,
    badgeRight: `✓ Paid • GH₵ ${Number(giftCard.amount || 0).toFixed(2)}`,
    items: [
      { label: 'Tier / Package', value: giftCard.planName || (isSub ? 'Monthly Flow Pass' : 'Wellness Gift Card'), bold: true },
      { label: isSub ? 'Member Name' : 'Recipient', value: giftCard.recipientName, bold: true },
      { label: 'Validity & Terms', value: 'Valid for 3 months from activation', subtext: 'Non-transferable • Book in advance • No cash redemption' }
    ]
  });

  const buyerBodyHtml = `
    <p style="margin:0 0 14px;font-size:15.5px;">Warm greetings <strong>${escapeHtml(buyerFirst)}</strong>,</p>
    <p style="margin:0 0 6px;color:#4B524E;">Thank you for your ${isSub ? 'Studio Membership enrollment' : 'Mindful Gift Voucher purchase'}. Your official <strong>PDF Receipt &amp; Sanctuary Voucher</strong> is attached below.</p>

    ${buyerDetailCard}

    <div style="background-color:#E5ECE2;border:1px solid #C6D5C0;border-radius:14px;padding:14px 16px;margin:0 0 18px;font-size:13.5px;color:#232D21;line-height:1.5;">
      <strong>📎 Official PDF Voucher Attached</strong><br />
      <span style="color:#465442;">Download <strong>${escapeHtml(pdfFilename)}</strong> below to keep or share your official redemption code.</span>
    </div>

    ${buildLorieSignature('With gratitude & warmth,')}
  `;

  const buyerResult = await dispatchEmail({
    to: primaryBuyerTarget,
    recipientName: giftCard.buyerName || giftCard.recipientName,
    subject: buyerSubject,
    html: buildSanctuaryEmailHtml({
      eyebrow: isSub ? 'MEMBERSHIP KEYCARD ACTIVE' : 'MINDFUL GIFT RECEIPT',
      heading: isSub ? 'Welcome to Your Sanctuary Practice' : 'Your Mindful Gift Voucher is Ready',
      subheading: `${giftCard.planName || 'Sanctuary Pass'} • Code ${giftCard.code}`,
      bodyHtml: buyerBodyHtml
    }),
    text: `Hi ${buyerFirst},\n\nThank you! Your ${isSub ? 'Monthly Flow Pass' : 'Mindful Gift Card'} (${giftCard.code}) for GH₵ ${Number(giftCard.amount || 0).toFixed(2)} is active. Your official PDF receipt & pass (${pdfFilename}) is attached.\n\nWarmly,\nLorie — stretchwithlorie Sanctuary`,
    attachments: [{ filename: pdfFilename, content: pdfBuffer, contentType: 'application/pdf' }],
    emailType: 'gift_pass_receipt',
    referenceId: giftCard.code
  });

  // If gifting to someone else who has a distinct deliverable email, also deliver their gift card!
  if (!isSub && isDeliverableEmail(recipientEmail) && recipientEmail !== primaryBuyerTarget) {
    const recFirst = getFirstName(giftCard.recipientName);
    const giftHtml = buildSanctuaryEmailHtml({
      eyebrow: 'A MINDFUL GIFT FOR YOU',
      heading: `${giftCard.buyerName} Sent You a Sanctuary Gift`,
      subheading: `GH₵ ${Number(giftCard.amount || 0).toFixed(2)} Wellness Voucher • stretchwithlorie`,
      bodyHtml: `
        <p style="margin-top:0;">Dear <strong>${escapeHtml(recFirst)}</strong>,</p>
        <p><strong>${escapeHtml(giftCard.buyerName)}</strong> has gifted you a mindful yoga &amp; stretch experience at <strong>stretchwithlorie Sanctuary</strong> in East Legon.</p>
        ${giftCard.personalNote ? `<blockquote style="margin:20px 0;padding:16px 20px;background:#FAF8F5;border-left:3px solid #C8A253;font-family:Georgia,serif;font-style:italic;color:#5A6952;">&ldquo;${escapeHtml(giftCard.personalNote)}&rdquo;</blockquote>` : ''}
        <div style="background-color:#232D21;color:#FAF8F5;border-radius:14px;padding:18px 22px;margin:22px 0;text-align:center;border:1px solid #C8A253;">
          <div style="font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:#C8A253;margin-bottom:6px;">Your Redemption Code</div>
          <div style="font-family:monospace;font-size:20px;font-weight:700;letter-spacing:0.08em;color:#FFFFFF;">${escapeHtml(giftCard.code)}</div>
          <div style="font-size:12px;color:#DCE4D9;margin-top:6px;">Value: GH₵ ${Number(giftCard.amount || 0).toFixed(2)} • Valid for 3 Months</div>
        </div>
        <p style="font-size:13.5px;color:#5C6260;">Your printable PDF Gift Certificate is attached. Simply enter your code when booking your preferred session in advance.</p>
      `,
      ctaLabel: 'Book Your Sanctuary Session',
      ctaUrl: process.env.CLIENT_URL || 'https://stretchwithlorie.com'
    });

    await dispatchEmail({
      to: recipientEmail,
      recipientName: giftCard.recipientName,
      subject: `🪷 ${giftCard.buyerName} gifted you a Stretch with Lorie Wellness Voucher!`,
      html: giftHtml,
      text: `Dear ${recFirst},\n\n${giftCard.buyerName} gifted you a GH₵ ${Number(giftCard.amount || 0).toFixed(2)} Wellness Voucher at stretchwithlorie Sanctuary!\nRedemption Code: ${giftCard.code}\n${giftCard.personalNote ? `Message: "${giftCard.personalNote}"\n` : ''}\nYour PDF voucher is attached.\n\nWarmly,\nLorie`,
      attachments: [{ filename: pdfFilename, content: pdfBuffer, contentType: 'application/pdf' }],
      emailType: 'gift_recipient_delivery',
      referenceId: giftCard.code
    });
  }

  if (buyerResult.success) {
    await pool.query(
      'UPDATE gift_cards SET receipt_email_sent_at = CURRENT_TIMESTAMP WHERE id = $1',
      [giftCard.id]
    );
  }

  return buyerResult;
}

/**
 * 2. Send 4-Hour Pre-Class Sanctuary Reminder Email
 */
export async function sendClassReminderEmail(registration) {
  if (!registration || !isDeliverableEmail(registration.email)) {
    return { skipped: true };
  }

  await ensureEmailSchema();
  const firstName = getFirstName(registration.studentName);
  const fullLocation = registration.clientAddress
    ? `${registration.locationType} (${registration.clientAddress})`
    : `${registration.locationType || 'Studio Sanctuary'} — Suite 4B, East Legon, Accra`;

  const subject = `Gentle Reminder: Your yoga session begins in ~4 hours (${registration.classTime || 'Today'}) ✨`;
  const niceDate = formatReadableDate(registration.classDate);

  const reminderCardHtml = buildEditorialDetailCard({
    cardTitle: 'UPCOMING SESSION DETAILS',
    badgeLeft: registration.bookingRef,
    badgeRight: 'Starts in ~4 Hours',
    items: [
      { label: 'Yoga Experience', value: registration.className, bold: true },
      { label: 'Date & Time', value: `${niceDate} • ${registration.classTime || '60 min'}`, bold: true },
      { label: 'Sanctuary Location', value: fullLocation }
    ]
  });

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15.5px;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
    <p style="margin:0 0 6px;color:#4B524E;">Just a warm, gentle reminder that your mat will be waiting for you in about <strong>4 hours</strong>! We are looking forward to flowing and breathing with you today.</p>

    ${reminderCardHtml}

    <div style="font-size:13.5px;color:#5C6260;line-height:1.7;">
      <p style="margin:0 0 8px;"><span style="color:#C8A253;">✦</span> <strong>Arrive 10–15 minutes early</strong> to unwind and settle onto your mat before doors close.</p>
      <p style="margin:0 0 8px;"><span style="color:#C8A253;">✦</span> <strong>Everything is prepared for you:</strong> Complimentary Manduka Pro mat, cork blocks, bolsters &amp; herbal tea.</p>
      <p style="margin:0;"><span style="color:#C8A253;">✦</span> Wear comfortable, breathable stretch attire and hydrate gently beforehand.</p>
    </div>

    ${buildLorieSignature('See you very soon on the mat,')}
  `;

  const result = await dispatchEmail({
    to: registration.email,
    recipientName: registration.studentName,
    subject,
    html: buildSanctuaryEmailHtml({
      eyebrow: '4-HOUR SESSION REMINDER',
      heading: 'Your Mat Will Be Waiting for You Soon',
      subheading: `${registration.className} • ${registration.classTime || ''}`,
      bodyHtml
    }),
    text: `Hi ${firstName},\n\nGentle reminder that your ${registration.className} session starts in about 4 hours (${registration.classDate} at ${registration.classTime}).\nLocation: ${fullLocation}\nBooking Ref: ${registration.bookingRef}\n\nPlease arrive 10–15 minutes early — your Manduka mat and herbal tea ritual await!\n\nSee you soon,\nLorie — stretchwithlorie Sanctuary`,
    emailType: 'class_reminder_4h',
    referenceId: registration.bookingRef,
    registrationId: registration.id
  });

  if (result.success) {
    await pool.query(
      'UPDATE registrations SET reminder_sent_at = CURRENT_TIMESTAMP WHERE id = $1',
      [registration.id]
    );
  }

  return result;
}

/**
 * 3. Send Warm Missed-Class Care & Check-In Email (When client misses a scheduled session)
 */
export async function sendMissedClassCareEmail(registration) {
  if (!registration || !isDeliverableEmail(registration.email)) {
    return { skipped: true };
  }

  await ensureEmailSchema();
  const firstName = getFirstName(registration.studentName);
  const studioWhatsapp = process.env.STUDIO_WHATSAPP || '+233 24 123 4567';
  const whatsappDigits = studioWhatsapp.replace(/[^0-9]/g, '');

  const subject = `Thinking of you, ${firstName} — we missed you on the mat today 🤍`;
  const niceDate = formatReadableDate(registration.classDate);

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15.5px;">Dear <strong>${escapeHtml(firstName)}</strong>,</p>
    <p style="margin:0 0 14px;color:#4B524E;">We had your mat prepared for <strong>${escapeHtml(registration.className)}</strong> (${escapeHtml(niceDate)}${registration.classTime ? ` • ${escapeHtml(registration.classTime)}` : ''}), and noticed you weren&rsquo;t able to make it in.</p>

    <p style="margin:0 0 16px;color:#2B2E31;">First and foremost, I wanted to reach out personally with genuine care to ask: <strong>are you okay, and is everything well with you?</strong></p>

    <div style="background-color:#FAF8F5;border:1px solid #E6E1D8;border-left:4px solid #C8A253;border-radius:14px;padding:18px 20px;margin:22px 0;font-family:Georgia,'Times New Roman',serif;font-style:italic;color:#5A6952;font-size:15px;line-height:1.65;">
      &ldquo;Your well-being always matters more than a schedule. Whether Accra traffic held you back, work ran late, or you simply weren&rsquo;t feeling your best today — there is zero judgment here, only warmth and care.&rdquo;
    </div>

    <p style="margin:0;color:#4B524E;">Whenever you have a quiet moment, feel free to <strong>reply directly to this email</strong> or send me a quick message on WhatsApp to let me know what kept you from making it today, or if there is any way I can support you.</p>

    ${buildLorieSignature('Sending you warmth, rest & gentle energy,')}
  `;

  const result = await dispatchEmail({
    to: registration.email,
    recipientName: registration.studentName,
    subject,
    html: buildSanctuaryEmailHtml({
      eyebrow: 'A GENTLE CHECK-IN FROM LORIE',
      heading: `We Missed You Today, ${firstName}`,
      subheading: 'Checking in with warmth & care',
      bodyHtml,
      ctaLabel: 'Message Lorie on WhatsApp',
      ctaUrl: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hi Lorie, thank you for checking in on me regarding my ${registration.className} session (${registration.bookingRef}).`)}`
    }),
    text: `Dear ${firstName},\n\nWe had your mat ready for ${registration.className} (${registration.classDate} at ${registration.classTime}) and noticed you couldn't make it today.\n\nFirst and foremost, I just wanted to check in on you with care — are you okay, and is everything alright with you? If you'd like to share why you couldn't make it or need any support, please reply to this email or message me on WhatsApp (${studioWhatsapp}).\n\nSending you warmth and care,\nLorie — stretchwithlorie Sanctuary`,
    emailType: 'missed_class_checkin',
    referenceId: registration.bookingRef,
    registrationId: registration.id
  });

  if (result.success) {
    await pool.query(
      'UPDATE registrations SET missed_email_sent_at = CURRENT_TIMESTAMP WHERE id = $1',
      [registration.id]
    );
  }

  return result;
}
