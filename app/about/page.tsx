import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow, SectionHeading } from "@/components/ui/ornament";
import { Reveal } from "@/components/ui/reveal";
import { Tilt } from "@/components/ui/tilt";

export const metadata: Metadata = {
  title: "เกี่ยวกับโครงการ",
  description:
    "ที่มา วัตถุประสงค์ วิธีทำงาน และข้อจำกัดของ DreamViz AI เว็บวิเคราะห์ความฝันเพื่อการศึกษา",
};

const FLOW = [
  {
    icon: "✍️",
    title: "รับข้อความ",
    desc: "ผู้ใช้พิมพ์หรือพูด ระบบตรวจความยาวก่อนส่งต่อ",
  },
  {
    icon: "🤖",
    title: "ส่งให้โมเดล",
    desc: "ส่งไปยัง Google Gemini พร้อมโครงสร้างคำตอบที่กำหนดไว้ล่วงหน้า",
  },
  {
    icon: "🛡️",
    title: "ตรวจคำตอบ",
    desc: "ตรวจผลที่ได้ด้วย schema เดียวกันทุกชั้น ผลที่ผิดรูปจะถูกปฏิเสธ",
  },
  {
    icon: "💾",
    title: "เก็บในเครื่อง",
    desc: "บันทึกลง localStorage ของเบราว์เซอร์ ไม่ถูกส่งไปเก็บที่เซิร์ฟเวอร์",
  },
];

const STACK = [
  { name: "Next.js 16", role: "โครงหลักของเว็บและ API" },
  { name: "React 19", role: "ส่วนติดต่อผู้ใช้" },
  { name: "TypeScript", role: "ตรวจชนิดข้อมูลตอนเขียน" },
  { name: "Tailwind CSS v4", role: "ระบบสไตล์และ design token" },
  { name: "Zod", role: "ตรวจข้อมูลเข้า-ออกทุกชั้น" },
  { name: "Google Gemini", role: "โมเดลที่ใช้วิเคราะห์" },
];

const PROS = [
  "เข้าถึงการประเมินเบื้องต้นได้ทันที ไม่มีค่าใช้จ่าย",
  "ใช้งานสะดวกในชีวิตประจำวัน พูดแทนพิมพ์ก็ได้",
  "เห็นแนวโน้มอารมณ์ของตัวเองย้อนหลังเป็นภาพ",
  "ข้อมูลอยู่ในเครื่องผู้ใช้ ไม่มีการเก็บที่ส่วนกลาง",
];

const CAUTIONS = [
  "เป็นการประเมินเบื้องต้นเท่านั้น ไม่ใช่การวินิจฉัย",
  "ใช้แทนแพทย์หรือนักจิตวิทยาไม่ได้",
  "ผลจากโมเดลภาษาอาจคลาดเคลื่อนหรือไม่คงที่",
  "ควรใช้ประกอบวิจารณญาณของตัวเองเสมอ",
];

export default function AboutPage() {
  return (
    <main className="information-page mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
      <section className="mx-auto max-w-3xl text-center">
        <Eyebrow>About</Eyebrow>
        <h1 className="text-aurora mt-7 text-4xl sm:text-5xl">
          เกี่ยวกับโครงการ
        </h1>
        <p className="text-ink-muted mt-5 leading-loose">
          DreamViz จัดทำขึ้นเป็นส่วนหนึ่งของรายวิชา
          การใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน เพื่อแสดงการประยุกต์ใช้เทคโนโลยี
          ด้านสุขภาพ โดยเฉพาะสุขภาพจิต ผ่านระบบดิจิทัล
        </p>
      </section>

      {/* ---------- การทำงานของระบบ ---------- */}
      <section className="mt-28">
        <Reveal>
          <SectionHeading
            eyebrow="Pipeline"
            title="ระบบทำงานยังไง"
            description="ตั้งแต่ผู้ใช้กดวิเคราะห์ จนผลมาโผล่บนหน้าจอ มีสี่ขั้นตอน"
          />
        </Reveal>

        <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map((item, index) => (
            <li key={item.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <Tilt>
                  <Card interactive className="h-full">
                    <div
                      aria-hidden
                      className="border-glass-line bg-glass mb-4 grid h-10 w-10 place-items-center rounded-xl border"
                    >
                      {item.icon}
                    </div>
                    <p className="text-ink-subtle text-sm tabular-nums">
                      ขั้นที่ {index + 1}
                    </p>
                    <h3 className="text-ink mt-2 text-lg">{item.title}</h3>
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

      {/* ---------- ข้อดี / ข้อควรระวัง ---------- */}
      <section className="mt-28">
        <Reveal>
          <SectionHeading eyebrow="Trade-offs" title="ข้อดีและข้อจำกัด" />
        </Reveal>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          <Reveal>
            <Card interactive className="h-full">
              <h3 className="text-calm flex items-center gap-2 font-semibold">
                <span aria-hidden>✓</span> ข้อดี
              </h3>
              <ul className="text-ink-muted mt-4 space-y-3 text-[0.95rem] leading-loose">
                {PROS.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="text-calm shrink-0">
                      ·
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>

          <Reveal delay={0.1}>
            <Card interactive className="h-full">
              <h3 className="text-caution flex items-center gap-2 font-semibold">
                <span aria-hidden>!</span> ข้อควรระวัง
              </h3>
              <ul className="text-ink-muted mt-4 space-y-3 text-[0.95rem] leading-loose">
                {CAUTIONS.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="text-caution shrink-0">
                      ·
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* ---------- เทคโนโลยีที่ใช้ ---------- */}
      <section className="mt-28">
        <Reveal>
          <SectionHeading eyebrow="Stack" title="เทคโนโลยีที่ใช้" />
        </Reveal>

        <Reveal delay={0.1}>
          <Card padding="none" className="mt-16">
            <dl className="divide-glass-line divide-y">
              {STACK.map((tech) => (
                <div
                  key={tech.name}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-6 py-4"
                >
                  <dt className="text-ink font-medium">{tech.name}</dt>
                  <dd className="text-ink-muted text-sm">{tech.role}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </Reveal>
      </section>

      {/* ---------- ปิดท้าย ---------- */}
      <section className="mt-28">
        <Reveal>
          <Card tone="accent" padding="lg" className="text-center">
            <h2 className="text-aurora text-2xl sm:text-3xl">
              อยากลองดูว่ามันตีความยังไง
            </h2>
            <p className="text-ink-muted mx-auto mt-3 max-w-md text-[0.95rem] leading-loose">
              ไม่ต้องสมัครสมาชิก และสิ่งที่คุณเขียนไม่ถูกส่งไปเก็บที่ไหน
            </p>
            <Link
              href="/analyze"
              className={buttonClasses({ className: "mt-7" })}
            >
              <span aria-hidden>✦</span> ลองวิเคราะห์ความฝัน
            </Link>
          </Card>
        </Reveal>
      </section>
    </main>
  );
}
