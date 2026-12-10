"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useCurrentUser } from "@/hooks/useNotifications";

export default function AdminNotificationsPage() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const admin = currentUser.data?.role === "admin";

  useEffect(() => {
    if (!currentUser.isPending && currentUser.data === null) {
      router.replace("/admin");
    }
  }, [currentUser.data, currentUser.isPending, router]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-outline-variant/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Tendaku BWI Admin</p>
            <h1 className="mt-1 text-xl font-bold">Notifikasi</h1>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell enabled={admin} />
            <Link href="/admin" className="rounded-full px-4 py-2 text-sm font-semibold text-secondary hover:bg-surface-low">
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-8 lg:px-12">
        {currentUser.isError ? (
          <p role="alert" className="rounded-2xl bg-error/5 p-6 text-sm text-error">
            {currentUser.error.message}
          </p>
        ) : currentUser.isPending ? (
          <div className="h-24 animate-pulse rounded-2xl bg-surface-container" />
        ) : admin ? (
          <NotificationList enabled />
        ) : (
          <p role="alert" className="rounded-2xl bg-error/5 p-6 text-sm text-error">
            Akun ini tidak memiliki akses admin.
          </p>
        )}
      </section>
    </main>
  );
}
