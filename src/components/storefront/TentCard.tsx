import Link from "next/link";
import Image from "next/image";
import type { Tent } from "@/types/tent";
import { formatRupiah, getImageUrl } from "@/lib/api";
import { MaterialIcon } from "./MaterialIcon";

const tentPhotos = [
  "/stitch/tent-dome.jpg",
  "/stitch/catalog-tent-family.jpg",
  "/stitch/catalog-tent-glamping.jpg",
];

type TentCardProps = {
  tent: Tent;
  index?: number;
};

export function TentCard({ tent, index = 0 }: TentCardProps) {
  const image = getImageUrl(tent.image_url) ?? tentPhotos[index % tentPhotos.length];
  const available = tent.stock_available > 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-outline-variant/45 bg-surface transition-shadow hover:shadow-[var(--shadow-soft)]">
      <Link href={`/products/${tent.id}`} className="relative block aspect-[4/3] overflow-hidden bg-surface-container">
        <Image
          src={image}
          alt={tent.name}
          fill
          loading={index === 0 ? "eager" : "lazy"}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${available ? "bg-success-container text-success" : "bg-surface text-foreground-muted"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${available ? "bg-success" : "bg-muted"}`} />
          {available ? "Tersedia" : "Tidak tersedia"}
        </span>
      </Link>
      <div className="p-4">
        <p className="flex items-center gap-1.5 text-xs text-foreground-muted">
          <MaterialIcon name="group" className="text-[15px]" />
          {tent.capacity} orang
        </p>
        <Link href={`/products/${tent.id}`} className="mt-1 block truncate text-base font-semibold hover:text-primary">
          {tent.name}
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <p className="min-w-0 flex-1 text-sm font-bold leading-5">
            {formatRupiah(Number(tent.price_per_day))}
            <span className="font-normal text-muted"> / hari</span>
          </p>
          <Link
            href={`/booking/${tent.id}`}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-surface-low px-4 py-2 text-xs font-bold text-secondary transition-colors hover:bg-primary hover:text-white"
          >
            Sewa
            <MaterialIcon name="arrow_forward" className="text-[15px]" />
          </Link>
        </div>
      </div>
    </article>
  );
}
