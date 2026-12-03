import Link from "next/link";
import { MaterialIcon } from "./MaterialIcon";

export function SiteFooter() {
  return (
    <footer id="kontak" className="border-t border-outline-variant/70 bg-surface-low">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-[1.1fr_1fr_1fr]">
        <div>
          <Link href="/" className="font-display text-lg font-bold">Tendaku BWI</Link>
          <p className="mt-2 max-w-sm text-sm leading-6 text-foreground-muted">
            Sewa tenda dan perlengkapan camping untuk perjalanan Anda di Banyuwangi.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Jelajahi</h2>
          <div className="mt-3 flex flex-col items-start gap-2 text-sm text-foreground-muted">
            <Link href="/catalog" className="hover:text-primary">Katalog perlengkapan</Link>
            <Link href="/orders" className="hover:text-primary">Pesanan saya</Link>
            <Link href="/profile" className="hover:text-primary">Profil pelanggan</Link>
          </div>
        </div>
        <div>
          <h2 className="font-semibold">Lokasi</h2>
          <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-foreground-muted">
            <MaterialIcon name="location_on" className="mt-0.5 text-primary" />
            Banyuwangi, Jawa Timur
          </p>
          <p className="mt-2 text-sm text-foreground-muted">
            Hubungi admin untuk bantuan pemesanan dan ketersediaan.
          </p>
        </div>
      </div>
      <div className="border-t border-outline-variant/60 px-6 py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} Tendaku BWI. Hak cipta dilindungi.
      </div>
    </footer>
  );
}
