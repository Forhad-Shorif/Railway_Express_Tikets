import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { db } from "./db.js";
import { env } from "./env.js";
import { sendOTPEmail } from "./email.js";

// Better Auth server config — Express `/api/auth/*` route e serve hobe.
// Why: auth er sob logic (user/account/session) ek jaygay (API), web shudhu
// `auth-client` diye call kore — dual implementation na.
// How: shared `db` (config/db.ts) diye adapter lagano, tai Better Auth nijer
// user/account/session/verification collection **oi same DB** te save korbe.

export const auth = betterAuth({
  // Signing secret — BETTER_AUTH_SECRET (random, >=32 char). Eta web-side
  // instance er sathe EKOI value, noy hole session cookie verify hobe na.
  secret: env.authSecret,

  // Auth server er nijer origin (BETTER_AUTH_URL = http://localhost:8000).
  // Why: Better Auth link/callback/redirect ei origin diye banay; web origin
  // (:3000) dile oi dike pathabe, jekhane auth handler nei.
  baseURL: env.authUrl,

  // Web origin allowlist — cross-origin credential (cookie) er jonno wildcard na.
  // Origin key same rakhhte hobe app.ts CORS er sathe (dual key chain, ekta
  // set korle o chole) — na hole production-e CORS block + CSRF reject hoy.
  trustedOrigins: [env.webOrigin],

  emailAndPassword: {
    enabled: true,
    // Feature-spec v1.2: email verify na korle account active dorkar na.
    requireEmailVerification: true,
  },

  // Email verify Hoye gele ekoi response-e session set hobe — signup-er por
  // browser-e password store kore abar sign-in korar dorkar nei (secure+simple).
  emailVerification: {
    autoSignInAfterVerification: true,
  },

  // Auth endpoint rate limit — production-only default na, explicit ON.
  // Memory store single instance-er jonno; limits: global 100/min, auth 5/min.
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
    },
  },

  user: {
    additionalFields: {
      // 📱 Phone — Figma sign-up e 11-digit BD mobile number nite hoi, tai
      // input: true NA hole Better Auth eta strip kore felle. required: false
      // (form-e required, server-e lenient) — kono signup break hobe na.
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      // 🎭 Role — DB te lowercase value: "passengers" (user decision).
      // input: false → client theke jeo pathaleo ignore hobe (public signup
      // shobshomoy passengers toiri korbe). Web-side (Navbar/Profile-Menu/
      // Sidebar) role ke lowercase kore compare kore, tai value match kore.
      role: {
        type: "string",
        defaultValue: "passengers",
        required: true,
        input: false,
      },
      // 🖼️ Profile cover image (optional)
      coverImage: {
        type: "string",
        required: false,
        input: false,
      },
      // 🚦 Account status — "active" | "suspended"
      status: {
        type: "string",
        defaultValue: "active",
        required: false,
        input: false,
      },
      // 💳 Payment flag (future feature)
      payment: {
        type: "boolean",
        defaultValue: false,
        required: false,
        input: false,
      },
    },
  },

  // transaction: false → standalone MongoDB (replica set na) teo chole;
  // client pass na korle transactions anyway enabled na.
  database: mongodbAdapter(db, { transaction: false }),

  plugins: [
    emailOTP({
      // OTP delivery — config/email.ts SMTP diye pathay (SMTP env na hole
      // oi file nijei console-e print kore, dev fallback).
      sendVerificationOTP: (d) => sendOTPEmail(d.email, d.otp, d.type),
      // Link-based verification bad diye sob jaygay OTP use hobe (Figma flow).
      // eta true hole Better Auth core er signup-er default verification
      // (link) email ke nijer OTP email diye REPLACE kore — tai signup-e
      // user OTP-i pay, link na.
      overrideDefaultEmailVerification: true,
      // Sign-in OTP diye notun account auto-create bondho — signup alada
      // (phone/name validation soho), ar unknown email-e OTP pathano bondho.
      disableSignUp: true,
      // OTP DB-te plaintext na, hash kore save hobe.
      storeOTP: "hashed",
      // 5 minute expiry — email-er text-er sathe consistent.
      expiresIn: 300,
      // OTP pathano/verify endpoint rate limit (per-IP 3/min).
      rateLimit: {
        window: 60,
        max: 3,
      },
      // Change-email o OTP diye — Better Auth nijer changeEmail flow takei
      // OTP te switch kore, notun kichu banate hobe na.
      changeEmail: {
        enabled: true,
        verifyCurrentEmail: true,
      },
    }),
  ],
});

// Session theke safe user type — Express `req.user` er jonno.
type SessionResult = Awaited<ReturnType<typeof auth.api.getSession>>;
export type SessionUser = NonNullable<SessionResult>["user"];
