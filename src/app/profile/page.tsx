"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SiteFooter } from "@/components/storefront/SiteFooter";

type User = { name: string; email: string; role: string };

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("tendabwi_token");
    if (!token) {
      setError("Silakan masuk untuk mengelola profil.");
      setLoading(false);
      return;
    }
    fetch(`${API_URL}/user`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } })
      .then(async (response) => {
        const data: User = await response.json();
        if (!response.ok) throw new Error("Profil tidak dapat dimuat.");
        setName(data.name);
        setEmail(data.email);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Profil tidak dapat dimuat."))
      .finally(() => setLoading(false));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = localStorage.getItem("tendabwi_token");
    if (!token) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`${API_URL}/user/profile`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password: password || undefined,
          password_confirmation: passwordConfirmation || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Profil gagal diperbarui.");
      setSuccess(data.message ?? "Profil berhasil diperbarui.");
      setPassword("");
      setPasswordConfirmation("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Profil gagal diperbarui.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-10 lg:px-12">
        <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Akun pelanggan</p>
        <h1 className="mt-2 text-3xl font-bold">Profil saya</h1>
        {loading ? (
          <p className="mt-8 rounded-2xl bg-surface p-8 text-center text-sm text-muted">Memuat profil...</p>
        ) : error && !name ? (
          <div className="mt-8 rounded-2xl border border-error/20 bg-error/5 p-8 text-center">
            <p className="text-sm text-error">{error}</p>
            <Link href="/login" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Masuk</Link>
          </div>
        ) : (
          <form onSubmit={save} className="mt-7 rounded-2xl border border-outline-variant/50 bg-surface p-6">
            {error && <p role="alert" className="mb-4 rounded-xl bg-error/5 p-3 text-sm text-error">{error}</p>}
            {success && <p role="status" className="mb-4 rounded-xl bg-success-container p-3 text-sm text-success">{success}</p>}
            <label className="block text-sm font-semibold">Nama lengkap
              <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <label className="mt-4 block text-sm font-semibold">Email
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <label className="mt-6 block text-sm font-semibold">Kata sandi baru <span className="font-normal text-muted">(opsional)</span>
              <input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <label className="mt-4 block text-sm font-semibold">Konfirmasi kata sandi
              <input type="password" minLength={8} value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} className="mt-2 h-12 w-full rounded-xl bg-surface-low px-4 text-sm font-normal outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <button disabled={saving} className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-bold text-white disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan perubahan"}</button>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
