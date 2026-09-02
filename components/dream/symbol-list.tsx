"use client";

import { motion, useReducedMotion } from "framer-motion";
import { slideInItem, staggerContainer } from "@/lib/motion";
import type { DreamAnalysis } from "@/lib/schemas/dream";

type Symbol = DreamAnalysis["symbols"][number];

/**
 * สัญลักษณ์ในความฝันพร้อมความหมาย
 *
 * ใช้ <dl> เพราะโครงสร้างมันคือ "คำ → ความหมาย" ตรงๆ
 * โปรแกรมอ่านหน้าจอจะประกาศให้เองว่าอันไหนเป็นคำ อันไหนเป็นคำอธิบาย
 * ซึ่ง <div> ซ้อนกันทำไม่ได้
 *
 * แต่ละใบเลื่อนเข้ามาจากซ้ายทีละใบ เพราะมันคือรายการที่ต้องอ่านไล่ลงมา
 * ทิศทางของแอนิเมชันเลยช่วยบอกลำดับการอ่านไปด้วย
 */
export function SymbolList({ symbols }: { symbols: Symbol[] }) {
  const reduced = useReducedMotion();
  if (symbols.length === 0) return null;

  return (
    <motion.dl
      variants={staggerContainer(0.08)}
      initial={reduced ? false : "hidden"}
      animate="show"
      className="space-y-2.5"
    >
      {symbols.map((item, index) => (
        <motion.div
          key={`${item.symbol}-${index}`}
          variants={slideInItem}
          whileHover={reduced ? undefined : { x: 4 }}
          transition={{ duration: 0.2 }}
          className="border-glass-line bg-glass rounded-2xl border p-4"
        >
          <dt className="text-accent-soft flex items-center gap-2 font-semibold">
            <span aria-hidden className="opacity-70">
              ◆
            </span>
            {item.symbol}
          </dt>
          <dd className="text-ink-muted mt-1.5 text-[0.95rem] leading-loose">
            {item.meaning}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}
