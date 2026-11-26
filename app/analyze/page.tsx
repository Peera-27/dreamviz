"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnalysisResult } from "@/components/dream/analysis-result";
import { DreamComposer } from "@/components/dream/dream-composer";
import { HistoryActions } from "@/components/dream/history-actions";
import { HistoryList } from "@/components/dream/history-list";
import { MoodBreakdown } from "@/components/dream/mood-breakdown";
import { StressTrend } from "@/components/dream/stress-trend";
import { SupportNotice } from "@/components/dream/support-notice";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JournalIcon } from "@/components/dream/journal-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat } from "@/components/ui/stat";
import { useDreamHistory } from "@/hooks/use-dream-history";
import { MOOD_META } from "@/lib/dream/mood";
import { dailyStressSeries, moodBreakdown } from "@/lib/dream/stats";
import { stressTone } from "@/lib/dream/stress";
import {
  DreamAnalysisSchema,
  MOOD_LABELS,
  type DreamAnalysis,
  type Mood,
} from "@/lib/schemas/dream";

export default function AnalyzePage() {
  const [view, setView] = useState<"write" | "history" | "insights">("write");
  const [query, setQuery] = useState("");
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

  useEffect(() => {
    if (loading || (!result && !error)) return;
    const panel = resultRef.current;
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }, [loading, result, error, reduced]);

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
    if (loading || !dream.trim()) return;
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
        setError(
          typeof data?.error === "string"
            ? data.error
            : "วิเคราะห์ความฝันไม่สำเร็จ ลองใหม่อีกครั้ง",
        );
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
    setResult(null);
    setError(null);
    if (saved) setSaved(false);
  };

  const filteredEntries = entries.filter((entry) =>
    entry.dreamText
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <main className="lux-journal">
      <PageHero
        compact
        title="สมุดความฝัน"
        lead="เล่าความฝันเมื่อคืน แล้วให้ AI ช่วยอ่านสัญลักษณ์ อารมณ์ และระดับความเครียด"
        aside={
          <>
            ไม่ต้องสมัคร
            <br />
            บันทึกอยู่ในเบราว์เซอร์ของคุณ
          </>
        }
        video="/video/milkyway"
        image="/video/milkyway-poster.jpg"
        position="50% 40%"
      />
      <div className="journal-page">
        <nav className="journal-switcher" aria-label="มุมมองสมุดความฝัน">
          <div>
            {(
              [
                { id: "write", label: "เขียนความฝัน", icon: "pen" },
                { id: "history", label: "บันทึกของฉัน", icon: "book" },
                { id: "insights", label: "ภาพรวมอารมณ์", icon: "chart" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                disabled={loading}
                onClick={() => setView(item.id)}
              >
                <JournalIcon name={item.icon} />
                {item.label}
                {item.id === "history" && (
                  <span className="journal-count">{entries.length}</span>
                )}
              </button>
            ))}
          </div>
          <span className="journal-local">
            <JournalIcon name="lock" />
            บันทึกในเบราว์เซอร์นี้
          </span>
        </nav>
        {showSupport && (
          <div className="mb-6">
            <SupportNotice />
          </div>
        )}
        {view === "write" && (
          <div className="journal-writing-layout">
            <div className="min-w-0">
              {saved && (
                <div className="journal-saved" role="status">
                  <span>✓ บันทึกความฝันเรียบร้อยแล้ว</span>
                  <button type="button" onClick={() => setView("history")}>
                    เปิดสมุดบันทึก →
                  </button>
                </div>
              )}
              <Reveal>
                <DreamComposer
                  value={dream}
                  onChange={handleDreamChange}
                  onSubmit={analyzeDream}
                  loading={loading}
                />
              </Reveal>
              <div
                ref={resultRef}
                tabIndex={-1}
                aria-label="สถานะและผลวิเคราะห์ความฝัน"
                className="journal-result"
                aria-busy={loading}
              >
                {error && (
                  <div
                    role="alert"
                    className="border-alert/30 bg-alert/10 text-alert rounded-xl border p-5"
                  >
                    <p>{error}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-4"
                      onClick={analyzeDream}
                      disabled={loading}
                    >
                      ลองวิเคราะห์อีกครั้ง
                    </Button>
                  </div>
                )}
                {loading && (
                  <Card>
                    <p
                      role="status"
                      className="text-accent mb-5 flex items-center gap-3"
                    >
                      <JournalIcon name="spark" />
                      กำลังอ่านเรื่องราวในความฝันของคุณ…
                    </p>
                    <div aria-hidden="true" className="space-y-3">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </Card>
                )}
                {result && (
                  <section aria-label="ผลวิเคราะห์ความฝัน">
                    <div className="journal-result-title">
                      <JournalIcon name="spark" />
                      <h2>สิ่งที่ความฝันอาจกำลังบอกคุณ</h2>
                    </div>
                    <AnalysisResult
                      analysis={result}
                      actions={
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setResult(null)}
                          >
                            ปิดผลวิเคราะห์
                          </Button>
                          <Button size="sm" onClick={saveToHistory}>
                            <JournalIcon name="book" />
                            บันทึกลงสมุด
                          </Button>
                        </>
                      }
                    />
                  </section>
                )}
              </div>
            </div>
            <aside className="journal-companion" aria-label="คำแนะนำการเขียน">
              <Reveal delay={0.1}>
                <figure className="lux-figure journal-plate">
                  <div>
                    <Image
                      src="/archive/fuseli-hush.jpg"
                      alt="ภาพพิมพ์หญิงสาวหลับพิงแท่นหิน มีกามเทพบินอยู่เหนือศีรษะ"
                      width={1920}
                      height={1306}
                      sizes="(max-width: 767px) 100vw, 360px"
                    />
                  </div>
                  <figcaption>
                    Sleeping Woman with a Cupid, Henry Fuseli
                  </figcaption>
                </figure>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="journal-writing-tips">
                  <h2>เริ่มเล่าจากตรงไหนดี?</h2>
                  <ol>
                    <li>
                      <div>
                        <strong>คุณอยู่ที่ไหน</strong>
                        <p>สถานที่ คน หรือภาพที่จำได้ชัดที่สุด</p>
                      </div>
                    </li>
                    <li>
                      <div>
                        <strong>มีอะไรเกิดขึ้น</strong>
                        <p>เล่าตามที่นึกได้ ไม่ต้องเรียงลำดับ</p>
                      </div>
                    </li>
                    <li>
                      <div>
                        <strong>ตื่นมาแล้วรู้สึกอย่างไร</strong>
                        <p>บางครั้งความรู้สึกก็สำคัญกว่ารายละเอียด</p>
                      </div>
                    </li>
                  </ol>
                </div>
              </Reveal>
              <p className="journal-privacy">
                <JournalIcon name="lock" />
                <span>
                  เมื่อกดวิเคราะห์ ข้อความจะถูกส่งให้ AI ประมวลผล
                  ส่วนบันทึกที่คุณเลือกเก็บจะอยู่ในเบราว์เซอร์นี้
                </span>
              </p>
              <Reveal delay={0.1}>
                <figure className="lux-figure journal-plate">
                  <div>
                    <Image
                      src="/archive/homage-to-goya.jpg"
                      alt="ภาพพิมพ์หินใบหน้าขนาดใหญ่ลอยอยู่บนท้องฟ้ามืด"
                      width={1920}
                      height={2436}
                      sizes="(max-width: 767px) 100vw, 360px"
                    />
                  </div>
                  <figcaption>
                    In My Dream I Saw in the Heavens a Mysterious Countenance,
                    Odilon Redon, 1885
                  </figcaption>
                </figure>
              </Reveal>
            </aside>
          </div>
        )}
        {view === "history" && (
          <section className="journal-library" aria-labelledby="library-title">
            <div className="journal-section-heading">
              <div>
                <h2 id="library-title">เรื่องราวที่เก็บไว้</h2>
                <p>กลับมาอ่านความฝัน และความรู้สึกในวันนั้นอีกครั้ง</p>
              </div>
              <Button onClick={() => setView("write")}>
                <JournalIcon name="pen" />
                {dream ? "กลับไปเขียนต่อ" : "เขียนความฝันใหม่"}
              </Button>
            </div>
            <div className="journal-library-tools">
              <label className="journal-search">
                <JournalIcon name="search" />
                <span className="sr-only">ค้นหาความฝัน</span>
                <input
                  type="search"
                  placeholder="ค้นหาจากเรื่องราวในฝัน…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <HistoryActions
                count={entries.length}
                exportJson={exportJson}
                importJson={importJson}
                onClear={clearAll}
              />
            </div>
            {entries.length > 0 && (
              <p className="journal-collection-count" role="status">
                {query.trim()
                  ? `พบ ${filteredEntries.length} จาก ${entries.length} บันทึก`
                  : `${entries.length} เรื่องราวในสมุดของคุณ`}
              </p>
            )}
            {entries.length > 0 && filteredEntries.length === 0 ? (
              <div className="journal-empty">
                <JournalIcon name="search" />
                <h3>ยังไม่พบความฝันที่ตรงกัน</h3>
                <p>ลองคำค้นอื่น หรือกลับไปดูบันทึกทั้งหมด</p>
                <Button variant="secondary" onClick={() => setQuery("")}>
                  ล้างคำค้น
                </Button>
              </div>
            ) : (
              <HistoryList entries={filteredEntries} onRemove={removeEntry} />
            )}
          </section>
        )}
        {view === "insights" && (
          <section
            className="journal-insights"
            aria-labelledby="insights-title"
          >
            <div className="journal-section-heading">
              <div>
                <h2 id="insights-title">ค่อย ๆ มองเห็นใจตัวเอง</h2>
                <p>สำรวจอารมณ์จากความฝันที่คุณบันทึกไว้</p>
              </div>
            </div>
            {entries.length ? (
              <>
                <div className="journal-stats">
                  <Card>
                    <Stat
                      label="ความเครียดเฉลี่ย"
                      value={average ?? "—"}
                      unit="/10"
                      tone={average === null ? "neutral" : stressTone(average)}
                    />
                  </Card>
                  <Card>
                    <Stat
                      label="ความฝันที่บันทึก"
                      value={entries.length}
                      unit="ครั้ง"
                    />
                  </Card>
                  <Card>
                    <Stat
                      label="อารมณ์ที่พบบ่อย"
                      value={topMood ? MOOD_LABELS[topMood] : "—"}
                      tone={topMood ? MOOD_META[topMood].tone : "neutral"}
                    />
                  </Card>
                </div>
                <div className="journal-charts">
                  <Card>
                    <StressTrend series={series} />
                  </Card>
                  <Card>
                    <MoodBreakdown counts={moods} />
                  </Card>
                </div>
                <p className="journal-insight-note">
                  แนวโน้มนี้มาจากการประเมินเบื้องต้นของ AI
                  ไม่ใช่การวินิจฉัยสุขภาพจิต
                </p>
              </>
            ) : (
              <div className="journal-empty">
                <JournalIcon name="chart" />
                <h3>ทุกความฝันช่วยเติมภาพให้ชัดขึ้น</h3>
                <p>
                  วิเคราะห์และบันทึกความฝันแรก
                  แล้วกลับมาดูภาพรวมอารมณ์ของคุณที่นี่
                </p>
                <Button onClick={() => setView("write")}>
                  เริ่มเขียนความฝัน <JournalIcon name="arrow" />
                </Button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
