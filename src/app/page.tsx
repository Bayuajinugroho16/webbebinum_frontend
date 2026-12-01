import Link from "next/link";
import Image from "next/image";
import { getTents } from "@/lib/api";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { TentCard } from "@/components/storefront/TentCard";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";
import type { Tent } from "@/types/tent";

export const metadata = { title: "Sewa Tenda Camping di Banyuwangi" };

const rentalSteps = [
  {
    number: "01",
    icon: "inventory_2",
    title: "Pilih perlengkapan",
    text: "Tentukan perlengkapan camping sesuai kebutuhan dan tanggal perjalanan Anda.",
  },
  {
    number: "02",
    icon: "local_shipping",
    title: "Ambil atau atur pengantaran",
    text: "Pilih pengambilan di basecamp atau tanyakan pilihan pengantaran kepada admin.",
  },
  {
    number: "03",
    icon: "landscape",
    title: "Nikmati petualangan",
    text: "Gunakan perlengkapan selama masa sewa dan kembalikan sesuai jadwal.",
  },
];

async function loadTents(): Promise<{ tents: Tent[]; error: string }> {
  try {
    return { tents: await getTents(), error: "" };
  } catch {
    return { tents: [], error: "Katalog sedang tidak dapat dimuat. Silakan coba kembali." };
  }
}

export default async function Home() {
  const { tents, error } = await loadTents();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-7xl px-5 pb-12 pt-9 lg:px-12 lg:pb-20 lg:pt-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_.98fr]">
            <div className="relative z-10 py-5 lg:py-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-surface-low px-4 py-2 text-xs font-semibold tracking-wide text-secondary">
                <MaterialIcon name="explore" className="text-[16px]" />
                Banyuwangi Outdoor Rental
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.12] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                Camping nyaman,
                <br className="hidden sm:block" /> tanpa ribet.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-foreground-muted sm:text-lg">
                Sewa tenda dan perlengkapan camping bersih, terawat, dan siap
                pakai untuk petualangan Anda di Banyuwangi.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/catalog"
                  className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-secondary"
                >
                  Jelajahi katalog
                </Link>
                <Link
                  href="#cara-sewa"
                  className="rounded-full bg-surface px-6 py-3 text-sm font-bold text-foreground transition-colors hover:bg-surface-container"
                >
                  Cara sewa
                </Link>
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden rounded-2xl bg-surface-container sm:min-h-[400px] lg:min-h-[430px]">
              <Image
                src="/stitch/hero-ijen.jpg"
                alt="Tenda camping di lanskap pegunungan Banyuwangi"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/45 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="text-xs font-medium text-foreground-muted">Perlengkapan terawat</p>
                  <p className="mt-1 font-bold">Siap menemani perjalanan Anda</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-container px-3 py-1.5 text-xs font-semibold text-success">
                  <MaterialIcon name="check_circle" filled className="text-[16px]" />
                  Siap pakai
                </span>
              </div>
            </div>
          </div>

          <form
            action="/catalog"
            className="relative z-10 mt-[-1px] grid gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-soft)] sm:grid-cols-2 lg:mt-[-28px] lg:grid-cols-[1.1fr_1fr_1fr_auto] lg:p-5"
          >
            <label className="text-xs font-semibold text-foreground-muted">
              <span className="mb-2 flex items-center gap-1.5">
                <MaterialIcon name="location_on" className="text-[16px] text-secondary" />
                Lokasi tujuan
              </span>
              <select name="destination" defaultValue="" className="h-11 w-full rounded-xl border-0 bg-surface-low px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary-container">
                <option value="">Pilih lokasi</option>
                <option>Kawah Ijen</option>
                <option>Taman Nasional Baluran</option>
                <option>Pulau Merah</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-foreground-muted">
              <span className="mb-2 flex items-center gap-1.5">
                <MaterialIcon name="calendar_month" className="text-[16px] text-secondary" />
                Tanggal ambil
              </span>
              <input name="start_date" type="date" className="h-11 w-full rounded-xl border-0 bg-surface-low px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <label className="text-xs font-semibold text-foreground-muted">
              <span className="mb-2 flex items-center gap-1.5">
                <MaterialIcon name="event_available" className="text-[16px] text-secondary" />
                Tanggal kembali
              </span>
              <input name="end_date" type="date" className="h-11 w-full rounded-xl border-0 bg-surface-low px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary-container" />
            </label>
            <button className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-secondary">
              <MaterialIcon name="search" className="text-[18px]" />
              Cek perlengkapan
            </button>
          </form>
        </section>

        <section id="katalog-pilihan" className="mx-auto max-w-7xl px-5 py-10 lg:px-12 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Katalog populer</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Tenda & perlengkapan pilihan</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-foreground-muted">
              Lihat perlengkapan yang tersedia dan pilih sesuai rencana camping Anda.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/catalog" className="rounded-full bg-primary-container px-4 py-2 text-xs font-semibold text-primary">Semua</Link>
            <Link href="/catalog?jenis=tenda" className="rounded-full bg-surface px-4 py-2 text-xs font-semibold text-foreground-muted transition-colors hover:bg-surface-container">Tenda</Link>
          </div>

          {error ? (
            <div role="alert" className="mt-7 rounded-2xl border border-error/20 bg-error/5 p-8 text-center text-sm text-error">{error}</div>
          ) : tents.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-dashed border-outline-variant bg-surface p-8 text-center text-sm text-foreground-muted">
              Belum ada perlengkapan yang tersedia.
            </div>
          ) : (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tents.slice(0, 3).map((tent, index) => (
                <TentCard key={tent.id} tent={tent} index={index} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link href="/catalog" className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-low">
              Lihat semua perlengkapan
              <MaterialIcon name="arrow_forward" className="text-[17px]" />
            </Link>
          </div>
        </section>

        <section id="cara-sewa" className="bg-surface-low py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-5 lg:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Proses mudah</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Cara sewa di Tendaku BWI</h2>
              <p className="mt-3 text-sm leading-6 text-foreground-muted">
                Tiga langkah untuk menyiapkan perlengkapan camping Anda.
              </p>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {rentalSteps.map((step) => (
                <article key={step.number} className="rounded-2xl border border-outline-variant/45 bg-surface p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-primary">
                    <MaterialIcon name={step.icon} className="text-[22px]" />
                  </div>
                  <p className="mt-5 text-xs font-bold tracking-wide text-secondary">LANGKAH {step.number}</p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-foreground-muted">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
