"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MaterialIcon } from "./MaterialIcon";
import { getCart } from "@/lib/cart";
import { NotificationBell } from "@/components/notifications/NotificationBell";

type SiteHeaderProps = {
  active?: "catalog";
};

export function SiteHeader({ active }: SiteHeaderProps) {
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    const refresh = () => setCartCount(getCart().length);
    refresh();
    window.addEventListener("tendabwi-cart-updated", refresh);
    return () => window.removeEventListener("tendabwi-cart-updated", refresh);
  }, []);

  const navClass = (isActive: boolean) =>
    `rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-primary-container text-primary"
        : "text-foreground-muted hover:bg-surface-low hover:text-primary"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-12">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Tendaku BWI, beranda">
          <Image
            src="/stitch/logo.jpg"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-contain"
          />
          <span className="font-display text-lg font-bold tracking-tight">Tendaku BWI</span>
        </Link>

        <nav className="hidden items-center gap-3 md:flex" aria-label="Navigasi utama">
          <Link href="/catalog" className={navClass(active === "catalog")}>
            Katalog
          </Link>
          <Link href="/catalog?jenis=paket" className={navClass(false)}>
            Paket
          </Link>
          <Link href="/#cara-sewa" className={navClass(false)}>
            Cara Sewa
          </Link>
          <Link href="/#kontak" className={navClass(false)}>
            Kontak
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <NotificationBell />
          <Link
            href="/cart"
            aria-label="Keranjang belanja"
            className="relative grid h-10 w-10 place-items-center rounded-full text-foreground-muted transition-colors hover:bg-surface-container"
          >
            <MaterialIcon name="shopping_cart" className="text-[22px]" />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            href="/login"
            className="hidden rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-secondary sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/login"
            aria-label="Masuk ke akun pelanggan"
            className="grid h-9 w-9 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-secondary sm:hidden"
          >
            <MaterialIcon name="person" className="text-[19px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
