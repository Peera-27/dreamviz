import type { Metadata } from "next";
import Image from "next/image";
import { ClosingCall } from "@/components/layout/closing-call";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "เกี่ยวกับโครงการ",
  description:
    "ที่มา วัตถุประสงค์ วิธีทำงาน และข้อจำกัดของ DreamViz AI เว็บวิเคราะห์ความฝันเพื่อการศึกษา",
};

const FLOW = [
  {
    title: "รับข้อความ",
    desc: "ผู้ใช้พิมพ์หรือพูด ระบบตรวจความยาวก่อนส่งต่อ",
  },
  {
    title: "ส่งให้โมเดล",
    desc: "ส่งไปยัง Google Gemini พร้อมโครงสร้างคำตอบที่กำหนดไว้ล่วงหน้า",
  },
  {
    title: "ตรวจคำตอบ",
    desc: "ตรวจผลที่ได้ด้วย schema เดียวกันทุกชั้น ผลที่ผิดรูปจะถูกปฏิเสธ",
  },
  {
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
    <main className="lux-home">
      <PageHero
        title="เกี่ยวกับโครงการ"
        lead="DreamViz จัดทำขึ้นในรายวิชาการใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน เพื่อแสดงการใช้เทคโนโลยีกับสุขภาพจิต"
        aside={
          <>
            งานเพื่อการศึกษา
            <br />
            ไม่ใช่บริการทางการแพทย์
          </>
        }
        video="/dream-scroll.mp4"
        image="/dream-scroll-poster.jpg"
      />

      {/* ---------- การทำงานของระบบ ---------- */}
      <section className="lux-flow" aria-labelledby="flow-title">
        <div className="lux-flow-text">
          <Reveal>
            <h2 id="flow-title">
              จากคำเล่า
              <br />
              ถึงบทอ่าน
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p>
              ตั้งแต่กดวิเคราะห์จนผลขึ้นบนหน้าจอ ข้อความของคุณผ่านสี่ขั้นตอน
              และไม่มีขั้นไหนที่เก็บมันไว้บนเซิร์ฟเวอร์
            </p>
          </Reveal>
          <Reveal delay={0.16} className="lux-figure">
            <figure>
              <div className="lux-crop-chart">
                <Image
                  src="/archive/star-chart.webp"
                  alt="แผนที่ดาวซีกฟ้าเหนือ วาดกลุ่มดาวเป็นรูปคนและสัตว์"
                  width={1024}
                  height={865}
                  sizes="(max-width: 1023px) 100vw, 36vw"
                />
              </div>
              <figcaption>แผนที่กลุ่มดาวซีกฟ้าเหนือ, Rijksmuseum</figcaption>
            </figure>
          </Reveal>
        </div>

        <ol className="lux-flow-steps">
          {FLOW.map((item, i) => (
            <li key={item.title}>
              <Reveal delay={i * 0.08}>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- ข้อดี / ข้อควรระวัง ---------- */}
      <section className="lux-limits" aria-labelledby="limits-title">
        <Reveal className="lux-limits-plate">
          <figure className="lux-figure">
            <div className="lux-crop-band">
              <Image
                src="/archive/redon-fear.jpg"
                alt="ภาพพิมพ์ทิวเขามืด มีคนขี่ม้าตัวเล็กอยู่กลางหุบ"
                width={1920}
                height={1189}
                sizes="100vw"
              />
            </div>
            <figcaption>Fear, Odilon Redon</figcaption>
          </figure>
        </Reveal>
        <Reveal className="lux-limits-head">
          <h2 id="limits-title">
            สิ่งที่ทำได้
            <br />
            และสิ่งที่ไม่ใช่
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="lux-limits-col">
          <h3>ข้อดี</h3>
          <ul>
            {PROS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.16} className="lux-limits-col">
          <h3>ข้อควรระวัง</h3>
          <ul>
            {CAUTIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* ---------- เทคโนโลยีที่ใช้ ---------- */}
      <section className="lux-stack" aria-labelledby="stack-title">
        <Reveal className="lux-stack-plate lux-figure">
          <figure>
            <div className="lux-crop-tall">
              <Image
                src="/archive/dans-le-reve.jpg"
                alt="ปกชุดภาพพิมพ์หิน Dans le rêve มีต้นไม้ไร้ใบอยู่ในกรอบมืด"
                width={1920}
                height={2799}
                sizes="(max-width: 1023px) 100vw, 40vw"
              />
            </div>
            <figcaption>Dans le rêve, Odilon Redon, 1879</figcaption>
          </figure>
        </Reveal>
        <div className="lux-stack-body">
          <Reveal>
            <h2 id="stack-title">เทคโนโลยีที่ใช้</h2>
          </Reveal>
          <dl>
            {STACK.map((tech, i) => (
              <Reveal
                key={tech.name}
                delay={i * 0.06}
                className="lux-stack-row"
              >
                <dt>{tech.name}</dt>
                <dd>{tech.role}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <ClosingCall
        title={
          <>
            ลองดูว่า
            <br />
            มันอ่านยังไง
          </>
        }
      >
        ไม่ต้องสมัครสมาชิก และสิ่งที่คุณเขียนไม่ถูกส่งไปเก็บที่ไหน
      </ClosingCall>
    </main>
  );
}
