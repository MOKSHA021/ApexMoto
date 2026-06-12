import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import MobileBottomNav from "@/components/MobileBottomNav";
import ScrollReveal from "@/components/ScrollReveal";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "ApexMoto | Premium Indian Motorcycle Intelligence",
  description: "Aggregated real-time pricing, historical spec upgrades, and garage analytics for high-performance Indian motorcycles (>= ₹1.25 Lakhs ex-showroom).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.className} antialiased bg-[#050505] text-zinc-50`}
      >
        <Providers>
          {children}
          <MobileBottomNav />
          <ScrollReveal />
        </Providers>
      </body>
    </html>
  );
}
