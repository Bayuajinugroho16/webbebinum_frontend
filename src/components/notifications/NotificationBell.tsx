"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  relativeTime,
  useCurrentUser,
  useNotifications,
  type AppNotification,
} from "@/hooks/useNotifications";

export function notificationPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/orders";
  }
  return value;
}

export function NotificationBell({ enabled }: { enabled?: boolean } = {}) {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const active = enabled ?? currentUser.data?.role === "customer";
  const notifications = useNotifications(active);
  const [open, setOpen] = useState(false);

  if (!active) return null;

  async function openNotification(item: AppNotification) {
    if (!item.read_at) {
      try {
        await notifications.markRead.mutateAsync(item.id);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Notifikasi gagal ditandai telah dibaca.");
      }
    }

    setOpen(false);
    router.push(notificationPath(item.data.url));
  }

  async function markAllRead() {
    try {
      await notifications.markAllRead.mutateAsync();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Semua notifikasi gagal ditandai telah dibaca.");
    }
  }

  const items = notifications.recentQuery.data?.data.slice(0, 5) ?? [];

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifikasi, ${notifications.unreadCount} belum dibaca`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative grid h-10 w-10 place-items-center rounded-full text-foreground-muted transition-colors hover:bg-surface-container"
      >
        <Bell aria-hidden="true" className="h-5 w-5" />
        {notifications.unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
            {notifications.unreadCount > 99 ? "99+" : notifications.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifikasi terbaru"
          className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface shadow-[var(--shadow-soft)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-outline-variant/50 px-4 py-3">
            <div>
              <h2 className="font-bold">Notifikasi</h2>
              <p className="text-xs text-muted">{notifications.unreadCount} belum dibaca</p>
            </div>
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={notifications.unreadCount === 0 || notifications.markAllRead.isPending}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-secondary hover:bg-surface-low disabled:opacity-50"
            >
              {notifications.markAllRead.isPending
                ? <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                : <CheckCheck aria-hidden="true" className="h-3.5 w-3.5" />}
              Tandai semua dibaca
            </button>
          </header>

          {notifications.unreadError instanceof Error && (
            <p role="alert" className="px-4 pt-3 text-xs text-error">
              {notifications.unreadError.message}
            </p>
          )}

          {notifications.recentQuery.isPending ? (
            <div className="space-y-3 p-4" aria-label="Memuat notifikasi">
              {[0, 1, 2].map((item) => (
                <div key={item} className="animate-pulse space-y-2">
                  <div className="h-3 w-2/3 rounded bg-surface-container" />
                  <div className="h-3 w-full rounded bg-surface-container" />
                </div>
              ))}
            </div>
          ) : notifications.recentQuery.isError ? (
            <p role="alert" className="p-5 text-sm text-error">
              {notifications.recentQuery.error.message}
            </p>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">Belum ada notifikasi</p>
          ) : (
            <ul className="max-h-96 divide-y divide-outline-variant/40 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void openNotification(item)}
                    className={`w-full px-4 py-3 text-left transition-colors hover:bg-surface-low ${
                      item.read_at ? "" : "bg-blush/70"
                    }`}
                  >
                    <span className="flex items-start gap-2">
                      {!item.read_at && (
                        <span aria-label="Belum dibaca" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold">{item.data.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-foreground-muted">
                          {item.data.message}
                        </span>
                        <span className="mt-1 block text-[11px] text-muted">
                          {relativeTime(item.created_at)}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <Link
            href={currentUser.data?.role === "admin" ? "/admin/notifikasi" : "/notifikasi"}
            onClick={() => setOpen(false)}
            className="block border-t border-outline-variant/50 px-4 py-3 text-center text-sm font-semibold text-secondary hover:bg-surface-low"
          >
            Lihat semua notifikasi
          </Link>
        </section>
      )}
    </div>
  );
}
