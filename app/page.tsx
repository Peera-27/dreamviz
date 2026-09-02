import Link from "next/link";
import { AnalysisResult } from "@/components/dream/analysis-result";
import { HomeHero } from "@/components/home/home-hero";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { Tilt } from "@/components/ui/tilt";
import type { DreamAnalysis } from "@/lib/schemas/dream";

const STEPS = [
  {
    step: "01",
    title: "เล่าความฝัน",
    desc: "พิมพ์หรือกดไมค์พูดเป็นภาษาไทย เท่าที่จำได้ ไม่ต้องเรียบเรียงให้สวย",
  },
  {
    step: "02",
    title: "AI อ่านให้",
    desc: "ตีความสัญลักษณ์ อารมณ์ที่ซ่อนอยู่ และประเมินระดับความเครียด 1–10",
  },
  {
    step: "03",
    title: "เห็นแนวโน้มของตัวเอง",
    desc: "บันทึกสะสมกลายเป็นกราฟ ให้เห็นว่าช่วงไหนใจเราหนักกว่าปกติ",
  },
];

const FEATURES = [
  {
    icon: "🧠",
    title: "ตีความเชิงจิตวิทยา",
    desc: "อ่านความฝันในมุมของอารมณ์และสัญลักษณ์ ไม่ใช่การทำนายโชคชะตาหรือใบ้เลข",
  },
  {
    icon: "📊",
    title: "ติดตามความเครียด",
    desc: "ประเมินเป็นตัวเลข 1–10 ทุกครั้ง แล้วรวมเป็นกราฟแนวโน้มย้อนหลัง 14 วัน",
  },
  {
    icon: "🎙️",
    title: "เล่าด้วยเสียงได้",
    desc: "ตื่นมาแล้วยังไม่อยากพิมพ์ กดไมค์แล้วเล่าเป็นภาษาไทยได้เลย",
  },
  {
    icon: "🔒",
    title: "เก็บไว้ในเครื่องคุณ",
    desc: "บันทึกทั้งหมดอยู่ในเบราว์เซอร์ของคุณเอง ไม่มีบัญชี ไม่มีฐานข้อมูลกลาง",
  },
];

/**
 * ตัวอย่างผลวิเคราะห์ที่เขียนขึ้นเอง ไม่ได้มาจากโมเดลจริง
 * มีไว้ให้คนที่ยังไม่กล้าเล่าความฝันของตัวเองเห็นก่อนว่าจะได้อะไรกลับไป
 * ต้องมีป้ายกำกับว่าเป็นตัวอย่างเสมอ ไม่งั้นมันคือการอ้างผลลัพธ์ที่ไม่เคยเกิดขึ้น
 */
const SAMPLE: DreamAnalysis = {
  mood: "anxious",
  stressLevel: 6,
  insight:
    "ความฝันที่ต้องวิ่งหาอะไรบางอย่างให้ทันมักสะท้อนความรู้สึกว่ามีเรื่องค้างที่ยังจัดการไม่เสร็จ การที่ทางเดินเปลี่ยนรูปไปเรื่อยๆ สื่อถึงความไม่แน่นอนที่คุณกำลังเจอในชีวิตจริง แต่การที่คุณยังวิ่งต่อในฝันก็บอกว่าคุณยังไม่ได้ยอมแพ้กับมัน",
  emotions: [
    { name: "กังวล", intensity: 0.82 },
    { name: "เร่งรีบ", intensity: 0.64 },
    { name: "มุ่งมั่น", intensity: 0.41 },
  ],
  symbols: [
    {
      symbol: "การวิ่งไล่ตาม",
      meaning: "ความรู้สึกว่าเวลาไม่พอ หรือมีเป้าหมายที่กลัวว่าจะไปไม่ถึง",
    },
    {
      symbol: "ทางเดินที่เปลี่ยนรูป",
      meaning: "สภาพแวดล้อมรอบตัวที่คาดเดาไม่ได้ ทำให้วางแผนล่วงหน้าได้ยาก",
    },
  ],
  themes: ["เวลาที่ไม่พอ", "ความไม่แน่นอน", "การไม่ยอมแพ้"],
  suggestion:
    "ลองเขียนสิ่งที่ค้างอยู่ออกมาเป็นข้อๆ ก่อนนอน แล้วเลือกทำแค่ข้อเดียวในวันพรุ่งนี้ การเห็นว่ามันมีจำนวนจำกัดมักทำให้ใจเบาลงกว่าการปล่อยให้มันวนอยู่ในหัว",
};

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      {/* ---------- Hero ---------- */}
      <HomeHero />

      {/* ---------- ขั้นตอน ---------- */}
      <section className="py-12">
        <Reveal>
          <h2 className="text-ink text-center text-2xl font-bold sm:text-3xl">
            ใช้งานยังไง
          </h2>
        </Reveal>

        {/* Reveal ต้องอยู่ใน <li> ไม่ใช่ลูกตรงของ <ol> — <ol> รับได้แค่ <li> เท่านั้น */}
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((item, index) => (
            <li key={item.step}>
              <Reveal delay={index * 0.1} className="h-full">
                {/**
                 * เอียงได้เฉพาะการ์ดที่ไม่ต้องอ่านนาน
                 * สมุดบันทึกกับผลวิเคราะห์จงใจไม่ใส่ — คนกำลังอ่านเนื้อหาจริงจัง
                 * ตัวหนังสือที่ขยับตอนอ่านคือสิ่งกวน ไม่ใช่ลูกเล่น
                 */}
                <Tilt>
                  <Card interactive className="h-full">
                    <span
                      aria-hidden
                      className="text-aurora block text-3xl font-bold"
                    >
                      {item.step}
                    </span>
                    <h3 className="text-ink mt-3 font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-ink-muted mt-2 text-[0.95rem] leading-loose">
                      {item.desc}
                    </p>
                  </Card>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- ตัวอย่างผลลัพธ์ ---------- */}
      <section className="py-12">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-ink text-2xl font-bold sm:text-3xl">
            หน้าตาของผลวิเคราะห์
          </h2>
          <p className="text-ink-muted mt-3 leading-relaxed">
            ทุกครั้งที่วิเคราะห์ คุณจะได้ทั้งคำอธิบาย อารมณ์ที่พบ สัญลักษณ์
            และข้อแนะนำดูแลใจ
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-8 max-w-2xl">
          <p className="text-ink-muted mb-3 text-center text-sm">
            ตัวอย่างสมมติ ไม่ได้มาจากความฝันของใครจริงๆ
          </p>
          <AnalysisResult analysis={SAMPLE} />
        </Reveal>
      </section>

      {/* ---------- คุณสมบัติ ---------- */}
      <section className="py-12">
        <h2 className="sr-only">คุณสมบัติหลัก</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.08}>
              <Tilt>
                <Card interactive className="h-full">
                  <div
                    aria-hidden
                    className="border-glass-line bg-glass grid h-11 w-11 place-items-center rounded-2xl border text-lg"
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-ink mt-4 font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-ink-muted mt-2 text-[0.95rem] leading-loose">
                    {feature.desc}
                  </p>
                </Card>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- ปิดท้าย ---------- */}
      <section className="pt-12 pb-4">
        <Reveal>
          {/* ใบใหญ่กว่าเพื่อนมาก เอียงแรงเท่าการ์ดเล็กจะเวียนหัว จึงลดลงครึ่งหนึ่ง */}
          <Tilt max={5}>
            <Card tone="accent" padding="lg" className="text-center">
              <h2 className="text-ink text-2xl font-bold sm:text-3xl">
                พร้อมเล่าความฝันแรกหรือยัง
              </h2>
              <p className="text-ink-muted mx-auto mt-3 max-w-lg leading-relaxed">
                ใช้เวลาไม่ถึงหนึ่งนาที
                และไม่มีใครเห็นสิ่งที่คุณเขียนนอกจากตัวคุณเอง
              </p>
              <Link
                href="/analyze"
                className={buttonClasses({ size: "lg", className: "mt-8" })}
              >
                <span aria-hidden>✦</span> เริ่มเลย
              </Link>
            </Card>
          </Tilt>
        </Reveal>
      </section>
    </main>
  );
}
