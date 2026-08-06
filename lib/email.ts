import nodemailer, { Transporter } from 'nodemailer';

// Gmail App Password Setup (SECURITY NOTES):
// 1. You MUST enable 2FA on your Google Account first:
//    https://myaccount.google.com/security → "2-Step Verification" → ON
// 2. Then generate an App Password (16 chars, no spaces):
//    https://myaccount.google.com/apppasswords
//    → Select app: "Mail"  → Select device: "Other (Custom name)"  → Generate
// 3. Use the 16-char token as GMAIL_APP_PASSWORD in .env
//    NEVER use your real Google account password here.
// 4. Free Gmail SMTP limit: ~500 emails/day (rolling 24h).
//    Acceptable for admin-only 2FA; scale up to SendGrid/Resend/SES for more.
//
// We use port 465 (SSL) below.  Port 587 with STARTTLS is also valid
// (set secure: false and requireTLS: true if you prefer 587).

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    // Don't crash the app at import-time — instead fail lazily with a clear
    // error when someone tries to send an email without env vars set.
    cachedTransporter = null as unknown as Transporter;
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // true for port 465 (SSL), false for 587 (STARTTLS)
    auth: {
      user,
      pass,
    },
    // Gmail SMTP-specific tuning
    pool: true, // Reuse the connection (fewer handshakes)
    maxConnections: 1, // Keep it polite for the free Gmail quota
    maxMessages: 100,
  });

  return cachedTransporter;
}

export function buildOtpEmailHtml(otpCode: string, userName: string, expiresMinutes = 10): string {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Your DIF Property Care Admin OTP</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
          Ubuntu, Cantarell, 'Helvetica Neue', sans-serif;
        background-color: #f4f6fa;
        padding: 24px 12px;
        color: #1E293B;
      }
      .container {
        max-width: 520px;
        margin: 0 auto;
        background: #ffffff;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 8px 32px rgba(30, 41, 59, 0.08);
      }
      .header {
        background: linear-gradient(135deg, #C85228 0%, #E07A44 100%);
        padding: 28px 32px;
        color: #ffffff;
      }
      .header h1 {
        font-size: 22px;
        font-weight: 700;
        letter-spacing: -0.3px;
      }
      .header p {
        margin-top: 6px;
        font-size: 14px;
        opacity: 0.92;
      }
      .body {
        padding: 32px;
      }
      .greeting {
        font-size: 16px;
        color: #334155;
        line-height: 1.6;
        margin-bottom: 20px;
      }
      .greeting strong { color: #1E293B; }
      .otp-card {
        background: #FFF7F3;
        border: 1px dashed #E4A48A;
        border-radius: 12px;
        padding: 28px 16px;
        text-align: center;
        margin: 24px 0;
      }
      .otp-label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 1.2px;
        color: #C85228;
        font-weight: 600;
        margin-bottom: 12px;
      }
      .otp-code {
        font-family: 'Courier New', ui-monospace, monospace;
        font-size: 40px;
        font-weight: 800;
        letter-spacing: 14px;
        color: #1E293B;
        padding-left: 14px;
      }
      .notice {
        background: #FEF3C7;
        border-left: 4px solid #D97706;
        color: #78350F;
        font-size: 13px;
        padding: 12px 14px;
        border-radius: 6px;
        line-height: 1.5;
        margin: 20px 0;
      }
      .info {
        font-size: 13px;
        color: #475569;
        line-height: 1.6;
        margin-top: 16px;
      }
      .info li { margin: 4px 0 4px 20px; }
      .divider {
        height: 1px;
        background: #E2E8F0;
        margin: 28px 0 20px 0;
      }
      .footer {
        font-size: 12px;
        color: #94A3B8;
        text-align: center;
        padding: 0 32px 32px 32px;
        line-height: 1.6;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>DIF Property Care — Admin Access</h1>
        <p>One-Time Password (OTP) Verification</p>
      </div>
      <div class="body">
        <p class="greeting">
          Hello <strong>${userName}</strong>,<br/>
          We received an admin login request. Enter the 6-digit code below to continue:
        </p>

        <div class="otp-card">
          <div class="otp-label">Your one-time code</div>
          <div class="otp-code">${otpCode}</div>
        </div>

        <div class="notice">
          ⏱ This code expires in <strong>${expiresMinutes} minutes</strong> and can only be used once.
          Never share this code with anyone — our team will never ask for it.
        </div>

        <ul class="info">
          <li>If you didn't request this code, your password may be compromised — change it immediately and notify the system owner.</li>
          <li>Each new login or resend invalidates any previous codes.</li>
          <li>You have a limited number of verification attempts before a temporary lockout.</li>
        </ul>

        <div class="divider"></div>

        <p class="info" style="margin-top:0;">
          <strong>Didn't request this?</strong> No further action is needed — your account remains secure as long as you don't share the OTP.
        </p>
      </div>
      <div class="footer">
        © ${new Date().getFullYear()} DIF Property Care. All rights reserved.<br/>
        Sent to ${userName} — this is a service email.
      </div>
    </div>
  </body>
  </html>
  `;
}

export interface SendOtpEmailArgs {
  toEmail: string;
  userName: string;
  otpCode: string;
  expiresMinutes?: number;
}

export async function sendOtpEmail({
  toEmail,
  userName,
  otpCode,
  expiresMinutes = 10,
}: SendOtpEmailArgs): Promise<void> {
  const transporter = getTransporter();

  if (!transporter) {
    throw new Error(
      'Gmail SMTP is not configured. Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in .env. ' +
      'See lib/email.ts comments for App Password setup instructions.'
    );
  }

  const fromName = 'DIF Property Care Admin';
  const fromAddress = process.env.GMAIL_USER!;

  const html = buildOtpEmailHtml(otpCode, userName, expiresMinutes);

  // Plain-text fallback for mail clients that strip HTML
  const text =
    `DIF Property Care — Admin OTP\n\n` +
    `Hello ${userName},\n\n` +
    `Your one-time code is: ${otpCode}\n\n` +
    `It expires in ${expiresMinutes} minutes and is single-use. ` +
    `Never share this code. If you didn't request this, ignore this email.`;

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromAddress}>`,
    to: toEmail,
    replyTo: fromAddress,
    subject: `Your DIF Admin OTP: ${otpCode}`,
    // Include the OTP in the subject too — admins often glance at subject first.
    // (This is safe because the email itself is already the second factor.)
    text,
    html,
    // Security-related headers so Gmail doesn't flag this as spoofed spam
    headers: {
      'X-Priority': '1',
      'X-MSMail-Priority': 'High',
      Importance: 'High',
    },
  });

  // SECURITY: Never log the OTP itself.  Log only the message ID and recipient domain.
  const recipientDomain = toEmail.split('@')[1] ?? 'unknown';
  console.log(`[OTP-EMAIL] Sent messageId=${info.messageId} domain=${recipientDomain}`);
}
