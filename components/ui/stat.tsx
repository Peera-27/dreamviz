"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useCountUp } from "@/hooks/use-count-up";
import type { BadgeTone } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

const VALUE_TONES: Record<BadgeTone, string> = {
  neutral: "text-ink",
  accent: "text-accent-soft",
  calm: "text-calm",
  caution: "text-caution",
  alert: "text-alert",
};

export interface StatProps {
  label: string;
  value: string | number;
  unit?: string;
  tone?: BadgeTone;
  /** แถวล่างสุด ใช้ใส่กราฟเส้นเล็กหรือคำอธิบายสั้นๆ */
  footer?: ReactNode;
}

export function Stat({
  label,
  value,
  unit,
  tone = "neutral",
  footer,
}: StatProps) {
  /**
   * ค่าที่เป็นตัวเลขให้ไต่ขึ้น ส่วนค่าที่เป็นข้อความ (เช่น "🌊 สงบ") แสดงตรงๆ
   *
   * hook ถูกเรียกทุกรอบเสมอไม่ว่าจะใช้ผลหรือไม่ เพราะกฎของ hooks ห้ามเรียกแบบมีเงื่อนไข
   * ทศนิยมหนึ่งตำแหน่งเมื่อค่าจริงมีทศนิยม (ค่าเฉลี่ยความเครียด) ไม่งั้นปัดเป็นจำนวนเต็ม
   */
  const numeric = typeof value === "number" ? value : 0;
  const count = useCountUp(numeric, {
    decimals: Number.isInteger(numeric) ? 0 : 1,
  });

  return (
    <div>
      {/**
       * ป้ายเป็นภาษาไทย จึงไม่ใส่ uppercase (ไทยไม่มีตัวพิมพ์ใหญ่ คลาสนี้เลยไม่ทำอะไรเลย)
       * และไม่ใส่ tracking กว้างๆ เพราะการถ่างช่องไฟทำให้สระกับวรรณยุกต์
       * ดูหลุดออกจากพยัญชนะที่มันเกาะอยู่ อ่านยากขึ้นแทนที่จะดูโปร่ง
       */}
      <p className="text-ink-subtle text-sm font-medium">{label}</p>
      <p className={cn("mt-1 text-3xl font-bold", VALUE_TONES[tone])}>
        {typeof value === "number" ? <motion.span>{count}</motion.span> : value}
        {unit && (
          <span className="text-ink-subtle ml-1 text-sm font-medium">
            {unit}
          </span>
        )}
      </p>
      {footer && <div className="mt-2">{footer}</div>}
    </div>
  );
}
