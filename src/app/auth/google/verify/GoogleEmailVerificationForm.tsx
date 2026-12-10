"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";
import { apiFetch } from "@/lib/api";

type VerificationResponse = {
  message?: unknown;
  user?: unknown;
  errors?: Record<string, string[]>;
};

function responseMessage(result: VerificationResponse, fallback: string): string {
  const validationMessage = result.errors
    ? Object.values(result.errors).flat()[0]
    : undefined;

  return validationMessage
    ?? (typeof result.message === "string" ? result.message : fallback);
}

export function GoogleEmailVerificationForm({
  challenge: callbackChallenge,
  redirectTo = "/catalog",
}: {
  challenge?: string;
  redirectTo?: string;
} = {}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [challenge, setChallenge] = useState(callbackChallenge ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (callbackChallenge) {
      sessionStorage.setItem("tendabwi_google_challenge", callbackChallenge);
      return;
    }

    const timer = window.setTimeout(() => {
      const storedChallenge = sessionStorage.getItem("tendabwi_google_challenge");
      if (!storedChallenge) {
        router.replace("/login?google=google_challenge_expired");
        return;
      }
      setChallenge(storedChallenge);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [callbackChallenge, router]);

  const ready = Boolean(challenge);

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const response = await apiFetch("google/verification/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challenge, code }),
      });
      const result: VerificationResponse = await response.json();

      if (!response.ok) {
        throw new Error(responseMessage(result, "Kode verifikasi gagal."));
      }

      if (!result.user || typeof result.user !== "object") {
        throw new Error("Respons verifikasi tidak valid. Silakan coba lagi.");
      }

      sessionStorage.removeItem("tendabwi_google_challenge");
      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      router.replace(redirectTo);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tidak dapat memverifikasi kode.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendCode() {
    setError("");
    setNotice("");
    setResending(true);

    try {
      const response = await apiFetch("google/verification/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challenge }),
      });
      const result: VerificationResponse = await response.json();

      if (!response.ok) {
        throw new Error(responseMessage(result, "Kode baru gagal dikirim."));
      }

      setCode("");
      setNotice(
        typeof result.message === "string"
          ? result.message
          : "Kode baru telah dikirim ke email Google Anda.",
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tidak dapat mengirim kode baru.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center px-5 py-12 sm:py-16">
        <section className="mx-auto w-full max-w-md rounded-2xl border border-outline-variant/50 bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-surface-low text-secondary">
            <MaterialIcon name="mail" className="text-2xl" />
          </div>
          <p className="font-display mt-5 text-center text-xs font-bold uppercase tracking-[.13em] text-secondary">
            Tendaku BWI
          </p>
          <h1 className="mt-2 text-center text-3xl font-bold tracking-tight">
            Verifikasi login Google
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-foreground-muted">
            {ready
              ? "Masukkan kode 6 digit yang kami kirim ke email Google Anda."
              : "Menyiapkan verifikasi..."}
          </p>

          <form onSubmit={verifyCode} className="mt-6">
            <label className="block text-sm font-semibold">
              Kode verifikasi
              <input
                required
                autoComplete="one-time-code"
                autoFocus
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                disabled={!ready || submitting}
                className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-center text-lg font-semibold tracking-[.35em] outline-none transition-shadow focus:ring-2 focus:ring-primary-container disabled:opacity-70"
              />
            </label>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-error/5 px-4 py-3 text-sm leading-5 text-error">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="mt-4 rounded-xl bg-surface-low px-4 py-3 text-sm leading-5 text-foreground-muted">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={!ready || submitting || code.length !== 6}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? "Memverifikasi..." : "Verifikasi dan masuk"}
              {!submitting && <MaterialIcon name="arrow_forward" className="text-[18px]" />}
            </button>
          </form>

          <button
            type="button"
            onClick={resendCode}
            disabled={!ready || resending}
            className="mt-3 min-h-10 w-full rounded-full px-4 text-sm font-semibold text-secondary underline underline-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {resending ? "Mengirim..." : "Kirim ulang kode"}
          </button>

          <p className="mt-3 text-center text-xs leading-5 text-muted">
            Kode berlaku 10 menit. Maksimal 5 kali percobaan.
          </p>
          <Link
            href="/login"
            onClick={() => sessionStorage.removeItem("tendabwi_google_challenge")}
            className="mt-5 block text-center text-xs font-semibold text-secondary underline underline-offset-2"
          >
            Kembali ke halaman masuk
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
