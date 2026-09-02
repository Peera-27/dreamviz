import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DreamViz AI",
  description: "AI วิเคราะห์ความฝันเพื่อสะท้อนสุขภาพจิต",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 text-slate-800 antialiased`}
      >
        {/* Navbar */}
        <header className="border-b border-white/10 bg-[#0f1115]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text font-bold text-transparent">
              DreamViz AI
            </span>
            <nav className="flex gap-6 text-sm text-white">
              <Link href="/">Home</Link>
              <Link href="/analyze">Analyze</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
            </nav>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
