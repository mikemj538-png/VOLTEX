import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VOLTEX — Architectural Fashion & Custom Atelier",
    template: "%s — VOLTEX",
  },
  description:
    "A considered edit of architectural streetwear, outerwear and custom garment commissions.",
  applicationName: "VOLTEX",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://voltex.com"),
  openGraph: {
    title: "VOLTEX — Architectural Fashion & Custom Atelier",
    description: "A considered edit of architectural streetwear and custom commissions.",
    siteName: "VOLTEX",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-[#080808] font-sans text-zinc-100 antialiased selection:bg-zinc-100 selection:text-[#080808]">
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <main className="min-h-[75vh]">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
