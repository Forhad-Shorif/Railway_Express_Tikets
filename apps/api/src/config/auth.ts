import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { db } from "./db.js";
import { sendOTPEmail } from "./email.js";

// Better Auth server config — Express `/api/auth/*` route e serve hobe.
// Why: auth er sob logic (user/account/session) ek jaygay (API), web shudhu
// `auth-client` diye call kore — dual implementation na.
// How: shared `db` (config/db.ts) diye adapter lagano, tai Better Auth nijer
// user/account/session/verification collection **oi same DB** te save korbe.

export const auth = betterAuth({
  // Secret/env na thakle dev-e Better Auth nijei default nibe, kintu production-e
  // MUST set — tai explicit nitechi jate kono silent fallback na thake.
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:8000",

  // Web origin allowlist — cross-origin credential (cookie) er jonno wildcard na.
  // Origin key same rakhhte hobe app.ts CORS er sathe (dual key chain, ekta
  // set korle o chole) — na hole production-e CORS block + CSRF reject hoy.
  trustedOrigins: [
    process.env.WEB_ORIGIN ||
      process.env.NEXT_PUBLIC_APP_BASE_URL ||
      "http://localhost:3000",
  ],

  emailAndPassword: {
    enabled: true,
    // Feature-spec v1.2: email verify na korle account active dorkar na.
    requireEmailVerification: true,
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
