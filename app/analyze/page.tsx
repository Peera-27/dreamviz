/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useEffect, useRef } from "react";

// ประกาศ Type สำหรับ Speech Recognition (ป้องกัน TypeScript ฟ้อง error)
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export default function Home() {
  const [dream, setDream] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  // State สำหรับไมโครโฟน
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // ✅ เพิ่มตัวนี้: เพื่อจำข้อความที่มีอยู่ก่อนกดไมค์
  const textBeforeRecording = useRef("");

  // โหลดประวัติและตั้งค่าไมค์เมื่อเปิดเว็บ
  useEffect(() => {
    // 1. โหลดประวัติ
    const savedHistory = localStorage.getItem("dream_history");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    // 2. ตั้งค่า Speech Recognition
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

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dreamText: dream }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      alert("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งนะ");
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = () => {
    if (!result) return;
    const newEntry = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      dreamText: dream,
      insight: result.insight,
      stressLevel: result.stressLevel,
    };
    const updatedHistory = [newEntry, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("dream_history", JSON.stringify(updatedHistory));

    // รีเซ็ตหน้าจอหลังบันทึก
    setResult(null);
    setDream("");
  };

  const clearHistory = () => {
    if (confirm("ต้องการลบประวัติทั้งหมดใช่ไหม?")) {
      setHistory([]);
      localStorage.removeItem("dream_history");
    }
  };

  // คำนวณค่าเฉลี่ยความเครียด (Dashboard Logic)
  const averageStress =
    history.length > 0
      ? (
          history.reduce((acc, curr) => acc + Number(curr.stressLevel), 0) /
          history.length
        ).toFixed(1)
      : 0;

  return (
    <main className="min-h-screen px-6 py-12 flex flex-col items-center text-white">
      {/* --- Header Section & Dashboard --- */}
      <div className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-end mb-10 gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            DreamViz AI
          </h1>
          <p className="text-slate-400 text-lg">
            ถอดรหัสจิตใต้สำนึกของคุณด้วย AI
          </p>
        </div>

        {/* Dashboard สถิติ (แสดงเมื่อมีประวัติ) */}
        {history.length > 0 && (
          <div className="flex items-center gap-6 bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-sm">
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Average Stress
              </p>
              <p
                className={`text-2xl font-bold ${Number(averageStress) > 7 ? "text-red-400" : Number(averageStress) > 4 ? "text-yellow-400" : "text-green-400"}`}
              >
                {averageStress}
                <span className="text-sm text-slate-600 ml-1">/10</span>
              </p>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Total Dreams
              </p>
              <p className="text-2xl font-bold text-purple-400">
                {history.length}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* --- ส่วนซ้าย: วิเคราะห์ความฝัน (Column 1 & 2) --- */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-sm relative group">
            <textarea
              value={dream}
              onChange={(e) => setDream(e.target.value)}
              placeholder={
                isRecording
                  ? "กำลังฟังคุณอยู่... พูดได้เลย"
                  : "เล่าความฝันของคุณที่นี่... (พิมพ์ หรือกดไมค์เพื่อพูด)"
              }
              className={`w-full h-40 bg-transparent resize-none border-none focus:ring-0 text-lg transition-colors ${
                isRecording
                  ? "text-purple-300 placeholder:text-purple-400/50"
                  : "text-slate-200 placeholder:text-slate-600"
              }`}
            />

            <div className="flex justify-between items-center pt-4 border-t border-white/10 mt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  AI Analysis
                </span>

                {/* ปุ่มไมโครโฟน */}
                <button
                  onClick={toggleRecording}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isRecording
                      ? "bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse"
                      : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-transparent"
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
                className="px-6 py-2 rounded-xl bg-purple-600 text-white font-medium hover:bg-purple-500 transition disabled:opacity-50 shadow-lg shadow-purple-900/20"
              >
                {loading ? "กำลังวิเคราะห์..." : "วิเคราะห์ความฝัน"}
              </button>
            </div>
          </div>

          {/* ผลลัพธ์ (Result Box) */}
          {result && (
            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-6 shadow-lg animate-in fade-in slide-in-from-bottom-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-indigo-300 flex items-center gap-2">
                  🔮 ผลการวิเคราะห์
                </h3>
                <div
                  className={`px-3 py-1 rounded-full text-sm font-bold border ${
                    Number(result.stressLevel) > 7
                      ? "bg-red-500/20 border-red-500/50 text-red-400"
                      : Number(result.stressLevel) > 4
                        ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400"
                        : "bg-green-500/20 border-green-500/50 text-green-400"
                  }`}
                >
                  Stress: {result.stressLevel}/10
                </div>
              </div>
              <p className="text-slate-200 text-lg leading-relaxed italic mb-6">
                {result.insight}
              </p>
              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  onClick={saveToHistory}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition flex items-center gap-2 border border-white/5"
                >
                  💾 บันทึกลงสมุดบันทึก
                </button>
              </div>
            </div>
          )}
        </div>

        {/* --- ส่วนขวา: ประวัติความฝัน (Column 3) --- */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex justify-between items-end">
            <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
              <span>📚</span> สมุดบันทึกย้อนหลัง
            </h2>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-slate-500 hover:text-red-400 underline"
              >
                ล้างประวัติ
              </button>
            )}
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
            {history.length === 0 && (
              <div className="text-slate-600 text-center py-10 border border-dashed border-slate-800 rounded-2xl">
                ยังไม่มีบันทึก...
                <br />
                ลองวิเคราะห์ฝันแรกดูสิ
              </div>
            )}

            {/* การ์ดประวัติ */}
            {history.map((item) => (
              <div
                key={item.id}
                className="bg-white/5 border border-white/5 rounded-2xl p-5 hover:bg-white/10 transition group"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] text-slate-500 font-mono bg-black/20 px-2 py-1 rounded">
                    {item.date}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      Number(item.stressLevel) > 7
                        ? "text-red-400 bg-red-900/20"
                        : "text-green-400 bg-green-900/20"
                    }`}
                  >
                    ระดับ {item.stressLevel}
                  </span>
                </div>

                <p className="text-sm text-slate-400 line-clamp-1 mb-2 italic group-hover:text-slate-300">
                  {item.dreamText}
                </p>
                <div className="h-px w-full bg-white/5 my-2"></div>
                <p className="text-sm text-indigo-200 leading-relaxed font-light">
                  {item.insight}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
