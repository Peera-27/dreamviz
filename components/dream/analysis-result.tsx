"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { EmotionBars } from "@/components/dream/emotion-bars";
import { StressGauge } from "@/components/dream/stress-gauge";
import { SymbolList } from "@/components/dream/symbol-list";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MOOD_META } from "@/lib/dream/mood";
import { fadeUpItem, popItem, staggerContainer } from "@/lib/motion";
import { MOOD_LABELS, type DreamAnalysis } from "@/lib/schemas/dream";

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: ReactNode;
}) {
  return (
    <motion.section variants={fadeUpItem}>
      {/**
       * หัวข้อย่อยเคยเป็นตัวเล็ก 0.7rem + tracking กว้าง + uppercase
       * ซึ่งกับข้อความไทยคือเล็กจนอ่านยากโดยไม่ได้อะไรกลับมาเลย
       * uppercase ไม่มีผลกับอักษรไทย ส่วน tracking ก็แค่ถ่างสระออกจากพยัญชนะ
       */}
      <h3 className="text-ink-muted mb-3 flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden>{icon}</span>
        {title}
      </h3>
      {children}
    </motion.section>
  );
}

export interface AnalysisResultProps {
  analysis: DreamAnalysis;
  /** ปุ่มท้ายการ์ด ปล่อยให้หน้าที่เรียกใช้เป็นคนกำหนด เพราะบันทึกใหม่กับดูย้อนหลังต้องการคนละปุ่ม */
  actions?: ReactNode;
}

/**
 * แสดงผลวิเคราะห์ให้ครบทุกฟิลด์ที่ schema มี
 *
 * ก่อนหน้านี้หน้าเว็บโชว์แค่ insight กับ stressLevel ส่วน mood, emotions,
 * symbols, themes และ suggestion ที่โมเดลอุตส่าห์ตอบมาถูกทิ้งทั้งหมด
 * ทั้งที่ค่าโทเคนก็จ่ายไปแล้วและ localStorage ก็เก็บไว้ครบมาตลอด
 *
 * ฟิลด์กลุ่มหลังเป็นของใหม่ใน schema v2 บันทึกเก่าจึงมีค่าว่างได้
 * แต่ละส่วนจึงต้องหายไปเงียบๆ เมื่อไม่มีข้อมูล ไม่ใช่โชว์หัวข้อเปล่า
 */
export function AnalysisResult({ analysis, actions }: AnalysisResultProps) {
  const mood = analysis.mood;
  const moodMeta = mood ? MOOD_META[mood] : null;
  const reduced = useReducedMotion();

  return (
    /**
     * @container ทำให้ breakpoint ข้างในวัดจาก "ความกว้างของการ์ดใบนี้" ไม่ใช่ความกว้างจอ
     *
     * จำเป็นเพราะการ์ดใบเดียวกันถูกใช้สองที่ที่กว้างไม่เท่ากันเลย:
     * คอลัมน์ซ้ายของหน้า /analyze (กว้าง) กับในสมุดบันทึกคอลัมน์ขวา (แคบมาก)
     * ถ้าใช้ sm: ที่อิงความกว้างจอ พอเปิดบนจอใหญ่ หัวการ์ดในคอลัมน์แคบ
     * จะถูกสั่งให้เรียงเป็นแถวนอนทั้งที่ไม่มีที่พอ แล้วมาตรวัดก็ล้นออกนอกกรอบ
     */
    <Card tone="accent" padding="none" className="@container overflow-hidden">
      <div className="border-glass-line flex flex-col items-start gap-5 border-b p-5 @sm:flex-row @sm:items-center @sm:justify-between @sm:p-6">
        <div className="space-y-3">
          <h2 className="text-ink flex items-center gap-2 font-bold @sm:text-lg">
            <span aria-hidden>🔮</span> ผลการวิเคราะห์
          </h2>
          {moodMeta && mood && (
            <Badge tone={moodMeta.tone}>
              <span aria-hidden>{moodMeta.icon}</span>
              อารมณ์โดยรวม · {MOOD_LABELS[mood]}
            </Badge>
          )}
        </div>

        <StressGauge level={analysis.stressLevel} />
      </div>

      {/**
       * เนื้อหาทยอยขึ้นทีละส่วนแทนที่จะโผล่พร้อมกันทั้งการ์ด
       * ให้ความรู้สึกว่า AI กำลังค่อยๆ เล่าให้ฟัง ไม่ใช่ทิ้งกำแพงข้อความลงมาทีเดียว
       * และยังบังคับลำดับการอ่านไปในตัว: คำวิเคราะห์ก่อน แล้วค่อยลงรายละเอียด
       */}
      <motion.div
        variants={staggerContainer(0.09, 0.15)}
        initial={reduced ? false : "hidden"}
        animate="show"
        className="space-y-6 p-5 @sm:space-y-7 @sm:p-6"
      >
        {/* เนื้อความหลักที่ผู้ใช้มาอ่านจริงๆ จึงเป็นข้อความที่ใหญ่ที่สุดในการ์ด */}
        <motion.p
          variants={fadeUpItem}
          className="text-ink text-[0.975rem] leading-loose @sm:text-lg"
        >
          {analysis.insight}
        </motion.p>

        {analysis.themes.length > 0 && (
          <Section title="แก่นของความฝัน" icon="🧵">
            {/* ชิปแต่ละอันเด้งขึ้นมาทีละใบ ซ้อนจังหวะอยู่ในสเต็ปของ Section อีกที */}
            <motion.ul
              variants={staggerContainer(0.05)}
              initial={reduced ? false : "hidden"}
              animate="show"
              className="flex flex-wrap gap-2"
            >
              {analysis.themes.map((theme) => (
                <motion.li key={theme} variants={popItem}>
                  <Badge tone="accent">{theme}</Badge>
                </motion.li>
              ))}
            </motion.ul>
          </Section>
        )}

        {analysis.emotions.length > 0 && (
          <Section title="อารมณ์ที่พบ" icon="💗">
            <EmotionBars emotions={analysis.emotions} />
          </Section>
        )}

        {analysis.symbols.length > 0 && (
          <Section title="สัญลักษณ์และความหมาย" icon="🗝️">
            <SymbolList symbols={analysis.symbols} />
          </Section>
        )}

        {analysis.suggestion && (
          <motion.div
            variants={fadeUpItem}
            className="border-calm/35 bg-calm/8 rounded-2xl border p-4 @sm:p-5"
          >
            <h3 className="text-calm mb-2 flex items-center gap-2 font-semibold">
              <span aria-hidden>🌱</span> ข้อแนะนำดูแลใจ
            </h3>
            <p className="text-ink text-[0.95rem] leading-loose">
              {analysis.suggestion}
            </p>
          </motion.div>
        )}

        {actions && (
          <motion.div
            variants={fadeUpItem}
            className="border-glass-line flex flex-wrap justify-end gap-2 border-t pt-5"
          >
            {actions}
          </motion.div>
        )}
      </motion.div>
    </Card>
  );
}
