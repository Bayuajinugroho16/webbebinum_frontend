import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Tendaku BWI | Sewa Perlengkapan Camping",
    template: "%s | Tendaku BWI",
  },
  description: "Sewa tenda dan perlengkapan camping di Banyuwangi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
