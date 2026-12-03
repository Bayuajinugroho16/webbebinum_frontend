"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import type { Tent } from "@/types/tent";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { TentCard } from "./TentCard";
import { MaterialIcon } from "./MaterialIcon";

const capacities = [
  { label: "1–2 orang", min: 1, max: 2 },
  { label: "3–4 orang", min: 3, max: 4 },
  { label: "5 orang atau lebih", min: 5, max: Infinity },
];

export function CatalogScreen() {
  const [tents, setTents] = useState<Tent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [capacity, setCapacity] = useState<number[]>([]);
  const [maxPrice, setMaxPrice] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [dateDialog, setDateDialog] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [destination, setDestination] = useState("");

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const params = new URLSearchParams(window.location.search);
        const apiParams = new URLSearchParams();
        const start = params.get("start_date");
        const end = params.get("end_date");
        const destinationParam = params.get("destination");
        if (start) apiParams.set("start_date", start);
        if (end) apiParams.set("end_date", end);
        if (destinationParam) apiParams.set("location", destinationParam);
        const response = await fetch(`${API_URL}/tents${apiParams.size ? `?${apiParams}` : ""}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Katalog tidak dapat dimuat.");
        const data: Tent[] = await response.json();
        if (!active) return;
        const urlParams = new URLSearchParams(window.location.search);
        setTents(data);
        setStartDate(urlParams.get("start_date") ?? "");
        setEndDate(urlParams.get("end_date") ?? "");
        setDestination(urlParams.get("destination") ?? "");
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Katalog tidak dapat dimuat.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadCatalog();
    return () => { active = false; };
  }, []);

  async function reloadCatalog() {
    setLoading(true);
    setError("");
    try {
      const apiParams = new URLSearchParams();
      if (startDate) apiParams.set("start_date", startDate);
      if (endDate) apiParams.set("end_date", endDate);
      if (destination) apiParams.set("location", destination);
      const response = await fetch(`${API_URL}/tents${apiParams.size ? `?${apiParams}` : ""}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Katalog tidak dapat dimuat.");
      setTents(await response.json());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Katalog tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }

  const filteredTents = useMemo(() => {
    const results = tents.filter((tent) => {
      const matchesQuery = tent.name.toLocaleLowerCase("id-ID").includes(query.toLocaleLowerCase("id-ID"));
      const matchesCapacity = capacity.length === 0 || capacity.some((index) => {
        const range = capacities[index];
        return tent.capacity >= range.min && tent.capacity <= range.max;
      });
      const matchesPrice = !maxPrice || Number(tent.price_per_day) <= Number(maxPrice);
      const matchesAvailability = !availableOnly || tent.stock_available > 0;
      return matchesQuery && matchesCapacity && matchesPrice && matchesAvailability;
    });

    if (sort === "price-asc") results.sort((a, b) => Number(a.price_per_day) - Number(b.price_per_day));
    if (sort === "price-desc") results.sort((a, b) => Number(b.price_per_day) - Number(a.price_per_day));
    return results;
  }, [availableOnly, capacity, maxPrice, query, sort, tents]);

  function toggleCapacity(index: number) {
    setCapacity((selected) => selected.includes(index)
      ? selected.filter((item) => item !== index)
      : [...selected, index]);
  }

  function clearFilters() {
    setQuery("");
    setCapacity([]);
    setMaxPrice("");
    setAvailableOnly(false);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader active="catalog" />
      <main className="mx-auto max-w-7xl px-5 pb-14 pt-7 lg:px-12 lg:pt-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs text-muted">
              <Link href="/" className="hover:text-primary">Beranda</Link>
              <MaterialIcon name="chevron_right" className="text-[16px]" />
              <span className="text-secondary">Katalog perlengkapan</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Temukan perlengkapan</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Katalog perlengkapan camping</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-muted">
              Jelajahi perlengkapan yang tersedia untuk perjalanan camping Anda di Banyuwangi.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-success-container px-4 py-2 text-xs font-semibold text-success">
            <MaterialIcon name="check_circle" filled className="text-[17px]" />
            Data ketersediaan dari katalog
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant/50 bg-surface p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <label className="flex h-12 items-center gap-2 rounded-xl bg-surface-low px-4">
              <MaterialIcon name="search" className="text-[20px] text-secondary" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama perlengkapan..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
              />
            </label>
            <button
              type="button"
              onClick={() => setDateDialog(true)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-low px-4 text-sm font-semibold transition-colors hover:bg-primary-container/50"
            >
              <MaterialIcon name="calendar_month" className="text-[19px] text-secondary" />
              {startDate && endDate ? `${startDate} – ${endDate}` : "Pilih tanggal sewa"}
            </button>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Urutkan katalog"
              className="h-12 rounded-xl bg-surface-low px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-container"
            >
              <option value="recommended">Urutan rekomendasi</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
            </select>
          </div>
          {destination && (
            <p className="mt-3 text-xs text-foreground-muted">
              Tujuan pilihan: <span className="font-semibold text-primary">{destination}</span>
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white">Semua perlengkapan</span>
          <span className="rounded-full bg-surface px-4 py-2 text-xs font-semibold text-foreground-muted">Tenda</span>
        </div>

        <div className="mt-7 grid items-start gap-7 lg:grid-cols-[230px_1fr]">
          <aside className="rounded-2xl border border-outline-variant/50 bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Filter</h2>
              <button onClick={clearFilters} className="text-xs font-semibold text-secondary hover:text-primary">Reset</button>
            </div>
            <fieldset className="mt-6 border-b border-outline-variant/50 pb-5">
              <legend className="text-sm font-semibold">Kapasitas pengguna</legend>
              <div className="mt-3 space-y-3">
                {capacities.map((range, index) => (
                  <label key={range.label} className="flex items-center gap-2 text-sm text-foreground-muted">
                    <input type="checkbox" checked={capacity.includes(index)} onChange={() => toggleCapacity(index)} className="h-4 w-4 accent-primary" />
                    {range.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="mt-5 block text-sm font-semibold">
              Harga maksimal / hari
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Contoh: 150000"
                className="mt-3 h-11 w-full rounded-xl bg-surface-low px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-primary-container"
              />
            </label>
            <label className="mt-5 flex items-center justify-between gap-3 text-sm font-semibold">
              Tersedia saja
              <input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} className="h-4 w-4 accent-primary" />
            </label>
            <div className="mt-6 rounded-xl bg-surface-low p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-secondary">
                <MaterialIcon name="info" className="text-[17px]" />
                Butuh bantuan?
              </p>
              <p className="mt-2 text-xs leading-5 text-foreground-muted">Hubungi admin untuk menanyakan kecocokan perlengkapan dengan rute Anda.</p>
            </div>
          </aside>

          <section aria-label="Daftar perlengkapan">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-foreground-muted">
                {loading ? "Memuat katalog..." : `${filteredTents.length} perlengkapan`}
              </p>
              <span className="text-xs text-muted">Harga ditampilkan per hari</span>
            </div>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="overflow-hidden rounded-2xl border border-outline-variant/45 bg-surface">
                    <div className="aspect-[4/3] animate-pulse bg-surface-container" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-surface-container" />
                      <div className="h-5 w-3/4 animate-pulse rounded bg-surface-container" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div role="alert" className="rounded-2xl border border-error/20 bg-error/5 p-8 text-center">
                <MaterialIcon name="error" className="text-3xl text-error" />
                <p className="mt-3 text-sm text-error">{error}</p>
                <button onClick={() => void reloadCatalog()} className="mt-4 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Coba lagi</button>
              </div>
            ) : filteredTents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-outline-variant bg-surface p-10 text-center">
                <MaterialIcon name="search_off" className="text-4xl text-muted" />
                <h3 className="mt-3 font-semibold">Perlengkapan tidak ditemukan</h3>
                <p className="mt-1 text-sm text-foreground-muted">Ubah kata kunci atau filter untuk melihat pilihan lain.</p>
                <button onClick={clearFilters} className="mt-4 text-sm font-semibold text-secondary">Hapus filter</button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredTents.map((tent, index) => <TentCard key={tent.id} tent={tent} index={index} />)}
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />

      {dateDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDateDialog(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="date-dialog-title" className="w-full max-w-xl overflow-hidden rounded-2xl bg-background shadow-2xl">
            <div className="flex items-start justify-between border-b border-outline-variant/60 p-5 sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-low px-3 py-1 text-xs font-semibold text-secondary">
                  <MaterialIcon name="event" className="text-[15px]" />
                  Periode sewa
                </span>
                <h2 id="date-dialog-title" className="mt-3 text-xl font-bold">Pilih tanggal sewa</h2>
                <p className="mt-1 text-sm text-foreground-muted">Tentukan tanggal untuk melanjutkan pemesanan.</p>
              </div>
              <button onClick={() => setDateDialog(false)} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface-container">
                <MaterialIcon name="close" />
              </button>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
              <label className="rounded-xl border border-outline-variant/60 bg-surface-low p-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                Tanggal mulai
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 block w-full bg-transparent text-sm font-semibold normal-case text-foreground outline-none" />
              </label>
              <label className="rounded-xl border border-outline-variant/60 bg-surface-low p-3 text-xs font-semibold uppercase tracking-wide text-secondary">
                Tanggal pengembalian
                <input type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 block w-full bg-transparent text-sm font-semibold normal-case text-foreground outline-none" />
              </label>
              <p className="sm:col-span-2 text-xs leading-5 text-muted">Ketersediaan untuk tanggal yang dipilih akan divalidasi saat booking dikirim.</p>
            </div>
            <div className="flex items-center justify-between border-t border-outline-variant/60 p-4 sm:px-6">
              <button onClick={() => { setStartDate(""); setEndDate(""); }} className="text-sm font-semibold text-foreground-muted underline">Reset tanggal</button>
              <button onClick={() => { setDateDialog(false); void reloadCatalog(); }} className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-secondary">Terapkan tanggal</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
