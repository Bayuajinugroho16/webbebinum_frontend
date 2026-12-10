"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  relativeTime,
  useNotificationPage,
  useNotifications,
  type AppNotification,
} from "@/hooks/useNotifications";
import { notificationPath } from "./NotificationBell";

export function NotificationList({ enabled = true }: { enabled?: boolean }) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const result = useNotificationPage(page, enabled);
  const notifications = useNotifications(enabled);

  async function openNotification(item: AppNotification) {
    if (!item.read_at) {
      try {
        await notifications.markRead.mutateAsync(item.id);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Notifikasi gagal ditandai telah dibaca.");
      }
    }
    router.push(notificationPath(item.data.url));
  }

  if (result.isPending) {
    return (
      <div className="mt-7 space-y-3" aria-label="Memuat notifikasi">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-2xl border border-outline-variant/50 bg-surface p-5"
          >
            <div className="h-4 w-1/3 rounded bg-surface-container" />
            <div className="mt-3 h-3 w-4/5 rounded bg-surface-container" />
            <div className="mt-3 h-3 w-1/4 rounded bg-surface-container" />
          </div>
        ))}
      </div>
    );
  }

  if (result.isError) {
    return (
      <div role="alert" className="mt-7 rounded-2xl border border-error/20 bg-error/5 p-6 text-sm text-error">
        <p>{result.error.message}</p>
        <button
          type="button"
          onClick={() => void result.refetch()}
          className="mt-3 rounded-full border border-error/30 px-4 py-2 font-semibold"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const items = result.data.data;
  return (
    <>
      {items.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-outline-variant bg-surface p-10 text-center">
          <h2 className="font-bold">Belum ada notifikasi</h2>
          <p className="mt-2 text-sm text-muted">Notifikasi pesanan Anda akan muncul di sini.</p>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => void openNotification(item)}
              className={`w-full rounded-2xl border border-outline-variant/50 p-5 text-left shadow-[var(--shadow-soft)] transition-colors hover:bg-surface-low ${
                item.read_at ? "bg-surface" : "bg-blush"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {!item.read_at && (
                    <span aria-label="Belum dibaca" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                  )}
                  <div>
                    <h2 className="font-bold">{item.data.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-foreground-muted">{item.data.message}</p>
                    <p className="mt-2 text-xs text-muted">{item.data.booking_code}</p>
                  </div>
                </div>
                <time dateTime={item.created_at} className="shrink-0 text-xs text-muted">
                  {relativeTime(item.created_at)}
                </time>
              </div>
            </button>
          ))}
        </div>
      )}

      {result.data.last_page > 1 && (
        <nav aria-label="Paginasi notifikasi" className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-secondary disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <span className="text-sm text-muted">
            Halaman {result.data.current_page} dari {result.data.last_page}
          </span>
          <button
            type="button"
            disabled={page >= result.data.last_page}
            onClick={() => setPage((current) => Math.min(result.data.last_page, current + 1))}
            className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-secondary disabled:opacity-50"
          >
            Berikutnya
          </button>
        </nav>
      )}
    </>
  );
}
