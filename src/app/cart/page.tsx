"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatRupiah } from "@/lib/api";
import { getCart, removeFromCart, type CartItem } from "@/lib/cart";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { MaterialIcon } from "@/components/storefront/MaterialIcon";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(getCart());
  }, []);

  function remove(tentId: number) {
    removeFromCart(tentId);
    setItems(getCart());
  }

  const total = useMemo(() => items.reduce((sum, item) => {
    const days = Math.max(1, Math.ceil((new Date(item.endDate).getTime() - new Date(item.startDate).getTime()) / 86400000));
    return sum + days * item.pricePerDay;
  }, 0), [items]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 lg:px-12">
        <p className="text-xs font-bold uppercase tracking-[.13em] text-secondary">Belanja</p>
        <h1 className="mt-2 text-3xl font-bold">Keranjang saya</h1>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-outline-variant bg-surface p-12 text-center">
            <MaterialIcon name="shopping_cart" className="text-5xl text-muted" />
            <h2 className="mt-4 text-xl font-bold">Keranjang masih kosong</h2>
            <p className="mt-2 text-sm text-foreground-muted">Tambahkan perlengkapan dari halaman detail atau katalog.</p>
            <Link href="/catalog" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-white">Lihat katalog</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="space-y-3">
              {items.map((item) => {
                const days = Math.max(1, Math.ceil((new Date(item.endDate).getTime() - new Date(item.startDate).getTime()) / 86400000));
                return (
                  <article key={item.tentId} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-outline-variant/50 bg-surface p-5">
                    <div>
                      <h2 className="font-bold">{item.name}</h2>
                      <p className="mt-1 text-sm text-foreground-muted">{item.startDate} — {item.endDate} · {days} hari</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <b className="text-secondary">{formatRupiah(days * item.pricePerDay)}</b>
                      <button onClick={() => remove(item.tentId)} aria-label={`Hapus ${item.name}`} className="grid h-9 w-9 place-items-center rounded-full text-error hover:bg-error/5">
                        <MaterialIcon name="delete" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
            <aside className="h-fit rounded-2xl border border-outline-variant/50 bg-surface p-5">
              <p className="text-sm text-foreground-muted">Estimasi total</p>
              <p className="mt-2 text-2xl font-bold text-secondary">{formatRupiah(total)}</p>
              {items.map((item) => (
                <Link key={item.tentId} href={`/booking/${item.tentId}?start_date=${encodeURIComponent(item.startDate)}&end_date=${encodeURIComponent(item.endDate)}`} className="mt-4 flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
                  Proses {item.name}
                </Link>
              ))}
              <p className="mt-3 text-xs leading-5 text-muted">Setiap perlengkapan diproses sebagai pesanan terpisah agar bukti transfer dapat diverifikasi.</p>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
