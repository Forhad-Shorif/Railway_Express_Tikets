"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { authClient, API_BASE, getDashboardPathForRole } from "@/lib/auth-client";
import { isSafeInternalPath } from "@/lib/validators";
import { showToast } from "@/lib/utils/toast";

// Figma login page (`Figma-Design/login_world_railway/code.html`) theke
// VERBATIM port — markup, class string, icon ligature, toast design shob match.
// Tailwind tokens (bg-dark-*, text-title-md, font-body...) already globals.css-e.

// Email format check — Figma script er same regex, submit er agei validate kore.
const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

// হিন্ট (কী): Figma static login page ke React client component-e port kora hoise.
// হিন্ট (কেন): design verbatim thakbe, kintu validation/toast/auth call React state diye.
// হিন্ট (কীভাবে): `<body>` er class gula wrapper div-e, inline script logic handlers-e.
const SignInPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Controlled inputs — value + change handler diye state-e rakhte hoy.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Login 2-step flow: "form" = email+password, "otp" = Figma `#login-verify-step`.
  // Password+OTP (approved flow): password dry-check + sign-in OTP pathano →
  // tarpor OTP diye session.
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");
  // Busy lock — double-submit + API call choler somoy duplicate rokhte.
  const [busy, setBusy] = useState(false);
  // Password hide/show — input type + eye icon ligature er state.
  const [showPassword, setShowPassword] = useState(false);

  // Validation fail hole input-e focus — tai ref lagbe.
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // হিন্ট (কী): Eye click — password hide/show toggle (Figma script er same).
  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  // হিন্ট (কী): Back button — jekhane theke eshechi shekhane back.
  const handleGoBack = () => {
    window.history.back();
  };

  // Step-1 submit — validate → password dry-check → sign-in OTP → step-2 (OTP).
  // Why: approved flow = email → password → OTP → dashboard; password thik na
  // hole OTP-i jabe na. How: /verify-password → emailOtp.sendVerificationOtp.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    if (!isValidEmail(email)) {
      showToast.error(
        "Please enter a valid email address (e.g. name@example.com)."
      );
      emailRef.current?.focus();
      return;
    }

    if (!password || password.length < 8) {
      showToast.error("Password must be at least 8 characters.");
      passwordRef.current?.focus();
      return;
    }

    setBusy(true);

    try {
      // 1) Password dry-check — session banay na, shudhu valid kina bolbe.
      //    `${API_BASE}/api/v1/auth/verify-password` — base env (NEXT_PUBLIC_API_BASE_URL) theke.
      const res = await fetch(`${API_BASE}/api/v1/auth/verify-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: { message?: string };
      } | null;

      if (!res.ok || !body?.success) {
        showToast.error(
          body?.error?.message || "Invalid email or password."
        );
        return;
      }

      // 2) Password thik → sign-in type OTP email-e pathao (step-2 e code lage).
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "sign-in",
      });
      if (error) {
        showToast.error(
          error.message || "Could not send verification code."
        );
        return;
      }

      setOtp("");
      setStep("otp");
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // Step-2 submit — OTP diye final login (password+OTP er last step).
  // Why: signIn.emailOtp session banay + email-o auto-verify kore.
  const handleOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      showToast.error(
        "Please enter the complete 6-digit verification code."
      );
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await authClient.signIn.emailOtp({
        email: email.trim(),
        otp: code,
      });
      if (error) {
        showToast.error(error.message || "Invalid or expired code.");
        return;
      }

      // Success → role dashboard; callbackUrl only when it is a safe internal path.
      const callbackUrl = searchParams.get("callbackUrl");
      const nextPath =
        callbackUrl && isSafeInternalPath(callbackUrl)
          ? callbackUrl
          : getDashboardPathForRole(data?.user?.role);
      router.push(nextPath);
      router.refresh();
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // Step-2 theke Back — abar email+password step-e (state preserve).
  const handleBackToForm = () => {
    setStep("form");
    setOtp("");
  };

  // Resend — notun sign-in OTP pathay (purono ta server rotate kore).
  const handleResendOtp = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "sign-in",
      });
      if (error) {
        showToast.error(
          error.message || "Could not resend the code."
        );
        return;
      }
      showToast.success("A new verification code has been emailed to you.");
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // হিন্ট (কী): OTP input — shudhu digit, max 6 (paste-o filter hoy).
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface font-body antialiased"
      data-stitch-vh="min-h-[1024px]===min-h-screen"
    >
      {/* Split-Screen Auth Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Left Showcase Panel (Desktop) */}
          <section aria-label="World Railway Network" className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low relative overflow-hidden">
            <img src="/Image/login_visual_express_night_terminal/screen.jpeg" alt="World Railway express train arriving at illuminated night terminal" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-background/95 via-dark-background/60 to-dark-background/95 pointer-events-none" aria-hidden="true"></div>

            <div className="relative z-10 flex flex-col gap-6">
              <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald/40 bg-emerald-container/60 text-on-emerald-container font-label text-label-md">
                <span className="material-symbols-outlined text-emerald text-title-md" aria-hidden="true">bolt</span>
                <span>RailPulse Live Network</span>
              </span>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                  Seamless intercity rail across Bangladesh
                </h2>
                <p className="font-body text-body-lg text-dark-on-surface text-pretty max-w-prose">
                  Sign in with your email address to access instant seat selection, live schedules, and e-tickets.
                </p>
              </div>
            </div>

            {/* Live Route Preview Card */}
            <div className="relative z-10 flex flex-col gap-6">
              <div className="rounded-lg border border-dark-outline-variant bg-dark-surface/85 backdrop-blur-md p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-dark-primary-container text-dark-on-primary-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">train</span>
                    </span>
                    <div>
                      <p className="font-title text-title-md text-dark-on-surface">Subarna Express</p>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">TRAIN 701 · NON-STOP</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-container text-on-emerald-container font-label text-label-md">
                    <span>On Time</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 pt-3 border-t border-dark-outline-variant">
                  <div>
                    <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">07:00</p>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">Dhaka (DAC)</p>
                  </div>
                  <div className="flex-1 flex items-center gap-2 px-2">
                    <span className="h-px flex-1 bg-dark-outline-variant"></span>
                    <span className="font-mono text-mono-sm text-dark-primary tabular-nums">5h 15m</span>
                    <span className="h-px flex-1 bg-dark-outline-variant"></span>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">12:15</p>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">Chattogram (CGP)</p>
                  </div>
                </div>
              </div>

              {/* Network Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-dark-outline-variant">
                <div>
                  <p className="font-mono text-mono-lg text-dark-primary tabular-nums">42+</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Intercity Routes</p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-emerald tabular-nums">99.9%</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Ticket Uptime</p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">GMT+6</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Asia/Dhaka</p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Form Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="w-full max-w-md bg-dark-surface/85 backdrop-blur-md border border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
              {/* Top Back Button */}
              <div className="flex items-center justify-between">
                <button type="button" onClick={handleGoBack} className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded transition-colors duration-state-change">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  <span>Back</span>
                </button>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">AUTH · LOGIN</span>
              </div>

              {/* Step 1: Login Form */}
              <div id="login-form-step" className={`${step === "form" ? "flex" : "hidden"} flex-col gap-6`}>
                <header className="flex flex-col gap-1.5">
                  <h1 className="font-headline text-headline-md text-dark-on-surface">Welcome back</h1>
                  <p className="font-body text-body-md text-dark-on-surface-variant">Login with your email and password</p>
                </header>

                <form id="login-form" className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
                  {/* Email Field */}
                  <label id="email-field-wrap" className="flex flex-col gap-1.5 w-full">
                    <span className="font-label text-label-md text-dark-on-surface">Email</span>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">mail</span>
                      <input
                        id="login-email"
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
                    <span className="font-body text-body-sm text-dark-on-surface-variant">Email login requires email verification</span>
                  </label>

                  {/* Password with show/hide eye toggle */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-label text-label-md text-dark-on-surface">Password</span>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">lock</span>
                      <input
                        id="login-password"
                        ref={passwordRef}
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-11 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                      />
                      <button
                        id="toggle-password-btn"
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        onClick={handleTogglePassword}
                        className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary transition-colors duration-state-change"
                      >
                        <span id="toggle-password-icon" className="material-symbols-outlined text-title-lg" aria-hidden="true">{showPassword ? "visibility_off" : "visibility"}</span>
                      </button>
                    </div>
                  </label>

                  {/* Primary CTA */}
                  <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" disabled={busy} className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change disabled:opacity-60">
                    <span>Login</span>
                  </button>
                </form>

                {/* Links Row */}
                <footer className="flex items-center justify-between gap-4 pt-2 border-t border-dark-outline-variant">
                  <Link href="/forgot-password" className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change">
                    <span>Forgot password?</span>
                  </Link>
                  <Link href="/sign-up" className="font-label text-label-md text-dark-primary hover:opacity-80 transition-opacity duration-state-change">
                    <span>Create account</span>
                  </Link>
                </footer>
              </div>

              {/* Step 2: Dynamic Email or Phone Verification */}
              <div id="login-verify-step" className={`${step === "otp" ? "flex" : "hidden"} flex-col gap-6`}>
                <header className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span id="verify-icon" className="material-symbols-outlined text-dark-primary text-title-lg" aria-hidden="true">mail</span>
                    <h2 id="verify-heading" className="font-headline text-headline-md text-dark-on-surface">Email verification</h2>
                  </div>
                  <p id="verify-subtext" className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    Enter the 6-digit verification code sent to <span id="verify-target" className="font-mono text-dark-on-surface">{email || "name@example.com"}</span>.
                  </p>
                </header>

                <form id="login-otp-form" className="flex flex-col gap-4" noValidate onSubmit={handleOtpSubmit}>
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-label text-label-md text-dark-on-surface">Verification code</span>
                    <input id="login-otp-input" type="text" inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="6-digit code" value={otp} onChange={handleOtpChange} className="w-full px-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-mono text-mono-lg tabular-nums tracking-widest text-center focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none" />
                  </label>

                  <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" disabled={busy} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change disabled:opacity-60">
                    <span>Verify &amp; Login</span>
                  </button>
                </form>

                <footer className="flex items-center justify-between gap-4 pt-2 border-t border-dark-outline-variant">
                  <button id="back-to-login-btn" type="button" onClick={handleBackToForm} className="inline-flex items-center gap-1 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button type="button" onClick={handleResendOtp} disabled={busy} className="font-label text-label-md text-dark-primary hover:opacity-80 transition-opacity duration-state-change disabled:opacity-60">
                    <span>Resend code</span>
                  </button>
                </footer>
              </div>
            </article>
          </div>

        </div>
      </main>
    </div>
  );
};

export default SignInPage;
