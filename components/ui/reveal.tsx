"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  /** หน่วงเป็นวินาที ใช้ไล่ลำดับการ์ดในกริดให้โผล่ทีละใบ */
  delay?: number;
  className?: string;
}

/**
 * ค่อยๆ ลอยขึ้นตอนเลื่อนมาถึง ใช้กับบล็อกเนื้อหาที่อยู่ต่ำกว่าหน้าจอแรก
 *
 * once: true สำคัญ — ถ้าเล่นซ้ำทุกครั้งที่เลื่อนผ่าน เนื้อหาจะกระพริบกวนสายตา
 * amount: 0.2 คือให้เริ่มเล่นเมื่อเห็นบล็อกแล้วราวหนึ่งในห้า ไม่ต้องรอทั้งก้อนเข้าจอ
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
