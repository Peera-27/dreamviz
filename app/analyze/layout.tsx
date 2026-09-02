import type { Metadata } from "next";

/**
 * หน้า /analyze เป็น client component จึง export metadata เองไม่ได้
 * เลยยก metadata มาไว้ที่ layout ของเส้นทางนี้แทน
 */
export const metadata: Metadata = {
  title: "วิเคราะห์ความฝัน",
  description:
    "เล่าความฝันด้วยการพิมพ์หรือพูด แล้วให้ AI ช่วยตีความพร้อมประเมินระดับความเครียด",
};

export default function AnalyzeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
