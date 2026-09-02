"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { popItem, staggerContainer } from "@/lib/motion";
import { DREAM_TEXT_MAX, DREAM_TEXT_MIN } from "@/lib/schemas/dream";
import { cn } from "@/lib/utils/cn";

/** ตัวช่วยสำหรับคนที่ตื่นมาแล้วจำได้เป็นเสี่ยงๆ ไม่รู้จะเริ่มเล่ายังไง */
const STARTERS = [
  "ในฝันฉันอยู่ที่…",
  "มีคนที่ฉันรู้จักอยู่ด้วย คือ…",
  "ความรู้สึกตอนตื่นมาคือ…",
];

/**
 * แท่งคลื่นเสียงตอนกำลังอัด
 *
 * ดีกว่าไอคอนหยุดนิ่งตรงที่มันบอกว่า "ไมค์ทำงานอยู่จริง" ไม่ใช่แค่ปุ่มเปลี่ยนสี
 * ซึ่งเป็นความกังวลอันดับแรกของคนกดอัดเสียง
 *
 * เป็น CSS animation ล้วน ไม่ได้อ่านระดับเสียงจริงจากไมค์
 * การต่อ AnalyserNode เข้ามาเพื่อความสมจริงไม่คุ้มกับความซับซ้อนที่เพิ่ม
 */
function VoiceBars() {
  return (
    <span aria-hidden className="flex h-4 items-center gap-[3px]">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="voice-bar bg-alert h-full w-[3px] rounded-full"
          style={{ animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  );
}

export interface DreamComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export function DreamComposer({
  value,
  onChange,
  onSubmit,
  loading,
}: DreamComposerProps) {
  const inputId = useId();
  const hintId = useId();
  const reduced = useReducedMotion();

  const { supported, recording, toggle } = useSpeechRecognition({
    onTranscript: onChange,
    getBaseText: () => value,
  });

  const length = value.trim().length;
  const tooShort = length > 0 && length < DREAM_TEXT_MIN;
  const tooLong = length > DREAM_TEXT_MAX;
  const canSubmit = !loading && length >= DREAM_TEXT_MIN && !tooLong;

  /**
   * จงใจไม่เปลี่ยนสีขอบการ์ดตอนอัดเสียง — glass-strong ตั้งขอบด้วย shorthand
   * และถูก emit หลังคลาสสี คลาสอย่าง border-alert/40 ที่ส่งเข้ามาจึงไม่มีผล
   * สถานะกำลังอัดสื่อผ่านช่องกรอก ปุ่มไมค์ที่กระเพื่อม และ aria-live อยู่แล้ว
   */
  return (
    <Card tone="raised">
      <label htmlFor={inputId} className="text-ink block font-semibold">
        เล่าความฝันของคุณ
      </label>
      <p id={hintId} className="text-ink-muted mt-1 text-sm">
        เขียนเท่าที่จำได้ ไม่ต้องเรียบเรียงให้สวย รายละเอียดเล็กๆ ก็มีความหมาย
      </p>

      <textarea
        id={inputId}
        aria-describedby={hintId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          recording ? "กำลังฟังคุณอยู่… พูดได้เลย" : "เมื่อคืนฉันฝันว่า…"
        }
        className={cn(
          "custom-scrollbar mt-4 h-44 w-full resize-none rounded-2xl border p-4 text-[1.05rem] leading-loose",
          // เรืองแสงตอนโฟกัส บอกชัดว่าตอนนี้พิมพ์ลงช่องนี้อยู่ ไม่ใช่แค่ขอบเปลี่ยนสีจางๆ
          "transition-[border-color,box-shadow,background-color] duration-300 outline-none",
          recording
            ? "border-alert/50 bg-alert/5 text-ink placeholder:text-alert/60 shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-alert)_14%,transparent)]"
            : "border-glass-line bg-glass text-ink placeholder:text-ink-subtle focus:border-accent/60 focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_16%,transparent)]",
        )}
      />

      {/* ปุ่มลัดเติมประโยคเปิด แสดงเฉพาะตอนช่องยังว่าง จะได้ไม่ไปรบกวนคนที่เขียนอยู่แล้ว */}
      <AnimatePresence>
        {value.length === 0 && (
          <motion.ul
            variants={staggerContainer(0.06)}
            initial={reduced ? false : "hidden"}
            animate="show"
            exit={{ opacity: 0, y: -6 }}
            className="mt-3 flex flex-wrap gap-2"
          >
            {STARTERS.map((starter) => (
              <motion.li key={starter} variants={popItem}>
                <motion.button
                  type="button"
                  onClick={() => onChange(starter)}
                  whileHover={reduced ? undefined : { y: -2 }}
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  className="border-glass-line bg-glass text-ink-muted hover:text-ink hover:border-glass-line-strong min-h-9 rounded-full border px-4 py-2 text-sm transition-colors"
                >
                  {starter}
                </motion.button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="border-glass-line mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="flex items-center gap-2">
          {supported && (
            <Button
              variant={recording ? "danger" : "secondary"}
              size="sm"
              shape="pill"
              onClick={toggle}
              aria-pressed={recording}
              className={cn(recording && "bg-alert/10 recording-halo")}
            >
              {recording ? <VoiceBars /> : <span aria-hidden>🎙️</span>}
              {recording ? "หยุดอัดเสียง" : "พูดแทนพิมพ์"}
            </Button>
          )}

          {/* ผู้ใช้โปรแกรมอ่านหน้าจอต้องรู้ว่าไมค์เปิดอยู่ ไม่ใช่เห็นแค่สีปุ่มเปลี่ยน */}
          <span aria-live="polite" className="sr-only">
            {recording ? "กำลังบันทึกเสียง" : ""}
          </span>

          <span
            className={cn(
              "text-sm tabular-nums",
              tooLong ? "text-alert font-medium" : "text-ink-subtle",
            )}
          >
            {length.toLocaleString("th-TH")} /{" "}
            {DREAM_TEXT_MAX.toLocaleString("th-TH")}
          </span>
        </div>

        <Button size="md" onClick={onSubmit} disabled={!canSubmit}>
          {loading ? (
            <>
              <span
                aria-hidden
                className="border-accent-ink/40 border-t-accent-ink h-3.5 w-3.5 animate-spin rounded-full border-2"
              />
              กำลังวิเคราะห์…
            </>
          ) : (
            <>
              <span aria-hidden>✦</span> วิเคราะห์ความฝัน
            </>
          )}
        </Button>
      </div>

      {/**
       * บอกเหตุผลที่ปุ่มยังกดไม่ได้ ตรงจุดที่ผู้ใช้กำลังมองอยู่
       * ปุ่มจางๆ เฉยๆ ไม่ได้บอกว่าต้องทำอะไรเพิ่ม
       */}
      {(tooShort || tooLong) && (
        <p className="text-caution mt-3 text-sm">
          {tooShort
            ? `เล่าเพิ่มอีกนิดนะ อย่างน้อย ${DREAM_TEXT_MIN} ตัวอักษร`
            : `ยาวเกินไป ตัดออกอีก ${(length - DREAM_TEXT_MAX).toLocaleString("th-TH")} ตัวอักษร`}
        </p>
      )}
    </Card>
  );
}
