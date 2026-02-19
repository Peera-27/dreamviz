import Link from "next/link";

export default function HomePage() {
  return (
    <main className="max-w-5xl mx-auto px-6 py-24 text-center">
      <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
        DreamViz AI
      </h1>

      <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
        แพลตฟอร์มวิเคราะห์ความฝันด้วยปัญญาประดิษฐ์ เพื่อสะท้อนสภาวะสุขภาพจิต
        และเปลี่ยนความรู้สึกที่คลุมเครือให้เข้าใจได้จริง
      </p>

      {/* Card กลาง */}
      <div className="mt-14 border border-white/10 rounded-2xl bg-white p-12">
        <p className="text-slate-600 mb-6">
          ระบายความฝันหรือสิ่งที่ค้างคาในใจ แล้วให้ AI ช่วยตีความเชิงจิตวิทยา
        </p>
        <Link
          href="/analyze"
          className="px-8 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 transition text-white font-medium shadow-lg"
        >
          เริ่มวิเคราะห์ความฝัน
        </Link>
      </div>

      {/* Feature */}
      <div className="grid md:grid-cols-2 gap-6 mt-20 text-left">
        {[
          ["📝 Digital Dream Diary", "บันทึกความฝันเป็นข้อมูลสุขภาพจิต"],
          [
            "🧠 AI Psychological Interpreter",
            "วิเคราะห์เชิงจิตวิทยา ไม่ใช่หมอดู",
          ],
          ["📊 Stress Level Tracking", "ประเมินระดับความเครียด 1–10"],
          ["🔍 Abstract to Concrete", "แปลงนามธรรมให้เข้าใจง่าย"],
        ].map(([title, desc]) => (
          <div
            key={title}
            className="bg-white p-6 rounded-xl border border-white/10"
          >
            <h3 className="font-semibold text-violet-600">{title}</h3>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              {desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
