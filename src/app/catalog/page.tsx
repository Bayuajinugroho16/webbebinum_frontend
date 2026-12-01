import type { Metadata } from "next";
import { CatalogScreen } from "@/components/storefront/CatalogScreen";

export const metadata: Metadata = {
  title: "Katalog Perlengkapan Camping",
};

export default function CatalogPage() {
  return <CatalogScreen />;
}
