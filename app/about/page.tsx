export default function AboutContentPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-20 px-6 py-24">
      {/* ===== About Section ===== */}
      <section className="mx-auto max-w-3xl text-center">
        <h1 className="mb-6 text-4xl font-bold text-white">เกี่ยวกับโครงการ</h1>

        <p className="leading-relaxed text-slate-300">
          เว็บไซต์ DreamViz จัดทำขึ้นเพื่อเป็นส่วนหนึ่งของรายวิชา
          การใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน
          โดยมีวัตถุประสงค์เพื่อแสดงให้เห็นถึง การประยุกต์ใช้เทคโนโลยีด้านสุขภาพ
          โดยเฉพาะสุขภาพจิต ผ่านระบบดิจิทัล
        </p>
      </section>

      {/* ===== System Content Section ===== */}
      <section>
        <h2 className="mb-10 text-center text-3xl font-bold text-white">
          การทำงานของระบบ
        </h2>

        <p className="mx-auto mb-14 max-w-3xl text-center leading-relaxed text-slate-400">
          DreamViz เป็นตัวอย่างการประยุกต์ใช้เทคโนโลยีดิจิทัล
          เพื่อวิเคราะห์ข้อความความฝันของผู้ใช้
          และสะท้อนแนวโน้มด้านอารมณ์และสุขภาพจิต ในรูปแบบที่เข้าใจง่าย
        </p>

        <div className="grid gap-8 md:grid-cols-2">
          {/* ข้อดี */}
          <div className="rounded-2xl border border-white/10 bg-white/95 p-8 backdrop-blur">
            <h3 className="mb-4 text-lg font-semibold text-purple-600">
              ข้อดี
            </h3>
            <ul className="list-inside list-disc space-y-3 text-sm text-slate-600">
              <li>เข้าถึงการประเมินสุขภาพจิตได้ง่าย</li>
              <li>ใช้งานสะดวกในชีวิตประจำวัน</li>
              <li>ช่วยให้ผู้ใช้เข้าใจตนเองมากขึ้น</li>
            </ul>
          </div>

          {/* ข้อควรระวัง */}
          <div className="rounded-2xl border border-white/10 bg-white/95 p-8 backdrop-blur">
            <h3 className="mb-4 text-lg font-semibold text-yellow-500">
              ข้อควรระวัง
            </h3>
            <ul className="list-inside list-disc space-y-3 text-sm text-slate-600">
              <li>เป็นเพียงการประเมินเบื้องต้น</li>
              <li>ไม่สามารถใช้แทนแพทย์ได้</li>
              <li>ควรใช้ร่วมกับวิจารณญาณ</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
