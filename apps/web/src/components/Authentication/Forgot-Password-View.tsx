"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/utils/toast";

// Figma script-er email regex — exact same logic, tai validation identical thake.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// হিন্ট (কী): Email দিয়ে ৬-ডিজিট recovery code পাঠানোর Figma forgot-password screen।
// হিন্ট (কেন): Verify email → OTP (forget-password) → reset-password page-এ
//                query-string সহ email নিয়ে যায়।
// হিন্ট (কীভাবে): `emailOtp.sendVerificationOtp(type: "forget-password")`
//                call করে success hole redirect, error hole Figma toast দেখাও।
const ForgotPasswordView = () => {
  const router = useRouter();

  // Invalid email hole input-ta focus korte ref lagbe (Figma script er behavior).
  const emailRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  // Form submit — age email validate (Figma regex), tarpor OTP request + redirect.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (sending) return;

    if (!EMAIL_PATTERN.test(email.trim())) {
      showToast.error("Please enter a valid email address.");
      emailRef.current?.focus();
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    setSending(true);

    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: normalizedEmail,
        type: "forget-password",
      });

      if (error) {
        showToast.error(
          error.message || "Something went wrong. Please try again.",
        );
        return;
      }

      // Success notice dekhao (Figma design), tarpor reset page-এ redirect.
      setNoticeOpen(true);
      router.push(`/reset-password?email=${encodeURIComponent(normalizedEmail)}`);
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface font-body antialiased">
      {/* Split-Screen Recovery Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Left Showcase Panel (Desktop) */}
          <section aria-label="Account Recovery" className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low relative overflow-hidden">
            <img src="/Image/forgot_password_visual_signal_viaduct/screen.jpeg" alt="World Railway elevated viaduct and illuminated signal bridge at night" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-background/90 via-dark-background/35 to-dark-background/95 pointer-events-none" aria-hidden="true"></div>

            <div className="relative z-10 flex flex-col gap-6">
              <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full border border-dark-primary/40 bg-dark-primary-container/60 text-dark-on-primary-container font-label text-label-md">
                <span className="material-symbols-outlined text-dark-primary text-title-md" aria-hidden="true">shield_lock</span>
                <span>Account Recovery</span>
              </span>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                  Get back on track in moments
                </h2>
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                  Request a 6-digit recovery code using your registered email address.
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-lg border border-dark-outline-variant bg-dark-surface/85 backdrop-blur-md p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-primary-container text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">mail</span>
                </span>
                <div>
                  <p className="font-title text-title-md text-dark-on-surface">Email Verification</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Receive your 6-digit reset code directly in your inbox.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Form Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="w-full max-w-md bg-dark-surface/85 backdrop-blur-md border border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
              {/* Top Back Button */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  <span>Back</span>
                </button>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">RECOVERY</span>
              </div>

              <header className="flex flex-col gap-1.5">
                <h1 className="font-headline text-headline-md text-dark-on-surface">Reset your password</h1>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  Enter your registered email to receive a 6-digit verification code.
                </p>
              </header>

              {/* Neutral green-tinted success notice (shown after submit) */}
              <div
                id="reset-success-notice"
                role="status"
                className={`${noticeOpen ? "" : "hidden "}rounded border border-emerald/50 bg-emerald-container/60 px-4 py-3 flex items-start gap-3`}
              >
                <span className="material-symbols-outlined text-emerald text-title-lg shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
                <p id="reset-success-text" className="font-body text-body-sm text-on-emerald-container text-pretty">
                  If an account exists, a 6-digit verification code has been sent to your email.
                </p>
              </div>

              <form id="forgot-form" className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
                {/* Email Field */}
                <label id="forgot-email-wrap" className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md text-dark-on-surface">Email</span>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">mail</span>
                    <input
                      id="forgot-email"
                      ref={emailRef}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                    />
                  </div>
                </label>

                {/* Primary CTA */}
                <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change">
                  <span>Send verification code</span>
                </button>
              </form>

              {/* Back to login */}
              <footer className="flex items-center justify-center pt-2 border-t border-dark-outline-variant">
                <Link href="/sign-in" className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-primary hover:opacity-80 transition-opacity duration-state-change">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  <span>Back to login</span>
                </Link>
              </footer>
            </article>
          </div>

        </div>
      </main>
    </div>
  );
};

export default ForgotPasswordView;
