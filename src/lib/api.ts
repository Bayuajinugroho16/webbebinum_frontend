import type { Tent } from "@/types/tent";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredApiUrl) {
  throw new Error("NEXT_PUBLIC_API_URL wajib diatur untuk deployment production.");
}

export const API_URL = (
  configuredApiUrl ?? "http://localhost:8000/api"
).replace(/\/+$/, "");

export const API_ORIGIN = new URL(API_URL).origin;

export async function apiFetch(
  endpoint: string,
  init: RequestInit = {},
  requiresAuth = false,
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const method = (init.method ?? "GET").toUpperCase();

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrfResponse = await fetch(`${API_URL}/csrf-token`, {
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!csrfResponse.ok) {
      throw new Error("Sesi keamanan tidak dapat disiapkan. Muat ulang halaman dan coba lagi.");
    }

    const csrfData: { token?: unknown } = await csrfResponse.json();
    if (typeof csrfData.token !== "string" || !csrfData.token) {
      throw new Error("Token keamanan tidak valid. Muat ulang halaman dan coba lagi.");
    }
    headers.set("X-CSRF-TOKEN", csrfData.token);
  }

  const response = await fetch(
    `${API_URL}/${endpoint.replace(/^\/+/, "")}`,
    {
      ...init,
      method,
      headers,
      credentials: "include",
      cache: init.cache ?? "no-store",
    },
  );

  if (response.status === 401 && requiresAuth && typeof window !== "undefined") {
    window.dispatchEvent(new Event("tendabwi:auth-expired"));
  }

  return response;
}

export async function getTents(): Promise<Tent[]> {
  const response = await fetch(`${API_URL}/tents`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Daftar perlengkapan tidak dapat dimuat.");
  }
  return response.json();
}

export async function getTent(id: string): Promise<Tent> {
  const response = await fetch(`${API_URL}/tents/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Perlengkapan tidak ditemukan."
        : "Detail perlengkapan tidak dapat dimuat.",
    );
  }
  return response.json();
}

export function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
