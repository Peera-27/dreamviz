"use client";

import { motion, useReducedMotion } from "framer-motion";
import { JournalIcon } from "@/components/dream/journal-icon";
import { MOOD_META } from "@/lib/dream/mood";
import { EASE_OUT, slideInItem, staggerContainer } from "@/lib/motion";
import { MOOD_LABELS, MOODS } from "@/lib/schemas/dream";

/**
 * อารมณ์ที่พบบ่อยในบันทึกทั้งหมด
 *
 * แท่งทุกอันสีเดียวกันโดยตั้งใจ ความยาวคือจำนวนครั้งอยู่แล้ว
 * ถ้าไล่สีตามความยาวด้วยจะเป็นการเข้ารหัสข้อมูลเดิมซ้ำสองช่อง
 * และทำให้ดูเหมือนว่าอารมณ์ที่สีเข้มกว่า "แย่กว่า" ซึ่งไม่จริง
 * ตัวตนของแต่ละแถวมาจากอีโมจิกับชื่อ ไม่ได้มาจากสี
 *
 * ตัวเลขติดไว้ท้ายแถวทุกแถว เพราะมีแค่ไม่กี่แถวและอยู่คนละบรรทัดกัน
 * ไม่ได้เบียดกันเหมือนป้ายบนกราฟเส้น
 */
export function MoodBreakdown({ counts }: { counts: Record<string, number> }) {
  const reduced = useReducedMotion();

  const rows = MOODS.map((mood) => ({ mood, count: counts[mood] ?? 0 }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  if (rows.length === 0) return null;

  const max = Math.max(...rows.map((r) => r.count));

  return (
    <figure className="m-0">
      <figcaption className="text-ink mb-3 text-sm font-semibold">
        อารมณ์ที่พบบ่อย
      </figcaption>

      <motion.ul
        variants={staggerContainer(0.07)}
        initial={reduced ? false : "hidden"}
        animate="show"
        className="space-y-2.5"
      >
        {rows.map(({ mood, count }, index) => (
          <motion.li
            key={mood}
            variants={slideInItem}
            className="flex items-center gap-3"
          >
            <span className="text-ink-muted flex w-24 shrink-0 items-center gap-1.5 text-sm">
              <JournalIcon
                name={MOOD_META[mood].icon}
                className="h-4 w-4 shrink-0"
              />
              {MOOD_LABELS[mood]}
            </span>

            <div className="bg-glass-line-strong h-2.5 flex-1 overflow-hidden rounded-full">
              <motion.div
                className="bg-accent h-full rounded-full"
                initial={reduced ? false : { width: 0 }}
                animate={{ width: `${(count / max) * 100}%` }}
                transition={{
                  duration: 0.7,
                  delay: 0.15 + index * 0.07,
                  ease: EASE_OUT,
                }}
              />
            </div>

            <span className="text-ink-subtle w-7 shrink-0 text-right text-sm tabular-nums">
              {count}
            </span>
          </motion.li>
        ))}
      </motion.ul>
    </figure>
  );
}
