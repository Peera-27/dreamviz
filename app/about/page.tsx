export default function AboutContentPage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-24 space-y-20">
      {/* ===== About Section ===== */}
      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-6">เกี่ยวกับโครงการ</h1>

        <p className="text-slate-300 leading-relaxed">
          เว็บไซต์ DreamViz จัดทำขึ้นเพื่อเป็นส่วนหนึ่งของรายวิชา
          การใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน
          โดยมีวัตถุประสงค์เพื่อแสดงให้เห็นถึง การประยุกต์ใช้เทคโนโลยีด้านสุขภาพ
          โดยเฉพาะสุขภาพจิต ผ่านระบบดิจิทัล
        </p>
      </section>

      {/* ===== System Content Section ===== */}
      <section>
        <h2 className="text-3xl font-bold text-white mb-10 text-center">
          การทำงานของระบบ
        </h2>

        <p className="text-slate-400 leading-relaxed max-w-3xl mx-auto text-center mb-14">
          DreamViz เป็นตัวอย่างการประยุกต์ใช้เทคโนโลยีดิจิทัล
          เพื่อวิเคราะห์ข้อความความฝันของผู้ใช้
          และสะท้อนแนวโน้มด้านอารมณ์และสุขภาพจิต ในรูปแบบที่เข้าใจง่าย
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* ข้อดี */}
          <div className="bg-white/95 backdrop-blur border border-white/10 rounded-2xl p-8">
            <h3 className="font-semibold text-purple-600 mb-4 text-lg">
              ข้อดี
            </h3>
            <ul className="text-slate-600 text-sm space-y-3 list-disc list-inside">
              <li>เข้าถึงการประเมินสุขภาพจิตได้ง่าย</li>
              <li>ใช้งานสะดวกในชีวิตประจำวัน</li>
              <li>ช่วยให้ผู้ใช้เข้าใจตนเองมากขึ้น</li>
            </ul>
          </div>

          {/* ข้อควรระวัง */}
          <div className="bg-white/95 backdrop-blur border border-white/10 rounded-2xl p-8">
            <h3 className="font-semibold text-yellow-500 mb-4 text-lg">
              ข้อควรระวัง
            </h3>
            <ul className="text-slate-600 text-sm space-y-3 list-disc list-inside">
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
