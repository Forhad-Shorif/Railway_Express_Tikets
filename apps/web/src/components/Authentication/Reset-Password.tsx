"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/utils/toast";

// হিন্ট (কী): OTP + নতুন password একসাথে নেওয়ার final recovery step।
// হিন্ট (কেন): Figma reset-password screen-এ code input, new password ও
//                confirm password একই card-এ আছে, sathe expired/success state-o.
// হিন্ট (কীভাবে): `emailOtp.resetPassword` call করে password বদলানো হয়,
//                সফল হলে sign-in page-এ redirect, ব্যর্থ হলে Figma toast.
const ResetPassword = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  // Figma-er tin-ti view: default form, success, expired/invalid link.
  const [view, setView] = useState<"form" | "success">("form");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [matchError, setMatchError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  // Figma script: ?state=expired OR email missing → banner, form hidden.
  const expiredParam = searchParams.get("state") === "expired";
  const isExpired = expiredParam || !email;
  const showForm = !isExpired && view === "form";
  const showSuccess = view === "success";

  // What: OTP field-er value nay + purano error melay. Why: controlled input.
  // How: raw value rakha hoise (Figma er /^\d{6}$/ validation onujayi).
  function handleOtpChange(e: React.ChangeEvent<HTMLInputElement>) {
    setOtp(e.target.value);
    if (otpError) setOtpError(false);
  }

  // What: notun password-er value nay + match error melay. Why: controlled input.
  function handlePasswordChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPassword(e.target.value);
    if (matchError) setMatchError("");
  }

  // What: confirm password-er value nay + match error melay. Why: controlled input.
  function handleConfirmChange(e: React.ChangeEvent<HTMLInputElement>) {
    setConfirmPassword(e.target.value);
    if (matchError) setMatchError("");
  }

  // What: notun password field show/hide. Why: Figma toggle-pw-btn.
  // How: type toggle + icon ligature (visibility/visibility_off) + aria.
  function toggleShowPassword() {
    setShowPassword((visible) => !visible);
  }

  // What: confirm password field show/hide. Why: Figma toggle-pw-btn (2nd one).
  function toggleShowConfirmPassword() {
    setShowConfirmPassword((visible) => !visible);
  }

  // What: notun verification code pathano. Why: "Resend code" button.
  // How: email thakle OTP API call; hole Figma toast, message server er.
  async function handleResend() {
    if (resending) return;

    if (!email) {
      showToast.error("This link is invalid or has expired.");
      return;
    }

    setResending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "forget-password",
      });

      if (error) {
        showToast.error(
          error.message || "Something went wrong. Please try again.",
        );
        return;
      }

      setOtp("");
      setOtpError(false);
      showToast.success("A new verification code is on its way.");
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setResending(false);
    }
  }

  // What: OTP + password validate kore reset API call.
  // Why: form submit (Figma er inline error + dynamic match message same).
  // How: client validation fail → inline error, success → success state +
  //      sign-in redirect, error → Figma toast.
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isExpired || submitting) return;

    // OTP: exactly 6 digit — Figma script-er regex same.
    if (!/^\d{6}$/.test(otp.trim())) {
      setOtpError(true);
      return;
    }
    setOtpError(false);

    // Password: min 8 + confirm match — Figma dynamic message same.
    if (password.length < 8 || password !== confirmPassword) {
      setMatchError(
        password.length < 8
          ? "Password must be at least 8 characters"
          : "Passwords do not match",
      );
      return;
    }
    setMatchError("");

    setSubmitting(true);
    try {
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp: otp.trim(),
        password,
      });

      if (error) {
        showToast.error(error.message || "Invalid or expired code.");
        return;
      }

      // Success state dekhate ektu thamie sign-in e jawa (spec + Figma duitai).
      setView("success");
      setTimeout(() => router.push("/sign-in"), 1500);
    } catch {
      showToast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface font-body antialiased"
      data-stitch-vh="min-h-[1024px]===min-h-screen"
    >
      {/* Split-Screen Reset Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Showcase Panel (Desktop) */}
          <section
            aria-label="Password Security"
            className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low relative overflow-hidden"
          >
            <img
              src="/Image/reset_password_visual_high_speed_tunnel/screen.jpeg"
              alt="World Railway high-speed tunnel portal with cyan architectural guide lights"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-dark-background/90 via-dark-background/35 to-dark-background/95 pointer-events-none"
              aria-hidden="true"
            ></div>

            <div className="relative z-10 flex flex-col gap-6">
              <span className="self-start inline-flex items-center gap-2 px-3 py-1 rounded-full border border-dark-primary/40 bg-dark-primary-container/60 text-dark-on-primary-container font-label text-label-md">
                <span
                  className="material-symbols-outlined text-dark-primary text-title-md"
                  aria-hidden="true"
                >
                  key
                </span>
                <span>Password Update</span>
              </span>

              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-lg text-dark-on-surface text-balance">
                  Set a strong new password
                </h2>
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                  Enter the 6-digit code sent to your email, then choose a new
                  password with at least 8 characters.
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-lg border border-dark-outline-variant bg-dark-surface/85 backdrop-blur-md p-5 flex items-center gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-emerald-container text-emerald shrink-0">
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  lock_reset
                </span>
              </span>
              <div>
                <p className="font-title text-title-md text-dark-on-surface">
                  Encrypted Credentials
                </p>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Your new password takes effect immediately across web and
                  mobile.
                </p>
              </div>
            </div>
          </section>

          {/* Right Form Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <article
              data-component-id="card-elevated"
              data-component-type="card"
              data-component-variant="elevated"
              className="w-full max-w-md bg-dark-surface/85 backdrop-blur-md border border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-6"
            >
              {/* Top Back Button */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    arrow_back
                  </span>
                  <span>Back</span>
                </button>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  RESET PASSWORD
                </span>
              </div>

              {/* Invalid / Expired Token Banner (state=expired OR email missing) */}
              <div
                id="expired-state"
                className={
                  isExpired
                    ? "flex flex-col gap-5"
                    : "hidden flex flex-col gap-5"
                }
              >
                <div
                  role="alert"
                  className="rounded border border-dark-error/60 bg-dark-error-container/60 px-4 py-3.5 flex items-start gap-3"
                >
                  <span
                    className="material-symbols-outlined text-dark-error text-title-lg shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    error_outline
                  </span>
                  <p className="font-body text-body-md text-dark-on-error-container text-pretty">
                    This reset link is invalid or has expired.
                  </p>
                </div>
                <Link
                  href="/forgot-password"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="w-full inline-flex items-center justify-center px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 transition-opacity duration-state-change"
                >
                  <span>Request a new link</span>
                </Link>
              </div>

              {/* Success State (shown after password reset) */}
              <div
                id="success-state"
                className={
                  showSuccess
                    ? "flex flex-col items-center text-center gap-5 py-2"
                    : "hidden flex flex-col items-center text-center gap-5 py-2"
                }
              >
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-container text-emerald border border-emerald/40">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                </span>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-headline text-headline-md text-dark-on-surface">
                    Password updated
                  </h2>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    You can now log in with your new password.
                  </p>
                </div>
                <Link
                  href="/sign-in"
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  className="w-full inline-flex items-center justify-center px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 transition-opacity duration-state-change"
                >
                  <span>Login</span>
                </Link>
              </div>

              {/* Default Form State */}
              <div
                id="form-state"
                className={
                  showForm ? "flex flex-col gap-6" : "hidden flex flex-col gap-6"
                }
              >
                <header className="flex flex-col gap-1.5">
                  <h1 className="font-headline text-headline-md text-dark-on-surface">
                    Choose a new password
                  </h1>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    Enter the 6-digit code sent to your email, then set a new
                    password.
                  </p>
                </header>

                <form
                  id="reset-form"
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-4"
                  noValidate
                >
                  {/* 6-digit Email Verification Code */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-dark-on-surface">
                        Verification code
                      </span>
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending}
                        className="font-label text-label-md text-dark-primary hover:opacity-80 transition-opacity duration-state-change"
                      >
                        <span>Resend code</span>
                      </button>
                    </div>
                    <input
                      id="reset-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit code"
                      required
                      value={otp}
                      onChange={handleOtpChange}
                      aria-invalid={otpError || undefined}
                      className="w-full px-3.5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-mono text-mono-lg tabular-nums tracking-widest text-center focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                    />
                    <span
                      id="otp-error"
                      role="alert"
                      className={
                        otpError
                          ? "font-body text-body-sm text-dark-error"
                          : "hidden font-body text-body-sm text-dark-error"
                      }
                    >
                      Enter a valid 6-digit verification code
                    </span>
                  </label>

                  {/* New password */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-label text-label-md text-dark-on-surface">
                      New password
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        minLength={8}
                        placeholder="Minimum 8 characters"
                        required
                        value={password}
                        onChange={handlePasswordChange}
                        className="w-full pl-10 pr-11 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={toggleShowPassword}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                        className="toggle-pw-btn absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary transition-colors duration-state-change"
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </label>

                  {/* Confirm new password */}
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="font-label text-label-md text-dark-on-surface">
                      Confirm new password
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-dark-on-surface-variant text-title-md absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                      <input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        minLength={8}
                        placeholder="Re-enter new password"
                        required
                        value={confirmPassword}
                        onChange={handleConfirmChange}
                        aria-invalid={matchError ? true : undefined}
                        className="w-full pl-10 pr-11 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant font-body text-body-md focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={toggleShowConfirmPassword}
                        aria-label={
                          showConfirmPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showConfirmPassword}
                        className="toggle-pw-btn absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary transition-colors duration-state-change"
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          aria-hidden="true"
                        >
                          {showConfirmPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                    <span
                      id="match-error"
                      role="alert"
                      className={
                        matchError
                          ? "font-body text-body-sm text-dark-error"
                          : "hidden font-body text-body-sm text-dark-error"
                      }
                    >
                      {matchError}
                    </span>
                  </label>

                  {/* Primary CTA */}
                  <button
                    data-component-id="button-primary"
                    data-component-type="button"
                    data-component-variant="primary"
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary transition-opacity duration-state-change"
                  >
                    <span>Reset password</span>
                  </button>
                </form>
              </div>
            </article>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResetPassword;
