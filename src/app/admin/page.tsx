"use client";

import { FormEvent, useState } from "react";
import { useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useCurrentUser } from "@/hooks/useNotifications";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch, API_ORIGIN } from "@/lib/api";

type Tent = {
  id: number;
  name: string;
  capacity: number;
  price_per_day: number;
  stock_total: number;
  stock_available: number;
  status: "available" | "booked";
};

type Booking = {
  id: number;
  status: "pending" | "confirmed" | "rejected" | "completed";
  total_price: number;
  start_date: string;
  end_date: string;
  admin_note: string | null;
  payment_proof_url: string | null;
  user?: { name: string; email: string };
  tent?: { name: string };
};

type AdminAuthResponse = {
  message?: unknown;
  user?: { id: number; name: string; email: string; role?: unknown };
};

export default function AdminPage() {
  const queryClient = useQueryClient();
  const currentUser = useCurrentUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [tents, setTents] = useState<Tent[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingTent, setEditingTent] = useState<Tent | null>(null);
  const [adminNote, setAdminNote] = useState("");

  const loadData = useCallback(async () => {
    const [tentResponse, bookingResponse] = await Promise.all([
      apiFetch("tents", {}, true),
      apiFetch("admin/bookings", {}, true),
    ]);
    if (!tentResponse.ok || !bookingResponse.ok) {
      if (tentResponse.status === 401 || bookingResponse.status === 401) {
        throw new Error("Sesi berakhir. Silakan masuk kembali.");
      }
      if (tentResponse.status === 403 || bookingResponse.status === 403) {
        throw new Error("Akun ini tidak memiliki akses admin.");
      }
      throw new Error("Data dashboard admin tidak dapat dimuat.");
    }

    const [tentData, bookingData] = await Promise.all([
      tentResponse.json(),
      bookingResponse.json(),
    ]);
    setTents(tentData);
    setBookings(bookingData);
  }, []);

  useEffect(() => {
    let active = true;
    void apiFetch("user").then(async (response) => {
      if (response.status === 401) return null;
      const user = await response.json();
      if (!response.ok) throw new Error(user.message ?? "Sesi admin tidak dapat diperiksa.");
      return user;
    }).then(async (user) => {
      if (!active || !user) return;
      if (user.role !== "admin") {
        setError("Akun ini tidak memiliki akses admin.");
        return;
      }
      queryClient.setQueryData(["current-user"], user);
      setAuthenticated(true);
      await loadData();
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "Data dashboard admin tidak dapat dimuat.");
    });

    return () => { active = false; };
  }, [loadData, queryClient]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await apiFetch("login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data: AdminAuthResponse = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.message === "string" ? data.message : "Login gagal");
      }
      if (data.user?.role !== "admin") {
        throw new Error("Akun ini tidak memiliki akses admin.");
      }

      queryClient.setQueryData(["current-user"], data.user);
      await loadData();
      setAuthenticated(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Login gagal");
    } finally {
      setSubmitting(false);
    }
  }

  async function addTent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = new FormData();
    payload.set("name", String(form.get("name")));
    payload.set("location", String(form.get("location") ?? ""));
    payload.set("capacity", String(form.get("capacity")));
    payload.set("price_per_day", String(form.get("price")));
    payload.set("stock_total", String(form.get("stock")));
    payload.set("stock_available", String(form.get("stock")));
    const image = form.get("image");
    if (image instanceof File && image.size > 0) payload.set("image", image);

    const response = await apiFetch(editingTent ? `admin/tents/${editingTent.id}` : "admin/tents", {
      method: editingTent ? "PATCH" : "POST",
      headers: {},
      body: payload,
    }, true);
    if (response.ok) {
      event.currentTarget.reset();
      setEditingTent(null);
      setAdminNote("");
      await loadData();
    }
  }

  async function deleteTent(id: number) {
    await apiFetch(`admin/tents/${id}`, {
      method: "DELETE",
    }, true);
    await loadData();
  }

  async function updateBooking(id: number, status: Booking["status"]) {
    await apiFetch(`admin/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, admin_note: adminNote || null }),
    }, true);
    await loadData();
  }

  async function logout() {
    setError("");

    try {
      const response = await apiFetch("logout", {
        method: "POST",
      }, true);
      if (!response.ok) throw new Error("Sesi admin tidak dapat diakhiri.");
      queryClient.clear();
      setAuthenticated(false);
      setPassword("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sesi admin tidak dapat diakhiri.");
    }
  }

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-background px-6 py-20 text-foreground">
        <form onSubmit={login} className="mx-auto max-w-md rounded-2xl border border-outline-variant/50 bg-surface p-8 shadow-[var(--shadow-soft)]">
          <p className="font-display text-sm font-bold text-secondary">Tendaku BWI</p>
          <h1 className="mt-2 text-3xl font-bold">Dashboard Admin</h1>
          {error && <p role="alert" className="mt-4 rounded-xl bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}
          <label className="mt-6 block text-sm font-semibold">Email
            <input required type="email" autoComplete="email" className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="mt-4 block text-sm font-semibold">Password
            <input required type="password" autoComplete="current-password" className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <button disabled={submitting} className="mt-6 w-full rounded-full bg-primary py-3 font-semibold text-white transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-70">
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-outline-variant/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <h1 className="flex items-center gap-2 text-xl font-bold"><Image src="/stitch/logo.jpg" alt="" width={32} height={32} className="h-8 w-8 rounded-full object-contain" />Tendaku BWI Admin</h1>
          <div className="flex items-center gap-2">
            {currentUser.data && (
              <span className="max-w-40 truncate px-2 text-sm font-semibold text-foreground-muted">
                {currentUser.data.name}
              </span>
            )}
            <NotificationBell enabled />
            <Link href="/admin/notifikasi" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-secondary hover:bg-surface-low sm:inline-flex">
              Notifikasi
            </Link>
            <button onClick={() => { void logout(); }} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-surface-low">
              <MaterialIcon name="logout" className="text-[17px]" />Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {error && <p role="alert" className="mb-6 rounded-xl bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}
        <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
          <aside className="h-fit rounded-2xl border border-outline-variant/45 bg-surface p-5 shadow-[var(--shadow-soft)]">
            <h2 className="flex items-center gap-2 text-lg font-bold"><MaterialIcon name="add_box" className="text-secondary" />{editingTent ? "Edit tenda" : "Tambah tenda"}</h2>
            <form onSubmit={addTent} className="mt-5 space-y-3">
              <input name="name" required defaultValue={editingTent?.name ?? ""} key={`name-${editingTent?.id ?? "new"}`} placeholder="Nama tenda" className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              <input name="location" defaultValue="" key={`location-${editingTent?.id ?? "new"}`} placeholder="Lokasi (contoh: Kawah Ijen)" className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              <div className="grid grid-cols-2 gap-3">
                <input name="capacity" required type="number" min="1" defaultValue={editingTent?.capacity ?? ""} key={`capacity-${editingTent?.id ?? "new"}`} placeholder="Kapasitas" className="rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
                <input name="stock" required type="number" min="0" defaultValue={editingTent?.stock_total ?? ""} key={`stock-${editingTent?.id ?? "new"}`} placeholder="Stok" className="rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              </div>
              <input name="price" required type="number" min="0" defaultValue={editingTent?.price_per_day ?? ""} key={`price-${editingTent?.id ?? "new"}`} placeholder="Harga per hari" className="w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              <label className="block rounded-xl border border-dashed border-outline-variant p-3 text-sm text-foreground-muted">
                <span className="mb-2 flex items-center gap-2 font-semibold"><MaterialIcon name="add_photo_alternate" className="text-secondary" />Foto tenda</span>
                <input name="image" type="file" accept="image/jpeg,image/png,image/webp" className="w-full text-xs" />
              </label>
              <button className="w-full rounded-full bg-primary py-3 font-semibold text-white transition-colors hover:bg-secondary">{editingTent ? "Simpan perubahan" : "Tambah tenda"}</button>
              {editingTent && <button type="button" onClick={() => setEditingTent(null)} className="w-full rounded-full border border-outline-variant py-2 text-sm font-semibold text-foreground-muted">Batalkan edit</button>}
            </form>
          </aside>

          <section className="space-y-8">
            <div className="rounded-2xl border border-outline-variant/45 bg-surface p-5 shadow-[var(--shadow-soft)]">
              <h2 className="flex items-center gap-2 text-lg font-bold"><MaterialIcon name="inventory_2" className="text-secondary" />Inventaris</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-muted"><tr><th className="py-3">Tenda</th><th>Stok</th><th>Harga</th><th></th></tr></thead>
                  <tbody>
                    {tents.map((tent) => (
                      <tr key={tent.id} className="border-t border-outline-variant/50">
                        <td className="py-4 font-semibold">{tent.name}</td>
                        <td>{tent.stock_available}/{tent.stock_total}</td>
                        <td>Rp {Number(tent.price_per_day).toLocaleString("id-ID")}</td>
                        <td>
                          <div className="flex items-center gap-3">
                            <button onClick={() => setEditingTent(tent)} className="inline-flex items-center gap-1 text-secondary"><MaterialIcon name="edit" className="text-[17px]" />Edit</button>
                            <button onClick={() => deleteTent(tent.id)} aria-label={`Hapus ${tent.name}`} className="inline-flex items-center gap-1 text-error"><MaterialIcon name="delete" className="text-[17px]" />Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {tents.length === 0 && <p className="py-6 text-center text-sm text-muted">Belum ada data tenda.</p>}
              </div>
            </div>

            <div className="rounded-2xl border border-outline-variant/45 bg-surface p-5 shadow-[var(--shadow-soft)]">
              <h2 className="flex items-center gap-2 text-lg font-bold"><MaterialIcon name="fact_check" className="text-secondary" />Verifikasi booking</h2>
              <textarea value={adminNote} onChange={(event) => setAdminNote(event.target.value)} placeholder="Catatan admin untuk pesanan (opsional)" className="mt-4 w-full rounded-xl bg-surface-low px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary-container" />
              <div className="mt-4 space-y-3">
                {bookings.map((booking) => (
                  <article key={booking.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline-variant/50 p-4">
                    <div>
                      <p className="font-semibold">{booking.user?.name ?? "Pelanggan"} · {booking.tent?.name}</p>
                      <p className="text-sm text-muted">{booking.start_date} — {booking.end_date}</p>
                      {booking.payment_proof_url && (
                        <a href={`${API_ORIGIN}${booking.payment_proof_url}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                          <MaterialIcon name="receipt_long" className="text-[15px]" />Lihat bukti transfer
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${booking.status === "confirmed" ? "bg-success-container text-success" : booking.status === "rejected" ? "bg-error/5 text-error" : "bg-surface-low text-secondary"}`}>{booking.status}</span>
                      {booking.status === "pending" && (
                        <>
                          <button onClick={() => updateBooking(booking.id, "confirmed")} className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white">Konfirmasi</button>
                          <button onClick={() => updateBooking(booking.id, "rejected")} className="rounded-full border border-outline-variant px-3 py-2 text-xs font-semibold text-error">Tolak</button>
                        </>
                      )}
                      {booking.status === "confirmed" && (
                        <button onClick={() => updateBooking(booking.id, "completed")} className="rounded-full border border-outline-variant px-3 py-2 text-xs font-semibold text-secondary">Selesaikan</button>
                      )}
                    </div>
                  </article>
                ))}
                {bookings.length === 0 && <p className="py-6 text-center text-sm text-muted">Belum ada booking.</p>}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
