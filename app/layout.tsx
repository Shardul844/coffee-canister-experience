import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Canister — Artisan Coffee Vessel",
  description:
    "A hand-finished walnut, glass and ceramic coffee canister. Crafted slowly, for people who notice.",
  metadataBase: new URL("https://example.com"),
  openGraph: {
    title: "The Canister — Artisan Coffee Vessel",
    description: "Crafted slowly, for people who notice.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-canvas font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
