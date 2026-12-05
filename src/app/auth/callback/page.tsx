"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function GoogleAuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error) {
      router.replace(`/login?google=${encodeURIComponent(error)}`);
      return;
    }

    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const challenge = fragment.get("challenge");
    if (challenge) {
      sessionStorage.setItem("tendabwi_google_challenge", challenge);
      window.history.replaceState(null, "", window.location.pathname);
      router.replace("/auth/google/verify");
      return;
    }

    const token = fragment.get("token");
    if (!token) {
      router.replace("/login?google=google_failed");
      return;
    }

    localStorage.setItem("tendabwi_token", token);
    window.history.replaceState(null, "", window.location.pathname);
    router.replace("/catalog");
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 text-foreground">
      <p className="text-sm text-foreground-muted">Memproses login Google...</p>
    </main>
  );
}
