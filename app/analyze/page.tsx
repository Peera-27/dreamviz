"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { AnalysisResult } from "@/components/dream/analysis-result";
import { DreamComposer } from "@/components/dream/dream-composer";
import { HistoryActions } from "@/components/dream/history-actions";
import { HistoryList } from "@/components/dream/history-list";
import { MoodBreakdown } from "@/components/dream/mood-breakdown";
import { StressTrend } from "@/components/dream/stress-trend";
import { SupportNotice } from "@/components/dream/support-notice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat } from "@/components/ui/stat";
import { useDreamHistory } from "@/hooks/use-dream-history";
import { MOOD_META } from "@/lib/dream/mood";
import { EASE_OUT } from "@/lib/motion";
import { dailyStressSeries, moodBreakdown } from "@/lib/dream/stats";
import { stressTone } from "@/lib/dream/stress";
import {
  DreamAnalysisSchema,
  MOOD_LABELS,
  type DreamAnalysis,
  type Mood,
} from "@/lib/schemas/dream";

export default function AnalyzePage() {
  const [dream, setDream] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DreamAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  /**
   * ข้อความยืนยันหลังบันทึก — เดิมกดแล้วผลวิเคราะห์หายไปเฉยๆ
   * ซึ่งกำกวมมากว่าบันทึกสำเร็จหรือกดพลาดจนหายไป
   * โดยเฉพาะบนมือถือที่สมุดบันทึกอยู่ล่างสุด มองไม่เห็นว่ามีรายการเพิ่มขึ้น
   */
  const [saved, setSaved] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const {
    entries,
    average,
    showSupport,
    add: addEntry,
    remove: removeEntry,
    clear: clearAll,
    exportJson,
    importJson,
  } = useDreamHistory();

  const series = useMemo(() => dailyStressSeries(entries, 14), [entries]);
  const moods = useMemo(() => moodBreakdown(entries), [entries]);

  const topMood = useMemo(() => {
    const ranked = Object.entries(moods).sort((a, b) => b[1] - a[1]);
    return ranked.length > 0 ? (ranked[0][0] as Mood) : null;
  }, [moods]);

  const analyzeDream = async () => {
    if (!dream.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dreamText: dream }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "วิเคราะห์ความฝันไม่สำเร็จ ลองใหม่อีกครั้ง");
        return;
      }

      // ตรวจผลลัพธ์ด้วย schema เดียวกับที่ใช้เก็บลงเครื่อง
      // ถ้า API เปลี่ยนรูปแบบเมื่อไหร่ จะรู้ตรงนี้ ไม่ใช่ไปพังตอน render
      const parsed = DreamAnalysisSchema.safeParse(data);
      if (!parsed.success) {
        setError("ผลวิเคราะห์ที่ได้กลับมาไม่อยู่ในรูปแบบที่รองรับ");
        return;
      }

      setResult(parsed.data);
      // ผลลัพธ์โผล่ใต้กล่องเขียนซึ่งอาจอยู่พ้นจอไปแล้ว พาสายตาลงไปหาให้เลย
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "nearest",
        }),
      );
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งนะ");
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = () => {
    if (!result) return;
    addEntry({ dreamText: dream, analysis: result });
    setResult(null);
    setDream("");
    setSaved(true);
  };

  /**
   * เก็บข้อความยืนยันตอนผู้ใช้เริ่มพิมพ์ความฝันถัดไป
   * ใช้จังหวะนี้แทนตั้งเวลาให้หายเอง เพราะการอ่านทันหรือไม่ขึ้นกับแต่ละคน
   * ไม่ควรให้ข้อความหายไปก่อนที่เจ้าตัวจะได้เห็น
   */
  const handleDreamChange = (value: string) => {
    setDream(value);
    if (saved) setSaved(false);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <p className="text-ink-subtle text-sm font-semibold tracking-[0.2em] uppercase">
          Dream Journal
        </p>
        <h1 className="text-ink mt-2 text-3xl font-bold sm:text-4xl">
          วิเคราะห์<span className="text-aurora">ความฝัน</span>
        </h1>
        <p className="text-ink-muted mt-2 max-w-2xl leading-relaxed">
          เล่าสิ่งที่ฝันเมื่อคืนด้วยการพิมพ์หรือพูด
          แล้วดูว่ามันสะท้อนอารมณ์อะไรของคุณอยู่
        </p>
      </header>

      {/* แถบสถิติขึ้นเมื่อมีบันทึกแล้วเท่านั้น ตัวเลขศูนย์เรียงกันสามช่องไม่ได้บอกอะไรใคร */}
      {entries.length > 0 && (
        <Card className="mb-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
          <Stat
            label="ความเครียดเฉลี่ย"
            value={average ?? "—"}
            unit="/10"
            tone={average === null ? "neutral" : stressTone(average)}
          />
          <Stat label="บันทึกทั้งหมด" value={entries.length} unit="ครั้ง" />
          <div className="col-span-2 sm:col-span-1">
            <Stat
              label="อารมณ์ที่พบบ่อย"
              value={
                topMood
                  ? `${MOOD_META[topMood].icon} ${MOOD_LABELS[topMood]}`
                  : "—"
              }
              tone={topMood ? MOOD_META[topMood].tone : "neutral"}
            />
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* --- ซ้าย: กล่องเล่าความฝันและผลลัพธ์ --- */}
        <div className="space-y-6 lg:col-span-2">
          {showSupport && <SupportNotice />}

          <DreamComposer
            value={dream}
            onChange={handleDreamChange}
            onSubmit={analyzeDream}
            loading={loading}
          />

          <AnimatePresence>
            {saved && (
              <motion.p
                role="status"
                initial={reduced ? false : { opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className="border-calm/40 bg-calm/12 text-calm rounded-card flex items-center gap-3 border px-5 py-4 font-medium"
              >
                {/* เครื่องหมายถูกวาดตัวเองทีละเส้น อ่านได้ว่า "เพิ่งเสร็จเดี๋ยวนี้" ไม่ใช่ไอคอนที่อยู่มาก่อนแล้ว */}
                <motion.svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="h-5 w-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M4 12.5 L9.5 18 L20 6.5"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.15, ease: EASE_OUT }}
                  />
                </motion.svg>
                บันทึกลงสมุดแล้ว ดูย้อนหลังได้ในสมุดบันทึก
              </motion.p>
            )}
          </AnimatePresence>

          <div ref={resultRef} className="scroll-mt-24 space-y-6">
            <AnimatePresence>
              {error && (
                <motion.div
                  role="alert"
                  /* สั่นซ้ายขวาเบาๆ ครั้งเดียว บอกว่ามีอะไรผิดพลาดโดยไม่ต้องอ่านให้จบก่อน */
                  initial={
                    reduced ? false : { opacity: 0, x: [0, -8, 8, -5, 5, 0] }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="border-alert/40 bg-alert/10 text-alert rounded-card border p-4 text-sm"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {loading && (
              <Card aria-hidden>
                {/**
                 * โครงร่างจำลองหน้าตาของผลจริงไว้ล่วงหน้า: หัวข้อ → ย่อหน้า → ป้าย
                 * พอผลมาถึงจึงไม่มีการกระโดดของ layout เพราะที่ทางถูกจองไว้แล้ว
                 */}
                <div className="flex items-center justify-between gap-4">
                  <Skeleton className="h-6 w-44" />
                  <Skeleton className="h-14 w-24 rounded-2xl" />
                </div>
                <div className="mt-6 space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-4/6" />
                </div>
                <div className="mt-6 flex gap-2">
                  <Skeleton pill className="h-7 w-24" />
                  <Skeleton pill className="h-7 w-20" />
                  <Skeleton pill className="h-7 w-16" />
                </div>
                <div className="mt-6 space-y-3">
                  <Skeleton className="h-2.5 w-full rounded-full" />
                  <Skeleton className="h-2.5 w-4/5 rounded-full" />
                </div>
              </Card>
            )}

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                  <AnalysisResult
                    analysis={result}
                    actions={
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setResult(null)}
                        >
                          ทิ้งผลนี้
                        </Button>
                        <Button size="sm" onClick={saveToHistory}>
                          <span aria-hidden>💾</span> บันทึกลงสมุด
                        </Button>
                      </>
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* --- ขวา: ภาพรวมและสมุดบันทึกย้อนหลัง --- */}
        <div className="space-y-6 lg:col-span-1">
          {entries.length > 0 && (
            <Card className="space-y-6">
              <StressTrend series={series} />
              <MoodBreakdown counts={moods} />
            </Card>
          )}

          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-ink flex items-center gap-2 text-lg font-bold">
                <span aria-hidden>📚</span> สมุดบันทึก
              </h2>
              {entries.length > 0 && (
                <span className="text-ink-subtle text-sm tabular-nums">
                  {entries.length} รายการ
                </span>
              )}
            </div>

            <HistoryActions
              count={entries.length}
              exportJson={exportJson}
              importJson={importJson}
              onClear={clearAll}
            />

            <div className="custom-scrollbar max-h-[75vh] overflow-y-auto pr-1">
              <HistoryList entries={entries} onRemove={removeEntry} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
