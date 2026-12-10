"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { API_ORIGIN, apiFetch, formatRupiah } from "@/lib/api";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";

type Booking = {
  id: number;
  status: "pending" | "confirmed" | "rejected" | "completed";
  total_price: number;
  start_date: string;
  end_date: string;
  admin_note: string | null;
  payment_proof_url: string | null;
  payment_url: string | null;
  payment_gateway_status: string | null;
  tent?: { id: number; name: string };
};

const statusLabels = {
  pending: "Menunggu pembayaran QRIS",
  confirmed: "Dikonfirmasi",
  rejected: "Ditolak",
  completed: "Selesai",
};

export default function OrdersPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [highlightedBookingId, setHighlightedBookingId] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("bookings/my", {}, true);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Pesanan tidak dapat dimuat.");
      setBookings(Array.isArray(data) ? data : []);
      setHighlightedBookingId(new URLSearchParams(window.location.search).get("booking_id"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pesanan tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadOrders(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (highlightedBookingId) {
      document.getElementById(`booking-${highlightedBookingId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [bookings, highlightedBookingId]);

  async function cancelOrder(id: number) {
    setActionError("");
    try {
      const response = await apiFetch(`bookings/${id}/cancel`, {
        method: "PATCH",
      }, true);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Pesanan tidak dapat dibatalkan.");
      await loadOrders();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Pesanan tidak dapat dibatalkan.");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-12">
        <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Akun pelanggan</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Pesanan saya</h1>
          {!loading && !error && <button onClick={() => void loadOrders()} className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-secondary">Muat ulang</button>}
        </div>

        {loading ? (
          <p className="mt-8 rounded-2xl bg-surface p-8 text-center text-sm text-muted">Memuat pesanan...</p>
        ) : error ? (
          <div role="alert" className="mt-8 rounded-2xl border border-error/20 bg-error/5 p-8 text-center">
            <p className="text-sm text-error">{error}</p>
            <Link href="/login" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Masuk</Link>
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-outline-variant bg-surface p-10 text-center">
            <MaterialIcon name="receipt_long" className="text-4xl text-muted" />
            <h2 className="mt-3 font-bold">Belum ada pesanan</h2>
            <Link href="/catalog" className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">Mulai sewa</Link>
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            {actionError && <p role="alert" className="rounded-xl bg-error/5 p-3 text-sm text-error">{actionError}</p>}
            {bookings.map((booking) => (
              <article
                key={booking.id}
                id={`booking-${booking.id}`}
                className={`rounded-2xl border border-outline-variant/50 p-5 transition-colors ${
                  String(booking.id) === highlightedBookingId ? "bg-blush ring-2 ring-primary-container" : "bg-surface"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted">Pesanan #{booking.id}</p>
                    <h2 className="mt-1 text-lg font-bold">{booking.tent?.name ?? "Perlengkapan"}</h2>
                    <p className="mt-1 text-sm text-foreground-muted">{booking.start_date} — {booking.end_date}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${booking.status === "confirmed" ? "bg-success-container text-success" : booking.status === "rejected" ? "bg-error/5 text-error" : "bg-surface-low text-secondary"}`}>
                    {statusLabels[booking.status]}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/50 pt-4">
                  <b className="text-secondary">{formatRupiah(Number(booking.total_price))}</b>
                  <div className="flex flex-wrap gap-2">
                    {booking.payment_proof_url && (
                      <a href={`${API_ORIGIN}${booking.payment_proof_url}`} target="_blank" rel="noreferrer" className="rounded-full border border-outline-variant px-4 py-2 text-xs font-bold">Lihat bukti bayar</a>
                    )}
                    {booking.status === "pending" && booking.payment_url && (
                      <a href={booking.payment_url} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white">Lanjutkan bayar QRIS</a>
                    )}
                    {booking.status === "pending" && (
                      <button onClick={() => void cancelOrder(booking.id)} className="rounded-full px-4 py-2 text-xs font-bold text-error hover:bg-error/5">Batalkan pesanan</button>
                    )}
                  </div>
                </div>
                {booking.admin_note && <p className="mt-3 rounded-xl bg-surface-low p-3 text-xs text-foreground-muted">Catatan: {booking.admin_note}</p>}
                {booking.payment_gateway_status && <p className="mt-2 text-xs text-muted">Status pembayaran: {booking.payment_gateway_status}</p>}
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
