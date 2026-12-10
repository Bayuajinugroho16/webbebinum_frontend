"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useCurrentUser } from "@/hooks/useNotifications";

export default function NotificationsPage() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const customer = currentUser.data?.role === "customer";

  useEffect(() => {
    if (!currentUser.isPending && currentUser.data === null) {
      router.replace("/login");
    }
  }, [currentUser.data, currentUser.isPending, router]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-10 lg:px-12">
        <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Akun pelanggan</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Notifikasi</h1>
            <p className="mt-2 text-sm text-foreground-muted">Pembaruan dan pengingat pesanan Anda.</p>
          </div>
          <Link href="/orders" className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-secondary">
            Pesanan saya
          </Link>
        </div>
        {currentUser.isError ? (
          <p role="alert" className="mt-7 rounded-2xl bg-error/5 p-6 text-sm text-error">
            {currentUser.error.message}
          </p>
        ) : currentUser.isPending ? (
          <div className="mt-7 h-24 animate-pulse rounded-2xl bg-surface-container" />
        ) : currentUser.data?.role === "admin" ? (
          <p className="mt-7 rounded-2xl bg-surface p-6 text-sm text-foreground-muted">
            Halaman ini khusus pelanggan.{" "}
            <Link href="/admin/notifikasi" className="font-semibold text-secondary">Buka notifikasi admin</Link>.
          </p>
        ) : (
          <NotificationList enabled={customer} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
