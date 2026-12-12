"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";
import { apiFetch, API_ORIGIN } from "@/lib/api";

type AuthResponse = {
  message?: unknown;
  email?: unknown;
  user?: unknown;
  errors?: Record<string, string[]>;
};

const googleErrorMessages: Record<string, string> = {
  google_unconfigured: "Login Google belum dikonfigurasi oleh admin.",
  google_cancelled: "Login Google dibatalkan.",
  google_challenge_expired: "Sesi verifikasi berakhir. Silakan mulai login Google lagi.",
  google_email_unverified: "Akun Google harus memiliki email terverifikasi.",
  google_failed: "Login Google gagal. Silakan coba lagi.",
};

export function LoginForm({
  googleError,
  emailVerified = false,
  verificationError,
}: {
  googleError?: string;
  emailVerified?: boolean;
  verificationError?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    googleError
      ? googleErrorMessages[googleError] ?? "Login Google gagal. Silakan coba lagi."
      : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [verificationComplete, setVerificationComplete] = useState(false);
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const registering = mode === "register";

    try {
      const response = await apiFetch(registering ? "register" : "login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          registering
            ? { name, email, password, password_confirmation: password }
            : { email, password },
        ),
      });
      const result: AuthResponse = await response.json();

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat()[0]
          : undefined;
        throw new Error(
          validationMessage ??
            (typeof result.message === "string" ? result.message : "Masuk gagal. Silakan coba lagi."),
        );
      }

      if (registering) {
        setVerificationSent(true);
        setVerificationRequired(true);
        setVerificationComplete(false);
        setOtp("");
        setResendMessage("");
        return;
      }

      if (!result.user || typeof result.user !== "object") {
        throw new Error("Respons autentikasi tidak valid. Silakan coba lagi.");
      }

      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      router.push("/catalog");
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Tidak dapat terhubung ke layanan masuk.";
      setError(message);
      if (!registering && message.toLowerCase().includes("verifikasi")) {
        setVerificationRequired(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyEmail() {
    setError("");
    setSubmitting(true);

    try {
      const response = await apiFetch("verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const result: AuthResponse = await response.json();

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat()[0]
          : undefined;
        throw new Error(
          validationMessage ??
            (typeof result.message === "string" ? result.message : "Verifikasi email gagal."),
        );
      }

      setVerificationRequired(false);
      setVerificationComplete(true);
      setVerificationSent(false);
      setOtp("");
      setResendMessage("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tidak dapat memverifikasi email.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendVerification() {
    setError("");
    setResendMessage("");
    setResending(true);

    try {
      const response = await apiFetch("email/verification-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result: AuthResponse = await response.json();

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat()[0]
          : undefined;
        throw new Error(
          validationMessage ??
            (typeof result.message === "string" ? result.message : "Email verifikasi gagal dikirim."),
        );
      }

      setVerificationRequired(true);
      setVerificationComplete(false);
      setOtp("");
      setResendMessage(
        typeof result.message === "string"
          ? result.message
          : "Jika email terdaftar dan belum diverifikasi, kode OTP akan dikirim.",
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tidak dapat mengirim email verifikasi.");
    } finally {
      setResending(false);
    }
  }

  const registering = mode === "register";
  const canResendVerification =
    !registering && error.toLowerCase().includes("verifikasi") && email.includes("@");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center px-5 py-12 sm:py-16">
        <section className="mx-auto w-full max-w-md rounded-2xl border border-outline-variant/50 bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-surface-low text-secondary">
            <MaterialIcon name="person" className="text-2xl" />
          </div>
          <p className="font-display mt-5 text-center text-xs font-bold uppercase tracking-[.13em] text-secondary">
            Tendaku BWI
          </p>
          <h1 className="mt-2 text-center text-3xl font-bold tracking-tight">
            {registering ? "Buat akun pelanggan" : "Selamat datang kembali"}
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-foreground-muted">
            {registering
              ? "Gunakan email aktif. Akun dapat digunakan setelah email berhasil diverifikasi."
              : "Masuk hanya dengan akun yang sudah terdaftar dan email terverifikasi."}
          </p>

          {emailVerified && (
            <p role="status" className="mt-5 rounded-xl bg-surface-low px-4 py-3 text-sm leading-5 text-foreground">
              Email berhasil diverifikasi. Silakan masuk.
            </p>
          )}
          {verificationComplete && (
            <p role="status" className="mt-5 rounded-xl bg-surface-low px-4 py-3 text-sm leading-5 text-foreground">
              Email berhasil diverifikasi. Silakan masuk.
            </p>
          )}
          {verificationError === "invalid" && (
            <p role="alert" className="mt-5 rounded-xl bg-error/5 px-4 py-3 text-sm leading-5 text-error">
              Tautan verifikasi tidak valid atau sudah kedaluwarsa. Minta tautan baru.
            </p>
          )}
          {verificationSent && (
            <p role="status" className="mt-5 rounded-xl bg-surface-low px-4 py-3 text-sm leading-5 text-foreground">
              Kode OTP telah dikirim ke {email}. Verifikasi email sebelum masuk.
            </p>
          )}

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-surface-low p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setVerificationSent(false);
                setVerificationRequired(false);
                setVerificationComplete(false);
                setOtp("");
              }}
              aria-pressed={!registering}
              className={`min-h-10 rounded-full px-3 text-sm font-semibold transition-colors ${
                !registering ? "bg-surface text-primary shadow-sm" : "text-foreground-muted"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setVerificationSent(false);
                setVerificationRequired(false);
                setVerificationComplete(false);
                setOtp("");
              }}
              aria-pressed={registering}
              className={`min-h-10 rounded-full px-3 text-sm font-semibold transition-colors ${
                registering ? "bg-surface text-primary shadow-sm" : "text-foreground-muted"
              }`}
            >
              Daftar
            </button>
          </div>

          <form onSubmit={authenticate} className="mt-6">
            {registering && (
              <label className="block text-sm font-semibold">
                Nama lengkap
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none transition-shadow focus:ring-2 focus:ring-primary-container"
                />
              </label>
            )}
            <label className={`${registering ? "mt-4" : ""} block text-sm font-semibold`}>
              Email
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none transition-shadow focus:ring-2 focus:ring-primary-container"
              />
            </label>
            <label className="mt-4 block text-sm font-semibold">
              Kata sandi
              <input
                required
                type="password"
                minLength={registering ? 8 : undefined}
                autoComplete={registering ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none transition-shadow focus:ring-2 focus:ring-primary-container"
              />
            </label>

            {verificationRequired && (
              <div className="mt-4">
                <label className="block text-sm font-semibold" htmlFor="email-otp">
                  Kode OTP email
                  <input
                    id="email-otp"
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal tracking-[.3em] outline-none transition-shadow focus:ring-2 focus:ring-primary-container"
                  />
                </label>
                <button
                  type="button"
                  onClick={verifyEmail}
                  disabled={submitting || otp.length !== 6}
                  className="mt-3 min-h-11 w-full rounded-full border border-outline-variant/70 px-4 text-sm font-semibold text-secondary disabled:cursor-wait disabled:opacity-70"
                >
                  {submitting ? "Memverifikasi..." : "Verifikasi email"}
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-error/5 px-4 py-3 text-sm leading-5 text-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? "Memproses..." : registering ? "Buat akun" : "Masuk"}
              {!submitting && <MaterialIcon name="arrow_forward" className="text-[18px]" />}
            </button>
            {(canResendVerification || verificationSent || verificationRequired) && (
              <button
                type="button"
                onClick={resendVerification}
                disabled={resending}
                className="mt-3 min-h-10 w-full rounded-full px-4 text-sm font-semibold text-secondary underline underline-offset-2 disabled:cursor-wait disabled:opacity-70"
              >
                {resending ? "Mengirim..." : "Kirim ulang kode OTP"}
              </button>
            )}
            {resendMessage && (
              <p role="status" className="mt-3 text-center text-xs leading-5 text-foreground-muted">
                {resendMessage}
              </p>
            )}
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-outline-variant/60" />
            <span>atau lanjutkan dengan</span>
            <span className="h-px flex-1 bg-outline-variant/60" />
          </div>
          <a
            href={`${API_ORIGIN}/auth/google/redirect`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-outline-variant/70 bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface-low"
          >
            <span aria-hidden="true" className="font-display text-lg font-bold text-secondary">G</span>
            Daftar / masuk dengan Google
          </a>

          <p className="mt-5 text-center text-xs leading-5 text-muted">
            Untuk mengelola inventaris dan pesanan, gunakan{" "}
            <Link href="/admin" className="font-semibold text-secondary underline underline-offset-2">
              halaman admin
            </Link>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
