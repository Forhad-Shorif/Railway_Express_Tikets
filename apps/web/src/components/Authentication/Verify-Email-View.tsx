"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { isValidOtp } from "@/lib/validators";
import { showToast } from "@/lib/utils/toast";

const RESEND_SECONDS = 30;

// হিন্ট (কী): Figma "Verify Email" static page → React component, ekdom verbatim markup.
// হিন্ট (কেন): signup er por OTP diye email confirm korte hobe; URL-e asha
//                email diye Better Auth verify + resend call hobe.
const VerifyEmailView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = (searchParams.get("email") || "").trim();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  // Resend cooldown — mount-ei 30s shuru, prati second ekta tick kore;
  // unmount hole interval cleanup hoy (memory leak na).
  useEffect(() => {
    const timer = setInterval(() => {
      setResendIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // OTP field — shudhu digit rakhe, max 6 (paste-o filter hoy).
  function handleOtpChange(e: React.ChangeEvent<HTMLInputElement>): void {
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
  }

  // Verify handler — 6-digit code pathiye Better Auth check kore;
  // success hole Figma script moton badge "Verified" + rows hide, tarpor sign-in e redirect.
  async function handleVerify(): Promise<void> {
    if (loading || verified) return;

    if (!email) {
      showToast.error("Email address is missing. Please sign up again.");
      return;
    }
    if (!isValidOtp(otp)) {
      showToast.error(
        "Please enter the complete 6-digit verification code."
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.emailOtp.verifyEmail({
        email,
        otp: otp.trim(),
      });

      if (error) {
        // Server er real message-i toast-e dekhano.
        showToast.error(error.message || "Invalid or expired code.");
        return;
      }

      // Figma script: badge Pending → Verified, input + actions row hide.
      setVerified(true);

      // Tumar flow: signup verification SESH → sora sori dashboard (sign-in
      // page na). Signup-e stored short-lived credential diye auto-login;
      // creds na thakle (notun tab-e link khola) fallback = normal sign-in.
      try {
        const raw = sessionStorage.getItem("rw_signup_auth");
        sessionStorage.removeItem("rw_signup_auth");
        const creds = raw ? (JSON.parse(raw) as { email?: string; password?: string }) : null;

        if (creds?.email === email && creds.password) {
          const { error: loginError } = await authClient.signIn.email({
            email: creds.email,
            password: creds.password,
          });
          if (!loginError) {
            router.push("/dashboard/passengers");
            router.refresh();
            return;
          }
        }
      } catch {
        // Corrupt/absent store → niche fallback path.
      }
      router.push("/sign-in");
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Resend handler — notun OTP pathay (purono ta server rotate kore);
  // cooldown+loading lock thake na hole 30s abar lock hoy.
  async function handleResend(): Promise<void> {
    if (resendIn > 0 || loading) return;

    if (!email) {
      showToast.error("Email address is missing. Please sign up again.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });

      if (error) {
        showToast.error(error.message || "Could not resend the code.");
        return;
      }

      setOtp("");
      setResendIn(RESEND_SECONDS);
      showToast.success("A new verification code is on its way.");
    } catch {
      showToast.error("Could not resend the code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface font-body antialiased"
      data-stitch-vh="min-h-[1024px]===min-h-screen"
    >
      {/* Split-Screen Verification Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Left Showcase Panel (Desktop) */}
          <section aria-label="Account Security" className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low relative overflow-hidden">
            <img src="/Image/verify_visual_smart_boarding_gates/screen.jpeg" alt="Modern World Railway smart boarding gates illuminated at night" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-background/90 via-dark-background/35 to-dark-background/95 pointer-events-none" aria-hidden="true"></div>

            <div className="relative z-10 flex flex-col gap-6">
              <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald/40 bg-emerald-container/60 text-on-emerald-container font-label text-label-md">
                <span className="material-symbols-outlined text-emerald text-title-md" aria-hidden="true">verified_user</span>
                <span>Verified Passenger</span>
              </span>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                  One quick check before you board
                </h2>
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                  Confirming your email protects your bookings and ensures e-tickets and schedule alerts reach you reliably.
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-lg border border-dark-outline-variant bg-dark-surface/85 backdrop-blur-md p-5 flex items-center gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-dark-primary-container text-dark-on-primary-container shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">mark_email_read</span>
              </span>
              <div>
                <p className="font-title text-title-md text-dark-on-surface">Instant E-Ticket Delivery</p>
                <p className="font-body text-body-sm text-dark-on-surface-variant">PDF boarding passes and seat updates sent straight to your verified inbox.</p>
              </div>
            </div>
          </section>

          {/* Right Form Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="w-full max-w-md bg-dark-surface/85 backdrop-blur-md border border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
              {/* Top Back Button */}
              <div className="flex items-center justify-between">
                <Link href="/sign-up" className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded transition-colors duration-state-change">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  <span>Back</span>
                </Link>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">SIGN UP · VERIFY</span>
              </div>

              <header className="flex flex-col gap-1.5">
                <h1 className="font-headline text-headline-md text-dark-on-surface">Verify your email</h1>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  Enter the 6-digit verification code sent to your email to complete sign up.
                </p>
              </header>

              {/* Email Verification Block */}
              <section aria-labelledby="email-verify-title" className="rounded border border-dark-outline-variant bg-dark-surface-container-low p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-dark-primary text-title-lg" aria-hidden="true">mail</span>
                    <h2 id="email-verify-title" className="font-title text-title-md text-dark-on-surface">Email verification</h2>
                  </div>
                  <span
                    id="email-status-badge"
                    className={
                      verified
                        ? "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-container text-on-emerald-container font-label text-label-md"
                        : "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-container text-on-amber-container font-label text-label-md"
                    }
                  >
                    <span>{verified ? "Verified" : "Pending"}</span>
                  </span>
                </div>

                <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {email}
                </p>

                <div id="email-input-row" className={`${verified ? "hidden " : ""}flex items-center gap-2`}>
                  <input
                    id="email-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    aria-label="Email 6-digit verification code"
                    placeholder="6-digit code"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={handleOtpChange}
                    className="flex-1 min-w-0 px-3.5 py-2 rounded border border-dark-outline-variant bg-dark-surface text-dark-on-surface placeholder:text-dark-on-surface-variant font-mono text-mono-md tabular-nums tracking-widest focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                  />
                  <button
                    id="verify-email-btn"
                    data-component-id="button-primary"
                    data-component-type="button"
                    data-component-variant="primary"
                    type="button"
                    disabled={loading}
                    onClick={handleVerify}
                    className="shrink-0 px-4 py-2 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change"
                  >
                    <span>Verify Email</span>
                  </button>
                </div>

                <div id="email-actions-row" className={`${verified ? "hidden " : ""}flex items-center justify-between gap-2`}>
                  <button
                    type="button"
                    disabled={resendIn > 0 || loading}
                    onClick={handleResend}
                    className="font-label text-label-md text-dark-primary hover:opacity-80 transition-opacity duration-state-change"
                  >
                    <span>Resend email code</span>
                  </button>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">Check inbox or spam</span>
                </div>
              </section>

              <footer className="flex items-center justify-center pt-2 border-t border-dark-outline-variant">
                <Link href="/sign-up" className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change">
                  <span>Back to Sign Up</span>
                </Link>
              </footer>
            </article>
          </div>

        </div>
      </main>
    </div>
  );
};

export default VerifyEmailView;
