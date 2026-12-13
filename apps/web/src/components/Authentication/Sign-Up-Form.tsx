"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/utils/toast";

// হিন্ট (কী): Figma `sign_up_world_railway/code.html` er body markup verbatim port + inline script React-e reimplement.
// হিন্ট (কেন): Design 1:1 thakte hobe — class/text/structure kono redesign nai.
// হিন্ট (কীভাবে): DOM-reading script er bodole input ref + toast state, auth call `authClient` diye.
export function SignUpForm() {
  const router = useRouter();

  // Field value — Figma script `getElementById(...).value` read kore, ekhane ref.
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Password show/hide — Figma `toggle-password-btn` er exact toggle.
  const [showPassword, setShowPassword] = useState(false);

  // Back button — Figma `onclick="window.history.back()"` same kaj.
  function handleBack(): void {
    window.history.back();
  }

  // Password eye toggle — showPassword flip; icon/aria state theke switch hoy.
  function handleTogglePassword(): void {
    setShowPassword((visible) => !visible);
  }

  // Form submit — Figma client validation + better-auth signUp call.
  // How: ref theke value niche regex check; fail e toast, success e /verify-email.
  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const name = (nameRef.current?.value ?? "").trim();
    const email = (emailRef.current?.value ?? "").trim();
    const phone = (phoneRef.current?.value ?? "").replace(/[\s-]/g, "");
    const password = passwordRef.current?.value ?? "";

    if (name.length < 3) {
      showToast.error("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast.error(
        "Please enter a valid email address (e.g. name@example.com).",
      );
      return;
    }

    // 11-digit BD mobile: 01[3-9] + 8 digit; repeated-digit & dummy number reject.
    if (
      !/^01[3-9]\d{8}$/.test(phone) ||
      /^01(\d)\1{8}$/.test(phone) ||
      phone === "01234567890"
    ) {
      showToast.error(
        "Enter a valid 11-digit Bangladesh number starting with 01 (e.g. 01712345678).",
      );
      return;
    }

    if (!password || password.length < 8) {
      showToast.error("Password must be at least 8 characters.");
      return;
    }

    try {
      // Payload object: phone + name/email/password. Server (config/auth.ts)
      // additionalFields-e phone ache → DB-te save hoy.
      const payload = { name, email, password, phone };
      const { error } = await authClient.signUp.email(payload);

      if (error) {
        // better-auth typing-e message `string | undefined` — strict TS-e fallback.
        showToast.error(error.message ?? "Could not create your account.");
        return;
      }

      // Success → verify-email page-e email nia jao. Shathe short-lived
      // credential store: verify-er POR direct auto-login (dashboard) jate
      // hoy — sessionStorage = tab bondho hole noiye jay, verify success-e
      // nijei remove hoy, fallback (creds na thakle) normal sign-in e jay.
      sessionStorage.setItem(
        "rw_signup_auth",
        JSON.stringify({ email, password }),
      );
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      // Network/fatal error-o same toast-e dekhabe.
      showToast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface font-body antialiased"
      data-stitch-vh="min-h-[1024px]===min-h-screen"
    >
      {/* Split-Screen Sign Up Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Left Showcase Panel (Desktop) */}
          <section aria-label="World Railway Benefits" className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low relative overflow-hidden">
            <img src="/Image/sign_up_visual_first_class_cabin/screen.jpeg" alt="World Railway first-class passenger cabin overlooking night city lights" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-background/90 via-dark-background/35 to-dark-background/95 pointer-events-none" aria-hidden="true"></div>

            <div className="relative z-10 flex flex-col gap-6">
              <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full border border-dark-primary/40 bg-dark-primary-container/60 text-dark-on-primary-container font-label text-label-md">
                <span className="material-symbols-outlined text-dark-primary text-title-md" aria-hidden="true">confirmation_number</span>
                <span>Digital Boarding Pass</span>
              </span>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                  Your digital pass for every journey
                </h2>
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                  Create your World Railway account in seconds. Pick your exact coach seat and receive verified QR tickets instantly.
                </p>
              </div>
            </div>

            {/* E-Ticket Preview Card */}
            <div className="relative z-10 flex flex-col gap-6">
              <div className="rounded-lg border border-dark-outline-variant bg-dark-surface/85 backdrop-blur-md p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-mono-sm text-dark-primary tabular-nums">E-TICKET · WR-849201</p>
                    <p className="font-title text-title-md text-dark-on-surface">Sonar Bangla Express</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-container text-on-emerald-container font-label text-label-md">
                    <span>Confirmed</span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-dark-outline-variant">
                  <div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">Coach</p>
                    <p className="font-mono text-mono-md text-dark-on-surface tabular-nums">KA-04</p>
                  </div>
                  <div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">Seat</p>
                    <p className="font-mono text-mono-md text-dark-primary tabular-nums">A1, A2</p>
                  </div>
                  <div className="text-right">
                    <p className="font-body text-body-sm text-dark-on-surface-variant">Fare</p>
                    <p className="font-mono text-mono-md text-dark-on-surface tabular-nums">৳ 1,710</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-dark-outline-variant">
                <div>
                  <p className="font-mono text-mono-lg text-dark-primary tabular-nums">1-Step</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Email Verify</p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-emerald tabular-nums">BDT ৳</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Zero Hidden Fees</p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">24/7</p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">Instant Booking</p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Form Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="w-full max-w-md bg-dark-surface/85 backdrop-blur-md border border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-6">
              {/* Top Back Button */}
              <div className="flex items-center justify-between">
                <button type="button" onClick={handleBack} className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded transition-colors duration-state-change">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  <span>Back</span>
                </button>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">AUTH · SIGN UP</span>
              </div>

              <header className="flex flex-col gap-1.5">
                <h1 className="font-headline text-headline-md text-dark-on-surface">Create your account</h1>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Sign up with your name, email, and phone to book tickets
                </p>
              </header>

              <form id="signup-form" className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
                {/* Full Name */}
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md text-dark-on-surface">Full name</span>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">person</span>
                    <input id="signup-name" ref={nameRef} type="text" autoComplete="name" placeholder="Tanvir Ahmed" required className="w-full pl-10 pr-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none" />
                  </div>
                </label>

                {/* Email */}
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md text-dark-on-surface">Email</span>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">mail</span>
                    <input id="signup-email" ref={emailRef} type="email" inputMode="email" autoComplete="email" placeholder="tanvir.ahmed@example.com" required className="w-full pl-10 pr-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none" />
                  </div>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    A verification code will be sent to this email
                  </span>
                </label>

                {/* Phone Number */}
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md text-dark-on-surface">Phone number</span>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">smartphone</span>
                    <input id="signup-phone" ref={phoneRef} type="tel" inputMode="numeric" autoComplete="tel" maxLength={11} placeholder="01712345678" required className="w-full pl-10 pr-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-mono text-body-md tabular-nums focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none" />
                  </div>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    11-digit Bangladesh mobile number (e.g. 01712345678)
                  </span>
                </label>

                {/* Password with show/hide toggle */}
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md text-dark-on-surface">Password</span>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none" aria-hidden="true">lock</span>
                    <input id="signup-password" ref={passwordRef} type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} placeholder="Create a password" aria-describedby="signup-password-hint" required className="w-full pl-10 pr-11 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none" />
                    <button id="toggle-password-btn" type="button" onClick={handleTogglePassword} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword ? "true" : "false"} className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary transition-colors duration-state-change">
                      <span id="toggle-password-icon" className="material-symbols-outlined text-title-lg" aria-hidden="true">{showPassword ? "visibility_off" : "visibility"}</span>
                    </button>
                  </div>
                  <span id="signup-password-hint" className="font-body text-body-sm text-dark-on-surface-variant">Minimum 8 characters</span>
                </label>

                {/* Primary CTA */}
                <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change">
                  <span>Create account</span>
                </button>
              </form>

              {/* Login Link */}
              <footer className="flex items-center justify-center pt-2 border-t border-dark-outline-variant">
                <Link href="/sign-in" className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change">
                  <span>Already have an account? <span className="text-dark-primary">Login</span></span>
                </Link>
              </footer>
            </article>
          </div>

        </div>
      </main>

    </div>
  );
}
