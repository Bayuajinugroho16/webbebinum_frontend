"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

const toastedNotificationIds = new Set<string>();

export type AppUser = {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
};

export type AppNotification = {
  id: string;
  type: string;
  data: {
    title: string;
    message: string;
    booking_id: number;
    booking_code: string;
    url: string;
  };
  read_at: string | null;
  created_at: string;
};

export type NotificationPage = {
  data: AppNotification[];
  current_page: number;
  last_page: number;
  total: number;
};

async function fetchNotifications(page = 1): Promise<NotificationPage> {
  const response = await apiFetch(`notifications?page=${page}`, {}, true);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message ?? "Notifikasi tidak dapat dimuat.");
  }
  return data;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<AppUser | null> => {
      const response = await apiFetch("user");
      if (response.status === 401) return null;
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Sesi pengguna tidak dapat diperiksa.");
      }
      return data;
    },
    retry: false,
    staleTime: 30_000,
  });
}

export function useNotifications(enabled: boolean) {
  const queryClient = useQueryClient();
  const lastCount = useRef<number | null>(null);
  const lastPollAt = useRef(0);
  const pendingSince = useRef<number | null>(null);
  const seenIds = useRef(new Set<string>());
  const initializedRecent = useRef(false);

  const unreadQuery = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const response = await apiFetch("notifications/unread-count", {}, true);
      const data: { count?: unknown; message?: string } = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Jumlah notifikasi belum dibaca gagal dimuat.");
      }
      if (typeof data.count !== "number") {
        throw new Error("Respons jumlah notifikasi tidak valid.");
      }
      return data.count;
    },
    enabled,
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
    retry: false,
  });

  const recentQuery = useQuery({
    queryKey: ["notifications", "latest"],
    queryFn: () => fetchNotifications(),
    enabled,
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (!enabled || unreadQuery.data === undefined) return;

    if (lastCount.current === null) {
      lastCount.current = unreadQuery.data;
      lastPollAt.current = Date.now();
      return;
    }

    if (unreadQuery.data > lastCount.current) {
      pendingSince.current = lastPollAt.current;
      void queryClient.invalidateQueries({ queryKey: ["notifications", "latest"] });
    }

    lastCount.current = unreadQuery.data;
    lastPollAt.current = Date.now();
  }, [enabled, queryClient, unreadQuery.data]);

  useEffect(() => {
    const items = recentQuery.data?.data;
    if (!enabled || !items) return;

    const firstFetch = !initializedRecent.current;
    const since = pendingSince.current;

    for (const item of items) {
      const createdAt = new Date(item.created_at).getTime();
      if (
        since !== null &&
        !seenIds.current.has(item.id) &&
        createdAt >= since &&
        !toastedNotificationIds.has(item.id)
      ) {
        toast(item.data.title, {
          description: item.data.message,
          id: item.id,
        });
        toastedNotificationIds.add(item.id);
      }
      seenIds.current.add(item.id);
    }

    if (firstFetch) initializedRecent.current = true;
    if (since !== null) pendingSince.current = null;
  }, [enabled, recentQuery.data]);

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiFetch(`notifications/${encodeURIComponent(id)}/read`, {
        method: "POST",
      }, true);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Notifikasi gagal ditandai telah dibaca.");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      const response = await apiFetch("notifications/read-all", { method: "POST" }, true);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Notifikasi gagal ditandai telah dibaca.");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return {
    unreadCount: unreadQuery.data ?? 0,
    unreadError: unreadQuery.error,
    recentQuery,
    markRead,
    markAllRead,
  };
}

export function useNotificationPage(page: number, enabled: boolean) {
  return useQuery({
    queryKey: ["notifications", "page", page],
    queryFn: () => fetchNotifications(page),
    enabled,
    retry: false,
  });
}

export function relativeTime(value: string): string {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("id", { numeric: "auto" });
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];

  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return formatter.format(Math.round(seconds / unitSeconds), unit).replace(" yang", "");
    }
  }

  return formatter.format(seconds, "second").replace(" yang", "");
}
