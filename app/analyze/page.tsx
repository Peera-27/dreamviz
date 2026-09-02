/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect, useRef } from "react";
import { useDreamHistory } from "@/hooks/use-dream-history";
import { formatThaiDateTime } from "@/lib/dream/format";
import { DreamAnalysisSchema, type DreamAnalysis } from "@/lib/schemas/dream";

// ประกาศ Type สำหรับ Speech Recognition (ป้องกัน TypeScript ฟ้อง error)
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export default function Home() {
  const [dream, setDream] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DreamAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    entries,
    average,
    add: addEntry,
    clear: clearAll,
  } = useDreamHistory();

  // State สำหรับไมโครโฟน
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // ✅ เพิ่มตัวนี้: เพื่อจำข้อความที่มีอยู่ก่อนกดไมค์
  const textBeforeRecording = useRef("");

  // ตั้งค่าไมโครโฟนเมื่อเปิดหน้า (ประวัติย้ายไปจัดการใน useDreamHistory แล้ว)
  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "th-TH"; // ภาษาไทย

      recognition.onresult = (event: any) => {
        let currentTranscript = "";

        // วนลูปเอาข้อความทั้งหมดที่พูดในรอบนี้ (ตั้งแต่เริ่มกดไมค์)
        // ใช้ i = 0 เพื่อเอาข้อความทั้งหมดใน Session นี้มารวมกันใหม่เลย จะได้ไม่เบิ้ล
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }

        // ✅ สูตรแก้คำเบิ้ล: เอา "ข้อความเก่าที่จำไว้" + "ข้อความใหม่ที่พูดอยู่"
        // ไม่ใช้ prev state มาต่อท้ายแล้ว เพราะมันจะเบิ้ล
        const prefix = textBeforeRecording.current
          ? textBeforeRecording.current + " "
          : "";
        setDream(prefix + currentTranscript);
      };

      recognition.onend = () => setIsRecording(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current)
      return alert("Browser นี้ไม่รองรับการสั่งงานด้วยเสียง");

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      // ✅ ก่อนเริ่มพูด ให้จำข้อความปัจจุบันไว้ใน Ref ก่อน
      textBeforeRecording.current = dream;

      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const analyzeDream = async () => {
    if (!dream) return;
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
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งนะ");
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = () => {
    if (!result) return;
    addEntry({ dreamText: dream, analysis: result });

    // รีเซ็ตหน้าจอหลังบันทึก
    setResult(null);
    setDream("");
  };

  const clearHistory = () => {
    if (confirm("ต้องการลบประวัติทั้งหมดใช่ไหม?")) clearAll();
  };

  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-12 text-white">
      {/* --- Header Section & Dashboard --- */}
      <div className="mb-10 flex w-full max-w-6xl flex-col items-end justify-between gap-6 border-b border-white/10 pb-6 md:flex-row">
        <div className="space-y-2">
          <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl font-bold text-transparent">
            DreamViz AI
          </h1>
          <p className="text-lg text-slate-400">
            ถอดรหัสจิตใต้สำนึกของคุณด้วย AI
          </p>
        </div>

        {/* Dashboard สถิติ (แสดงเมื่อมีประวัติ) */}
        {entries.length > 0 && (
          <div className="flex items-center gap-6 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 backdrop-blur-sm">
            <div className="text-right">
              <p className="text-xs tracking-wider text-slate-500 uppercase">
                Average Stress
              </p>
              <p
                className={`text-2xl font-bold ${(average ?? 0) > 7 ? "text-red-400" : (average ?? 0) > 4 ? "text-yellow-400" : "text-green-400"}`}
              >
                {average ?? "—"}
                <span className="ml-1 text-sm text-slate-600">/10</span>
              </p>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div className="text-right">
              <p className="text-xs tracking-wider text-slate-500 uppercase">
                Total Dreams
              </p>
              <p className="text-2xl font-bold text-purple-400">
                {entries.length}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-3">
        {/* --- ส่วนซ้าย: วิเคราะห์ความฝัน (Column 1 & 2) --- */}
        <div className="space-y-8 lg:col-span-2">
          <div className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-sm">
            <textarea
              value={dream}
              onChange={(e) => setDream(e.target.value)}
              placeholder={
                isRecording
                  ? "กำลังฟังคุณอยู่... พูดได้เลย"
                  : "เล่าความฝันของคุณที่นี่... (พิมพ์ หรือกดไมค์เพื่อพูด)"
              }
              className={`h-40 w-full resize-none border-none bg-transparent text-lg transition-colors focus:ring-0 ${
                isRecording
                  ? "text-purple-300 placeholder:text-purple-400/50"
                  : "text-slate-200 placeholder:text-slate-600"
              }`}
            />

            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  AI Analysis
                </span>

                {/* ปุ่มไมโครโฟน */}
                <button
                  onClick={toggleRecording}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    isRecording
                      ? "animate-pulse border border-red-500/50 bg-red-500/20 text-red-400"
                      : "border border-transparent bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <span>🔴 กำลังอัดเสียง...</span>
                    </>
                  ) : (
                    <>
                      <span>🎙️ กดเพื่อพูด</span>
                    </>
                  )}
                </button>
              </div>

              <button
                onClick={analyzeDream}
                disabled={loading || !dream}
                className="rounded-xl bg-purple-600 px-6 py-2 font-medium text-white shadow-lg shadow-purple-900/20 transition hover:bg-purple-500 disabled:opacity-50"
              >
                {loading ? "กำลังวิเคราะห์..." : "วิเคราะห์ความฝัน"}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          {/* ผลลัพธ์ (Result Box) */}
          {result && (
            <div className="animate-in fade-in slide-in-from-bottom-4 rounded-2xl border border-indigo-500/30 bg-indigo-950/40 p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold text-indigo-300">
                  🔮 ผลการวิเคราะห์
                </h3>
                <div
                  className={`rounded-full border px-3 py-1 text-sm font-bold ${
                    Number(result.stressLevel) > 7
                      ? "border-red-500/50 bg-red-500/20 text-red-400"
                      : Number(result.stressLevel) > 4
                        ? "border-yellow-500/50 bg-yellow-500/20 text-yellow-400"
                        : "border-green-500/50 bg-green-500/20 text-green-400"
                  }`}
                >
                  Stress: {result.stressLevel}/10
                </div>
              </div>
              <p className="mb-6 text-lg leading-relaxed text-slate-200 italic">
                {result.insight}
              </p>
              <div className="flex justify-end border-t border-white/10 pt-4">
                <button
                  onClick={saveToHistory}
                  className="flex items-center gap-2 rounded-lg border border-white/5 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
                >
                  💾 บันทึกลงสมุดบันทึก
                </button>
              </div>
            </div>
          )}
        </div>

        {/* --- ส่วนขวา: ประวัติความฝัน (Column 3) --- */}
        <div className="space-y-6 lg:col-span-1">
          <div className="flex items-end justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-200">
              <span>📚</span> สมุดบันทึกย้อนหลัง
            </h2>
            {entries.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-slate-500 underline hover:text-red-400"
              >
                ล้างประวัติ
              </button>
            )}
          </div>

          <div className="custom-scrollbar max-h-[70vh] space-y-4 overflow-y-auto pr-2">
            {entries.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-800 py-10 text-center text-slate-600">
                ยังไม่มีบันทึก...
                <br />
                ลองวิเคราะห์ฝันแรกดูสิ
              </div>
            )}

            {/* การ์ดประวัติ */}
            {entries.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl border border-white/5 bg-white/5 p-5 transition hover:bg-white/10"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded bg-black/20 px-2 py-1 font-mono text-[10px] text-slate-500">
                    {formatThaiDateTime(item.createdAt)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      Number(item.analysis.stressLevel) > 7
                        ? "bg-red-900/20 text-red-400"
                        : "bg-green-900/20 text-green-400"
                    }`}
                  >
                    ระดับ {item.analysis.stressLevel}
                  </span>
                </div>

                <p className="mb-2 line-clamp-1 text-sm text-slate-400 italic group-hover:text-slate-300">
                  {item.dreamText}
                </p>
                <div className="my-2 h-px w-full bg-white/5"></div>
                <p className="text-sm leading-relaxed font-light text-indigo-200">
                  {item.analysis.insight}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
