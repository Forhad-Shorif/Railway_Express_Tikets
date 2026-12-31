import nodemailer from "nodemailer";

import { env } from "./env.js";

// What: OTP email pathaNar jonne SMTP transporter (docs spec: Nodemailer + SMTP).
// Why: Better Auth nijei OTP toiri kore, pathabe amader kaj — ei module-tai
//      sei "email service" layer. SMTP env (.env) set na hole transporter null
//      thake ar OTP console-e print hoy (dev fallback) — signup/reset kabho
//      break hoy na.
// How: transporter ekbar create hoy (module load-e). sendOTPEmail() sob
//      failure-e catch kore + OTP console-e log kore, tai email jay na holeo
//      user OTP paite pare (server log theke) ar auth flow chole.

type OtpType =
  | "sign-in"
  | "email-verification"
  | "forget-password"
  | "change-email";

// OTP type onujayi subject — user bojhe keno code lagche.
const SUBJECT: Record<OtpType, string> = {
  "email-verification": "Verify your email — Railway E-Ticketing",
  "forget-password": "Reset your password — Railway E-Ticketing",
  "change-email": "Confirm your new email — Railway E-Ticketing",
  "sign-in": "Your sign-in code — Railway E-Ticketing",
};

// env.smtp (config/env.ts) theke settings — incomplete hole transporter = null.
const { host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, pass: SMTP_PASS } = env.smtp;
const SMTP_FROM = env.smtp.from || (SMTP_USER ? `Railway E-Ticketing <${SMTP_USER}>` : "");

const transporter =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        // Port 465 = implicit TLS (SMTPS), baki (587) = STARTTLS.
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      })
    : null;

// Startup status — secret na dekhay shudhu on/off bole, jate bujha jay
// .env SMTP fill + API restart hoyeche kina (env change por restart lagay).
console.log(
  transporter
    ? `[auth] email: SMTP configured → ${SMTP_HOST}:${SMTP_PORT}`
    : env.isProduction
      ? "[auth] email: SMTP NOT configured — production-e OTP pathano fail hobe"
      : "[auth] email: SMTP NOT configured — dev-e OTP console-e print hobe",
);

// What: OTP toiri kore email-e pathay; production-e fail hole throw kore.
// Why: production-e OTP console/log-e gele credential leak hoy, tai SMTP
//      missing/fail hole silently success na dekhiye error deya safer.
// How: dev-e transporter na thakle/ fail korle console-e OTP print (testing);
//      production-e transporter chara throw, sendMail fail korleo throw.
export async function sendOTPEmail(
  email: string,
  otp: string,
  type: OtpType,
): Promise<void> {
  const subject = SUBJECT[type] ?? SUBJECT["email-verification"];
  const text = [
    "Hello,",
    "",
    `Your verification code is: ${otp}`,
    "",
    "This code expires in 5 minutes. If you did not request this, ignore this email.",
    "",
    "— Railway E-Ticketing",
  ].join("\n");

  if (!transporter) {
    // Production-e SMTP chara auth flow cholbe na — fail fast, OTP log na.
    if (env.isProduction) {
      throw new Error("[auth] SMTP is not configured");
    }
    // Dev fallback — SMTP env set hole ei branch cholbe na.
    console.log(`[auth] OTP (${type}) → ${email} : ${otp}`);
    return;
  }

  try {
    await transporter.sendMail({
      from: SMTP_FROM || SMTP_USER,
      to: email,
      subject,
      text,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">
          <h2 style="margin:0 0 8px;color:#0f172a">Railway E-Ticketing</h2>
          <p style="color:#475569;margin:0 0 16px">${subject}</p>
          <p style="font-size:32px;font-weight:700;letter-spacing:6px;color:#0891b2;margin:16px 0">${otp}</p>
          <p style="color:#64748b;font-size:13px">This code expires in 5 minutes. If you did not request this, ignore this email.</p>
        </div>`,
    });
    console.log(`[auth] OTP emailed (${type})`);
  } catch (err) {
    // Error log-e PII/OTP nei; production-e throw jate client fail dekhay.
    console.error(
      `[auth] OTP email failed (${type}):`,
      err instanceof Error ? err.message : "unknown error",
    );
    if (env.isProduction) {
      throw new Error(`[auth] Could not send ${type} OTP email`);
    }
    // Dev fallback — SMTP fail korleo local testing cholbe.
    console.log(`[auth] OTP (${type}) → ${email} : ${otp}`);
  }
}
