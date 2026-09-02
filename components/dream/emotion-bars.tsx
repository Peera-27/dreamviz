"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT, fadeUpItem, staggerContainer } from "@/lib/motion";
import type { DreamAnalysis } from "@/lib/schemas/dream";

type Emotion = DreamAnalysis["emotions"][number];

/**
 * อารมณ์เด่นพร้อมความเข้ม 0–1 ที่โมเดลให้มา
 *
 * เรียงจากเข้มไปเบา เพราะสิ่งที่ผู้ใช้อยากรู้คือ "อารมณ์ไหนแรงที่สุด"
 * ไม่ใช่ลำดับที่โมเดลบังเอิญพ่นออกมา
 *
 * แถบไล่เฉดตามแกนแสงเหนือทั้งชุด ไม่ได้ให้สีต่างกันรายอารมณ์
 * เพราะสีต่างกันจะสื่อว่า "อารมณ์นี้แย่กว่าอันนั้น" ซึ่งเราไม่ได้ตัดสินแบบนั้น
 */
export function EmotionBars({ emotions }: { emotions: Emotion[] }) {
  const reduced = useReducedMotion();
  if (emotions.length === 0) return null;

  const sorted = [...emotions].sort((a, b) => b.intensity - a.intensity);

  return (
    /* ชื่ออารมณ์โผล่ทีละแถว แล้วแถบค่อยยืดตามทีหลัง จึงอ่านชื่อทันก่อนที่ตาจะไปตามความยาว */
    <motion.ul
      variants={staggerContainer(0.08)}
      initial={reduced ? false : "hidden"}
      animate="show"
      className="space-y-3"
    >
      {sorted.map((emotion, index) => {
        const percent = Math.round(emotion.intensity * 100);

        return (
          <motion.li key={`${emotion.name}-${index}`} variants={fadeUpItem}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-ink font-medium">{emotion.name}</span>
              <span className="text-ink-muted text-sm tabular-nums">
                {percent}%
              </span>
            </div>
            <div
              /* แถบหนาขึ้นจาก 2 เป็น 2.5 เพื่อให้เห็นความต่างของความยาวได้ชัดขึ้น */
              className="bg-glass-line-strong h-2.5 overflow-hidden rounded-full"
              role="meter"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`ความเข้มของอารมณ์${emotion.name}`}
            >
              <motion.div
                className="from-aurora-2 via-accent to-aurora-3 h-full rounded-full bg-gradient-to-r"
                initial={reduced ? false : { width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{
                  duration: 0.8,
                  delay: 0.15 + index * 0.08,
                  ease: EASE_OUT,
                }}
              />
            </div>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
