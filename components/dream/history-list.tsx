"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { AnalysisResult } from "@/components/dream/analysis-result";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatThaiDateTime } from "@/lib/dream/format";
import { MOOD_META } from "@/lib/dream/mood";
import { STRESS_TONE_LABEL, stressTone } from "@/lib/dream/stress";
import { EASE_OUT } from "@/lib/motion";
import { MOOD_LABELS, type DreamEntry } from "@/lib/schemas/dream";
import { cn } from "@/lib/utils/cn";

export interface HistoryListProps {
  entries: DreamEntry[];
  onRemove: (id: string) => void;
}

/**
 * สมุดบันทึกย้อนหลัง
 *
 * เดิมการ์ดประวัติแสดงแค่ insight ย่อๆ ทั้งที่ในเครื่องเก็บผลวิเคราะห์ไว้ครบ
 * ตอนนี้กดที่การ์ดแล้วกางออกมาเป็นผลเต็มชุดเดียวกับตอนเพิ่งวิเคราะห์เสร็จ
 * ใช้คอมโพเนนต์ตัวเดียวกันด้วย ผู้ใช้จึงไม่ต้องเรียนรู้หน้าตาสองแบบ
 */
export function HistoryList({ entries, onRemove }: HistoryListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduced = useReducedMotion();

  if (entries.length === 0) {
    return (
      <div className="border-glass-line text-ink-subtle rounded-card border border-dashed px-6 py-12 text-center">
        <p aria-hidden className="mb-3 text-3xl opacity-60">
          🌙
        </p>
        <p className="text-ink-muted font-medium">ยังไม่มีบันทึก</p>
        <p className="mt-1 text-sm">ลองวิเคราะห์ฝันแรกดูสิ</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {/**
       * AnimatePresence ทำให้บันทึกที่ถูกลบ "ยุบหายไป" แทนที่จะหายวับ
       * ส่วน layout="position" ทำให้ใบที่เหลือเลื่อนขึ้นมาแทนที่อย่างนุ่มนวล
       *
       * ใช้ "position" ไม่ใช่ layout เต็ม เพราะการ์ดใบที่กางอยู่มีแอนิเมชันความสูงของตัวเอง
       * ถ้าให้ layout คุมขนาดด้วย ทั้งสองจะแย่งกันคุมความสูงจนกระตุก
       */}
      <AnimatePresence initial={false}>
        {entries.map((entry) => {
          const open = openId === entry.id;
          const tone = stressTone(entry.analysis.stressLevel);
          const mood = entry.analysis.mood;

          return (
            <motion.li
              key={entry.id}
              layout="position"
              initial={reduced ? false : { opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.32, ease: EASE_OUT }}
            >
              <Card
                padding="none"
                className="hover:border-glass-line-strong transition-colors"
              >
                <div className="flex items-start gap-2 p-4">
                  {/**
                   * ทั้งหัวการ์ดเป็นปุ่มเดียว ไม่ใช่ลิงก์เล็กๆ ที่ต้องเล็ง
                   * aria-expanded บอกสถานะให้โปรแกรมอ่านหน้าจอเอง ไม่ต้องพึ่งลูกศรที่เห็นด้วยตา
                   */}
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : entry.id)}
                    aria-expanded={open}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-ink-subtle text-sm">
                        {formatThaiDateTime(entry.createdAt)}
                      </span>
                      <Badge tone={tone}>
                        {entry.analysis.stressLevel}/10 ·{" "}
                        {STRESS_TONE_LABEL[tone]}
                      </Badge>
                      {mood && (
                        <Badge tone="neutral">
                          <span aria-hidden>{MOOD_META[mood].icon}</span>
                          {MOOD_LABELS[mood]}
                        </Badge>
                      )}
                    </div>

                    {/**
                     * ย่อไว้แค่ตอนพับ พอกางออกก็ให้บรรทัดนี้ขยายเป็นข้อความเต็มเลย
                     * เดิมมีข้อความเต็มซ้ำอีกชุดในแผงที่กางออก ผู้ใช้จึงเห็นความฝันเดียวกันสองรอบติดกัน
                     *
                     * ตัวเอียงกับภาษาไทยอ่านยากกว่าตัวตรงชัดเจน
                     * จึงใช้ตัวตรงแล้วสื่อว่าเป็นคำพูดด้วยอัญประกาศแทน
                     */}
                    <p
                      className={cn(
                        "text-ink-muted text-[0.95rem] leading-loose",
                        !open && "line-clamp-2",
                      )}
                    >
                      “{entry.dreamText}”
                    </p>

                    <span className="text-accent-soft mt-2 inline-flex items-center gap-1 text-sm font-medium">
                      {open ? "ย่อกลับ" : "ดูผลวิเคราะห์เต็ม"}
                      {/* ลูกศรหมุนกลับหัวแทนที่จะสลับตัวอักษร ทำให้เห็นว่ามันคือปุ่มเดียวกันที่เปลี่ยนสถานะ */}
                      <motion.span
                        aria-hidden
                        animate={{ rotate: open ? 180 : 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className="inline-block"
                      >
                        ▾
                      </motion.span>
                    </span>
                  </button>

                  <motion.button
                    type="button"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`ลบบันทึกวันที่ ${formatThaiDateTime(entry.createdAt)}`}
                    whileHover={
                      reduced ? undefined : { scale: 1.15, rotate: 90 }
                    }
                    whileTap={reduced ? undefined : { scale: 0.9 }}
                    /* เป้าหมายสัมผัส 40px — ปุ่มเดิม p-2 กับไอคอนตัวเล็กได้แค่ราว 28px กดพลาดง่ายบนมือถือ */
                    className="text-ink-subtle hover:text-alert hover:bg-alert/10 grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors"
                  >
                    <span aria-hidden>✕</span>
                  </motion.button>
                </div>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <div className="border-glass-line border-t p-3">
                        <AnalysisResult analysis={entry.analysis} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
