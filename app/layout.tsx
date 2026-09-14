import type { Metadata } from "next";
import { Noto_Sans_Thai_Looped } from "next/font/google";
import { AuroraBackground } from "@/components/layout/aurora-background";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PageTransition } from "@/components/layout/page-transition";
import "./globals.css";

const notoThaiLooped = Noto_Sans_Thai_Looped({
  variable: "--font-noto-thai-looped",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DreamViz AI — วิเคราะห์ความฝันด้วย AI",
    template: "%s · DreamViz AI",
  },
  description:
    "บันทึกและวิเคราะห์ความฝันด้วยปัญญาประดิษฐ์ เพื่อสะท้อนอารมณ์และระดับความเครียด จัดทำเพื่อการศึกษา",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={notoThaiLooped.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <AuroraBackground />

        {/* ทางลัดสำหรับคนที่ใช้คีย์บอร์ด จะได้ไม่ต้องไล่ผ่านเมนูทุกครั้งที่เปลี่ยนหน้า */}
        <a
          href="#main"
          className="bg-accent text-accent-ink sr-only rounded-xl px-4 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60]"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>

        <Navbar />
        <div id="main" className="flex-1">
          <PageTransition>{children}</PageTransition>
        </div>
        <Footer />
      </body>
    </html>
  );
}
