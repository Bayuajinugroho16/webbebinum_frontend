"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { GoogleEmailVerificationForm } from "@/app/auth/google/verify/GoogleEmailVerificationForm";

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [fragmentChallenge, setFragmentChallenge] = useState<string | null | undefined>();
  const queryChallenge = searchParams.get("challenge")?.trim() ?? "";
  const hasError = searchParams.has("error");
  const error = searchParams.get("error");

  useEffect(() => {
    if (hasError || searchParams.has("challenge")) return;

    const timer = window.setTimeout(() => {
      const fragment = new URLSearchParams(window.location.hash.slice(1));
      const challenge = fragment.get("challenge");
      if (challenge) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
        setFragmentChallenge(challenge);
        return;
      }

      const token = fragment.get("token");
      if (token) {
        localStorage.setItem("tendabwi_token", token);
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
        router.replace("/catalog");
        return;
      }

      setFragmentChallenge(null);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hasError, router, searchParams]);

  if (hasError) {
    return (
      <CallbackMessage
        title="Login Google gagal"
        message={error || "Login Google gagal. Silakan coba lagi."}
        isError
      />
    );
  }

  if (queryChallenge) {
    return <GoogleEmailVerificationForm challenge={queryChallenge} redirectTo="/" />;
  }

  if (searchParams.has("challenge")) {
    return (
      <CallbackMessage
        title="Sesi verifikasi tidak valid"
        message="Sesi verifikasi tidak valid. Silakan mulai login Google lagi."
      />
    );
  }

  if (fragmentChallenge) {
    return <GoogleEmailVerificationForm challenge={fragmentChallenge} />;
  }

  if (fragmentChallenge === undefined) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
        <p className="text-sm text-foreground-muted">Memproses login Google...</p>
      </main>
    );
  }

  return (
    <CallbackMessage
      title="Sesi verifikasi tidak valid"
      message="Sesi verifikasi tidak valid. Silakan mulai login Google lagi."
    />
  );
}

function CallbackMessage({
  title,
  message,
  isError = false,
}: {
  title: string;
  message: string;
  isError?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center px-5 py-12 sm:py-16">
        <section className="mx-auto w-full max-w-md rounded-2xl border border-outline-variant/50 bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <h1 className="text-center text-2xl font-bold tracking-tight">{title}</h1>
          <p
            role={isError ? "alert" : undefined}
            className={`mt-3 text-center text-sm leading-6 ${
              isError ? "text-error" : "text-foreground-muted"
            }`}
          >
            {message}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-secondary"
          >
            Kembali ke halaman masuk
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function GoogleAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
          <p className="text-sm text-foreground-muted">Memproses login Google...</p>
        </main>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
