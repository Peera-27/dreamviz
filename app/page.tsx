import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-24 text-center">
      <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
        DreamViz AI
      </h1>

      <p className="mx-auto mt-4 max-w-2xl text-slate-400">
        แพลตฟอร์มวิเคราะห์ความฝันด้วยปัญญาประดิษฐ์ เพื่อสะท้อนสภาวะสุขภาพจิต
        และเปลี่ยนความรู้สึกที่คลุมเครือให้เข้าใจได้จริง
      </p>

      {/* Card กลาง */}
      <div className="mt-14 rounded-2xl border border-white/10 bg-white p-12">
        <p className="mb-6 text-slate-600">
          ระบายความฝันหรือสิ่งที่ค้างคาในใจ แล้วให้ AI ช่วยตีความเชิงจิตวิทยา
        </p>
        <Link
          href="/analyze"
          className="rounded-xl bg-violet-600 px-8 py-3 font-medium text-white shadow-lg transition hover:bg-violet-500"
        >
          เริ่มวิเคราะห์ความฝัน
        </Link>
      </div>

      {/* Feature */}
      <div className="mt-20 grid gap-6 text-left md:grid-cols-2">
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
            className="rounded-xl border border-white/10 bg-white p-6"
          >
            <h3 className="font-semibold text-violet-600">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
