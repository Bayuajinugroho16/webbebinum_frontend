"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { API_URL, formatRupiah } from "@/lib/api";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";

type Tent = {
  id: number;
  name: string;
  capacity: number;
  price_per_day: number;
  stock_available: number;
};

export default function BookingPage() {
  const params = useParams<{ id: string }>();
  const [tent, setTent] = useState<Tent | null>(null);
  const [step, setStep] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/tents/${params.id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Data tenda tidak dapat dimuat.");
        const data = await response.json();
        if (!active) return;
        const search = new URLSearchParams(window.location.search);
        setTent(data);
        setToken(localStorage.getItem("tendabwi_token") ?? "");
        setStartDate(search.get("start_date") ?? "");
        setEndDate(search.get("end_date") ?? "");
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Data tenda tidak dapat dimuat.");
      });
    return () => { active = false; };
  }, [params.id]);

  const days = startDate && endDate
    ? Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000))
    : 0;
  const total = tent ? days * Number(tent.price_per_day) : 0;

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const register = mode === "register";
    const body = register
      ? { name, email, password, password_confirmation: password }
      : { email, password };

    const response = await fetch(`${API_URL}/${register ? "register" : "login"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.message ?? "Autentikasi gagal.");
      return;
    }
    localStorage.setItem("tendabwi_token", data.token);
    setToken(data.token);
    setStep(3);
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!proof || !token) {
      setError("Upload bukti transfer dan autentikasi terlebih dahulu.");
      return;
    }
    setError("");

    const form = new FormData();
    form.set("tent_id", String(params.id));
    form.set("start_date", startDate);
    form.set("end_date", endDate);
    form.set("payment_proof", proof);

    const response = await fetch(`${API_URL}/bookings`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      body: form,
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.message ?? "Booking gagal dibuat.");
      return;
    }
    setSuccess(true);
  }

  if (!tent) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <p role={error ? "alert" : undefined} className={error ? "text-error" : "text-foreground-muted"}>{error || "Memuat..."}</p>
      </main>
    );
  }

  if (success) {
    return (
      <main className="min-h-screen bg-background px-6 py-20 text-foreground">
        <div className="mx-auto max-w-lg rounded-2xl border border-outline-variant/45 bg-surface p-10 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-container text-success">
            <MaterialIcon name="check_circle" filled className="text-4xl" />
          </div>
          <h1 className="mt-6 text-3xl font-bold">Booking diterima</h1>
          <p className="mt-3 leading-7 text-foreground-muted">Pembayaran sedang menunggu verifikasi admin. Status pesanan akan diperbarui setelah bukti transfer dicek.</p>
          <Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white">Kembali ke katalog</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <nav className="border-b border-outline-variant/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-display inline-flex items-center gap-2 text-xl font-bold"><Image src="/stitch/logo.jpg" alt="" width={32} height={32} className="h-8 w-8 rounded-full object-contain" />Tendaku BWI</Link>
          <span className="text-sm font-semibold text-secondary">Langkah {step} dari 3</span>
        </div>
      </nav>

      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 lg:grid-cols-[1fr_340px]">
        <section className="rounded-2xl border border-outline-variant/45 bg-surface p-6 sm:p-8">
          {step === 1 && (
            <form onSubmit={(event) => { event.preventDefault(); if (startDate && endDate) setStep(token ? 3 : 2); }}>
              <p className="text-sm font-bold text-secondary">Langkah 1</p>
              <h1 className="mt-2 text-3xl font-bold">Pilih tanggal sewa</h1>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold">Tanggal mulai
                  <input required type="date" min={new Date().toISOString().slice(0, 10)} value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
                </label>
                <label className="text-sm font-semibold">Tanggal selesai
                  <input required type="date" min={startDate || new Date().toISOString().slice(0, 10)} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
                </label>
              </div>
              {error && <p role="alert" className="mt-4 rounded-xl bg-error/5 p-3 text-sm text-error">{error}</p>}
              <button className="mt-7 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-secondary">Lanjutkan</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={authenticate}>
              <p className="text-sm font-bold text-secondary">Langkah 2</p>
              <h1 className="mt-2 text-3xl font-bold">Data pemesan</h1>
              <div className="mt-5 flex gap-2 rounded-full bg-surface-low p-1">
                <button type="button" onClick={() => setMode("register")} className={`flex-1 rounded-full py-2 text-sm font-semibold ${mode === "register" ? "bg-surface text-primary shadow-sm" : "text-foreground-muted"}`}>Daftar baru</button>
                <button type="button" onClick={() => setMode("login")} className={`flex-1 rounded-full py-2 text-sm font-semibold ${mode === "login" ? "bg-surface text-primary shadow-sm" : "text-foreground-muted"}`}>Sudah punya akun</button>
              </div>
              {mode === "register" && (
                <label className="mt-5 block text-sm font-semibold">Nama lengkap
                  <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
                </label>
              )}
              <label className="mt-4 block text-sm font-semibold">Email
                <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              </label>
              <label className="mt-4 block text-sm font-semibold">Password
                <input required type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl bg-surface-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary-container" />
              </label>
              {error && <p role="alert" className="mt-4 rounded-xl bg-error/5 p-3 text-sm text-error">{error}</p>}
              <button className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-secondary">Lanjutkan</button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={submitBooking}>
              <p className="text-sm font-bold text-secondary">Langkah 3</p>
              <h1 className="mt-2 text-3xl font-bold">Upload bukti transfer</h1>
              <div className="mt-6 rounded-2xl bg-surface-low p-5">
                <p className="text-sm text-foreground-muted">Transfer ke rekening berikut</p>
                <p className="mt-2 text-xl font-bold">BCA · 1234567890</p>
                <p className="text-sm">a.n. Sewa Tenda BWI</p>
              </div>
              <label className="mt-5 block text-sm font-semibold">Foto bukti transfer
                <input required type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setProof(event.target.files?.[0] ?? null)} className="mt-2 w-full rounded-xl border border-outline-variant bg-surface px-3 py-2.5 text-sm" />
              </label>
              {error && <p role="alert" className="mt-4 rounded-xl bg-error/5 p-3 text-sm text-error">{error}</p>}
              <button className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-secondary">Kirim booking</button>
            </form>
          )}
        </section>

        <aside className="h-fit rounded-2xl border border-outline-variant/45 bg-surface p-6">
          <p className="text-sm text-foreground-muted">Ringkasan pesanan</p>
          <h2 className="mt-2 text-2xl font-bold">{tent.name}</h2>
          <p className="mt-1 text-sm text-foreground-muted">{tent.capacity} orang</p>
          <div className="mt-6 space-y-3 border-t border-outline-variant/50 pt-5 text-sm">
            <div className="flex justify-between"><span>Durasi</span><b>{days || "-"} hari</b></div>
            <div className="flex justify-between"><span>Harga/hari</span><b>{formatRupiah(Number(tent.price_per_day))}</b></div>
          </div>
          <div className="mt-5 flex justify-between border-t border-outline-variant/50 pt-5">
            <span className="font-bold">Total</span>
            <b className="text-xl text-secondary">{formatRupiah(total)}</b>
          </div>
        </aside>
      </div>
    </main>
  );
}
