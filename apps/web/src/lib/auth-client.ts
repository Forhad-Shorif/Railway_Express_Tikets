import { createAuthClient } from "better-auth/react"
import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins"
import { API_BASE } from "@/lib/api"

// Better Auth client — Express API (`/api/auth/*`) ke call kore.
// Base API_BASE (lib/api.ts) theke — project-wide EKMATRO source
// (NEXT_PUBLIC_API_BASE_URL). Cross-origin hole credentials include +
// exact origin CORS dorkar (app.ts-e set).
// Re-export: Sign-In-Form er moto direct import chole jay.
export { API_BASE }

export const authClient = createAuthClient({
  baseURL: API_BASE,
  // Cookie cross-origin pathate gele `credentials: "include"` MUST.
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    // Server (apps/api/src/config/auth.ts) er additionalFields schema —
    // type-only, web-e alada DB/auth instance chara.
    inferAdditionalFields({
      user: {
        phone: { type: "string", required: false, input: true },
        role: {
          type: "string",
          defaultValue: "passengers",
          required: true,
          input: false,
        },
        coverImage: { type: "string", required: false, input: false },
        status: {
          type: "string",
          defaultValue: "active",
          required: false,
          input: false,
        },
        payment: {
          type: "boolean",
          defaultValue: false,
          required: false,
          input: false,
        },
      },
    }),
    // OTP endpoints: sendVerificationOtp / verifyEmail / resetPassword.
    emailOTPClient(),
  ],
})
