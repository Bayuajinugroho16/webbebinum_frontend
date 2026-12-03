import type { Tent } from "@/types/tent";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredApiUrl) {
  throw new Error("NEXT_PUBLIC_API_URL wajib diatur untuk deployment production.");
}

export const API_URL = (
  configuredApiUrl ?? "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

export const API_ORIGIN = new URL(API_URL).origin;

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
