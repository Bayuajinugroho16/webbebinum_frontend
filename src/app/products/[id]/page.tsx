"use client";

import Link from "next/link";
import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatRupiah, getImageUrl, getTent, getTents } from "@/lib/api";
import type { Tent } from "@/types/tent";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { TentCard } from "@/components/storefront/TentCard";
import { addToCart } from "@/lib/cart";

const detailPhotos = [
  "/stitch/detail-tent-main.jpg",
  "/stitch/detail-tent-outside.jpg",
  "/stitch/detail-tent-interior.jpg",
  "/stitch/detail-tent-frame.jpg",
];

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tent, setTent] = useState<Tent | null>(null);
  const [relatedTents, setRelatedTents] = useState<Tent[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const [product, catalog] = await Promise.all([getTent(id), getTents()]);
        if (!active) return;
        setTent(product);
        setRelatedTents(catalog.filter((item) => item.id !== product.id).slice(0, 3));
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Detail produk tidak dapat dimuat.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProduct();
    return () => { active = false; };
  }, [id]);

  const duration = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.max(0, Math.ceil((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / 86400000));
  }, [endDate, startDate]);

  const total = tent ? duration * Number(tent.price_per_day) : 0;
  const photos = useMemo(() => {
    const productImage = getImageUrl(tent?.image_url);
    return productImage ? [productImage, ...detailPhotos.slice(1)] : detailPhotos;
  }, [tent?.image_url]);

  function startBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tent || !startDate || !endDate || duration < 1) return;
    router.push(`/booking/${tent.id}?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`);
  }

  function addSelectedToCart() {
    if (!tent || !startDate || !endDate || duration < 1) return;
    addToCart({
      tentId: tent.id,
      name: tent.name,
      pricePerDay: Number(tent.price_per_day),
      startDate,
      endDate,
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-7xl animate-pulse px-5 py-10 lg:px-12">
          <div className="h-5 w-56 rounded bg-surface-container" />
          <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="h-[420px] rounded-2xl bg-surface-container" />
            <div className="h-[420px] rounded-2xl bg-surface-container" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !tent) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-5 py-20 text-center">
          <MaterialIcon name="error" className="text-4xl text-error" />
          <h1 className="mt-4 text-2xl font-bold">{error || "Produk tidak ditemukan."}</h1>
          <Link href="/catalog" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-white">Kembali ke katalog</Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const available = tent.stock_available > 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 pb-14 pt-5 lg:px-12 lg:pt-7">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="hover:text-primary">Beranda</Link>
          <MaterialIcon name="chevron_right" className="text-[15px]" />
          <Link href="/catalog" className="hover:text-primary">Katalog perlengkapan</Link>
          <MaterialIcon name="chevron_right" className="text-[15px]" />
          <span className="font-semibold text-foreground">{tent.name}</span>
        </nav>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <section aria-label="Galeri foto produk" className="rounded-2xl border border-outline-variant/45 bg-surface p-3 sm:p-4">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-container sm:aspect-[1.7/1]">
                <Image src={photos[activePhoto]} alt={`${tent.name}, foto ${activePhoto + 1}`} fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-3 py-1.5 text-xs font-semibold ${available ? "text-success" : "text-muted"}`}>
                  <MaterialIcon name={available ? "check_circle" : "schedule"} filled className="text-[16px]" />
                  {available ? `${tent.stock_available} unit tersedia` : "Stok tidak tersedia"}
                </span>
                <button
                  type="button"
                  aria-label="Lihat foto berikutnya"
                  onClick={() => setActivePhoto((index) => (index + 1) % photos.length)}
                  className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-surface/95 text-foreground shadow-sm transition-colors hover:bg-white"
                >
                  <MaterialIcon name="zoom_in" />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {photos.map((photo, index) => (
                  <button
                    key={photo}
                    type="button"
                    aria-label={`Pilih foto ${index + 1}`}
                    aria-pressed={activePhoto === index}
                    onClick={() => setActivePhoto(index)}
                    className={`relative aspect-[1.45/1] overflow-hidden rounded-xl border-2 transition-colors ${activePhoto === index ? "border-primary" : "border-transparent"}`}
                  >
                    <Image src={photo} alt="" fill sizes="25vw" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-outline-variant/45 bg-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-low px-3 py-1 text-xs font-semibold text-secondary">Perlengkapan camping</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${available ? "bg-success-container text-success" : "bg-surface-container text-muted"}`}>
                  {available ? "Tersedia" : "Tidak tersedia"}
                </span>
              </div>
              <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{tent.name}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground-muted">
                Informasi kapasitas, ketersediaan unit, dan harga sewa ditampilkan dari katalog Tendaku BWI.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <SpecCard icon="group" label="Kapasitas" value={`${tent.capacity} orang`} />
                <SpecCard icon="inventory_2" label="Stok tersedia" value={`${tent.stock_available} unit`} />
                <SpecCard icon="payments" label="Harga sewa" value={`${formatRupiah(Number(tent.price_per_day))}/hari`} />
                <SpecCard icon="verified" label="Status" value={available ? "Siap disewa" : "Tidak tersedia"} />
              </div>
            </section>

            <section className="rounded-2xl border border-outline-variant/45 bg-surface p-5 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <span className="h-5 w-1 rounded-full bg-primary" />
                Detail perlengkapan
              </h2>
              <p className="mt-4 text-sm leading-7 text-foreground-muted">
                {tent.name} dapat disewa untuk kebutuhan perjalanan camping Anda. Periksa kapasitas dan jumlah stok sebelum melanjutkan pemesanan. Total biaya dihitung berdasarkan harga sewa harian dan durasi yang dipilih.
              </p>
              <div className="mt-5 rounded-xl bg-surface-low p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <MaterialIcon name="info" className="text-primary" />
                  Informasi ketersediaan
                </p>
                <p className="mt-2 text-xs leading-5 text-foreground-muted">
                  Ketersediaan akhir untuk tanggal sewa akan diperiksa saat booking dikirim.
                </p>
              </div>
            </section>

            {relatedTents.length > 0 && (
              <section className="rounded-2xl border border-outline-variant/45 bg-surface p-5 sm:p-7">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-secondary">Pilihan lain</p>
                    <h2 className="mt-1 text-lg font-bold">Perlengkapan lainnya</h2>
                  </div>
                  <Link href="/catalog" className="text-xs font-semibold text-secondary hover:text-primary">Lihat katalog</Link>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {relatedTents.map((item, index) => <TentCard key={item.id} tent={item} index={index} />)}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-outline-variant/45 bg-surface p-5 sm:p-7">
              <h2 className="text-lg font-bold">Ulasan pelanggan</h2>
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface-low p-4">
                <MaterialIcon name="rate_review" className="text-2xl text-secondary" />
                <p className="text-sm text-foreground-muted">Belum ada ulasan untuk perlengkapan ini.</p>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-20">
            <form onSubmit={startBooking} className="rounded-2xl border border-outline-variant/45 bg-surface p-5 shadow-[var(--shadow-soft)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-foreground-muted">Harga sewa per hari</p>
                  <p className="mt-1 text-3xl font-bold text-primary">{formatRupiah(Number(tent.price_per_day))}</p>
                </div>
                <span className={`max-w-24 rounded-full px-3 py-1 text-center text-xs font-semibold ${available ? "bg-success-container text-success" : "bg-surface-container text-muted"}`}>
                  {available ? `${tent.stock_available} unit tersedia` : "Stok habis"}
                </span>
              </div>
              <div className="mt-6 border-t border-outline-variant/50 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold">Jadwal sewa</h2>
                  {duration > 0 && <span className="text-xs font-semibold text-secondary">{duration} hari</span>}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <label className="rounded-xl bg-surface-low p-3 text-[10px] font-bold uppercase tracking-wide text-secondary">
                    Tanggal ambil
                    <input required type="date" min={new Date().toISOString().slice(0, 10)} value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 block w-full bg-transparent text-xs font-semibold normal-case text-foreground outline-none" />
                  </label>
                  <label className="rounded-xl bg-surface-low p-3 text-[10px] font-bold uppercase tracking-wide text-secondary">
                    Tanggal kembali
                    <input required type="date" min={startDate || new Date().toISOString().slice(0, 10)} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 block w-full bg-transparent text-xs font-semibold normal-case text-foreground outline-none" />
                  </label>
                </div>
              </div>
              <div className="mt-5 space-y-3 border-t border-outline-variant/50 pt-5 text-sm">
                <div className="flex justify-between gap-3 text-foreground-muted">
                  <span>{formatRupiah(Number(tent.price_per_day))} × {duration || 0} hari</span>
                  <span>{formatRupiah(total)}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-outline-variant/50 pt-4 font-bold">
                  <span>Estimasi total</span>
                  <span className="text-lg text-secondary">{formatRupiah(total)}</span>
                </div>
              </div>
              <button
                disabled={!available || duration < 1}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:bg-outline"
              >
                <MaterialIcon name="calendar_month" className="text-[18px]" />
                Booking sekarang
              </button>
              <button
                type="button"
                disabled={!available || duration < 1}
                onClick={addSelectedToCart}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface px-5 py-3 text-sm font-bold text-secondary transition-colors hover:bg-surface-low disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MaterialIcon name="shopping_cart" className="text-[18px]" />
                Tambah ke keranjang
              </button>
              <p className="mt-3 text-center text-xs text-muted">Pembayaran transfer bank diverifikasi manual oleh admin.</p>
            </form>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function SpecCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-surface-low p-3">
      <MaterialIcon name={icon} className="text-[18px] text-secondary" />
      <p className="mt-2 text-[10px] text-muted">{label}</p>
      <p className="mt-0.5 truncate text-xs font-semibold">{value}</p>
    </div>
  );
}
