import nodemailer from "nodemailer";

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

// Env theke SMTP settings nilo; incomplete hole transporter = null (console mode).
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_FROM =
  process.env.SMTP_FROM ||
  (process.env.SMTP_USER ? `Railway E-Ticketing <${process.env.SMTP_USER}>` : "");

const transporter =
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: SMTP_PORT,
        // Port 465 = implicit TLS (SMTPS), baki (587) = STARTTLS.
        secure: SMTP_PORT === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    : null;

// Startup status — secret na dekhay shudhu on/off bole, jate bujha jay
// .env SMTP fill + API restart hoyeche kina (env change por restart lagay).
console.log(
  transporter
    ? `[auth] email: SMTP configured → ${process.env.SMTP_HOST}:${SMTP_PORT}`
    : "[auth] email: SMTP NOT configured → OTP will print to console (fill src/.env + restart API)",
);

// What: OTP toiri kore email-e pathay. Failure-e throw NA kore console fallback.
// Why: email provider down/typo holeo user signup/reset atke na — Better Auth
//      request error dite pare, sei jonno sob try/catch.
// How: transporter na thakle (SMTP env unfilled) shudhu console-e print;
//      thakle sendMail, catch hole error log + OTP abar console-e print.
export async function sendOTPEmail(
  email: string,
  otp: string,
  type: OtpType,
): Promise<void> {
  console.log(`[auth] sendOTPEmail entry (${type}) → ${email}`);
  const subject = SUBJECT[type] ?? SUBJECT["email-verification"];
  const text = [
    "Hello,",
    "",
    `Your verification code is: ${otp}`,
    "",
    "This code expires in 10 minutes. If you did not request this, ignore this email.",
    "",
    "— Railway E-Ticketing",
  ].join("\n");

  if (!transporter) {
    // Dev fallback — SMTP env set hole ei branch cholbe na.
    console.log(`[auth] OTP (${type}) → ${email} : ${otp}`);
    return;
  }

  try {
    await transporter.sendMail({
      from: SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject,
      text,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">
          <h2 style="margin:0 0 8px;color:#0f172a">Railway E-Ticketing</h2>
          <p style="color:#475569;margin:0 0 16px">${subject}</p>
          <p style="font-size:32px;font-weight:700;letter-spacing:6px;color:#0891b2;margin:16px 0">${otp}</p>
          <p style="color:#64748b;font-size:13px">This code expires in 10 minutes. If you did not request this, ignore this email.</p>
        </div>`,
    });
    console.log(`[auth] OTP emailed (${type}) → ${email}`);
  } catch (err) {
    // Email fail holeo auth flow chalte hobe — OTP console-e fallback.
    console.error(
      `[auth] OTP email FAILED (${type}) → ${email}:`,
      err instanceof Error ? err.message : err,
    );
    console.log(`[auth] OTP (${type}) → ${email} : ${otp}`);
  }
}
