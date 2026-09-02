"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCountUp } from "@/hooks/use-count-up";
import { STRESS_TONE_LABEL, stressTone } from "@/lib/dream/stress";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

const TONE_VAR = {
  calm: "var(--color-calm)",
  caution: "var(--color-caution)",
  alert: "var(--color-alert)",
} as const;

const RADIUS = 52;
const ARC_LENGTH = Math.PI * RADIUS;
const ARC = "M 8 60 A 52 52 0 0 1 112 60";

export interface StressGaugeProps {
  level: number;
  /** เล็กลงสำหรับที่แคบ เช่น การ์ดในคอลัมน์ข้าง */
  compact?: boolean;
}

/**
 * มาตรวัดความเครียดแบบครึ่งวงกลม
 *
 * ทำไมไม่ใช้แค่ตัวเลข: "7/10" ต้องอ่านแล้วคิดต่อว่ามันมากหรือน้อย
 * ส่วนส่วนโค้งที่ยาวขึ้นพร้อมสีที่เปลี่ยน รู้ได้ทันทีตั้งแต่ยังไม่ทันอ่านตัวเลข
 *
 * ตัวเลขกับคำอธิบายอยู่ "ใน" SVG ไม่ใช่ HTML ที่ซ้อนทับด้วย margin ติดลบ
 * เพราะแบบเดิมข้อความมีความกว้างของตัวเองที่ไม่ย่อตามส่วนโค้ง
 * พอไปอยู่ในการ์ดแคบๆ มันจึงล้นออกนอกกรอบแล้วโดน overflow-hidden ตัดหัวท้ายทิ้ง
 * อยู่ใน viewBox เดียวกันแบบนี้ ทุกชิ้นย่อ-ขยายพร้อมกันเสมอ ล้นไม่ได้
 */
export function StressGauge({ level, compact = false }: StressGaugeProps) {
  const reduced = useReducedMotion();
  const tone = stressTone(level);
  const color = TONE_VAR[tone];
  // ระดับ 1 ควรเห็นแถบสั้นๆ ไม่ใช่ว่างเปล่า จึงหารด้วย 10 ตรงๆ
  const ratio = Math.min(Math.max(level, 0), 10) / 10;

  // ตัวเลขต้องไต่ขึ้นพร้อมส่วนโค้ง ไม่ใช่เด้งเต็มค่าตั้งแต่เฟรมแรกแล้วรอส่วนโค้งตามมาทีหลัง
  const count = useCountUp(level, { durationSeconds: 1 });

  return (
    <svg
      viewBox="0 0 120 88"
      role="img"
      aria-label={`ระดับความเครียด ${level} จาก 10 อยู่ในเกณฑ์${STRESS_TONE_LABEL[tone]}`}
      /* shrink-0 กันไม่ให้ flex บีบจนส่วนโค้งเบี้ยว */
      className={cn("h-auto shrink-0", compact ? "w-24" : "w-32")}
    >
      {/* รางพื้นหลัง บอกว่าเต็มสเกลอยู่ตรงไหน ไม่งั้นแถบสีลอยเดี่ยวๆ ตีความไม่ได้ */}
      <path
        d={ARC}
        fill="none"
        stroke="var(--color-glass-line-strong)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <motion.path
        d={ARC}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={ARC_LENGTH}
        initial={reduced ? false : { strokeDashoffset: ARC_LENGTH }}
        animate={{ strokeDashoffset: ARC_LENGTH * (1 - ratio) }}
        transition={{ duration: 1, ease: EASE_OUT }}
      />

      <text
        x="60"
        y="57"
        textAnchor="middle"
        fontSize="30"
        fontWeight="700"
        fill={color}
      >
        {/* motion.tspan รับ MotionValue เป็นลูกได้ จึงเปลี่ยนตัวเลขโดยไม่ต้อง render ใหม่ทุกเฟรม */}
        <motion.tspan>{count}</motion.tspan>
        <tspan
          fontSize="13"
          fontWeight="500"
          fill="var(--color-ink-subtle)"
          dx="1"
        >
          /10
        </tspan>
      </text>

      <text
        x="60"
        y="79"
        textAnchor="middle"
        fontSize="9.5"
        fill="var(--color-ink-muted)"
      >
        ความเครียด · {STRESS_TONE_LABEL[tone]}
      </text>
    </svg>
  );
}
