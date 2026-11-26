import Image from "next/image";
import Link from "next/link";
import { ClosingCall } from "@/components/layout/closing-call";
import { HomeHero } from "@/components/home/home-hero";
import { SampleReadings } from "@/components/home/sample-readings";
import { Reveal } from "@/components/ui/reveal";

const FACTS = [
  ["พิมพ์หรือพูด", "เล่าเป็นภาษาไทยได้ทั้งสองทาง ไม่ต้องเรียบเรียงให้สวย"],
  ["ไม่ต้องสมัคร", "เปิดหน้าแล้วเริ่มเขียนได้ทันที ไม่มีบัญชีให้จำ"],
  ["อยู่ในเครื่องคุณ", "สมุดบันทึกเก็บไว้ในเบราว์เซอร์ของคุณเอง"],
  ["ระดับ 1 ถึง 10", "ความเครียดที่ AI ประเมินจากความฝันแต่ละคืน"],
];

const RITUAL = [
  {
    when: "ตอนตื่น",
    rows: [
      ["เล่าความฝันที่ยังจำได้", "พิมพ์หรือพูด"],
      ["เลือกคำใบ้ถ้ายังเริ่มไม่ถูก", "ไม่บังคับ"],
    ],
  },
  {
    when: "เมื่อกดวิเคราะห์",
    rows: [
      ["บทอ่านความฝัน", "3–5 ประโยค"],
      ["สัญลักษณ์เด่นพร้อมความหมาย", "สูงสุด 5"],
      ["อารมณ์เด่นและความเข้ม", "สูงสุด 5"],
      ["ระดับความเครียด", "1–10"],
    ],
  },
  {
    when: "หลายคืนต่อมา",
    rows: [
      ["แนวโน้มความเครียดรายวัน", "กราฟ"],
      ["สัดส่วนอารมณ์ของทุกคืน", "สรุป"],
    ],
  },
];

export default function HomePage() {
  return (
    <main className="lux-home">
      <HomeHero />

      <section className="lux-intro" aria-labelledby="intro-title">
        <div className="lux-intro-top">
          <Reveal className="lux-intro-head">
            <h2 id="intro-title">
              ใจเล่าเรื่อง
              <br />
              ผ่านความฝัน
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lux-intro-note">
            <p>
              ภาพที่เลือนราง ความรู้สึกที่ยังค้างอยู่ตอนตื่น
              หรือเรื่องที่อธิบายไม่ถูก DreamViz เป็นที่ให้คุณจดมันไว้ก่อนจะลืม
              แล้วค่อยมองหาความหมายไปด้วยกัน
            </p>
            <Link className="text-link" href="/about">
              ทำความรู้จัก DreamViz <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>

        <dl className="lux-facts">
          {FACTS.map(([fact, note], i) => (
            <Reveal key={fact} delay={i * 0.08}>
              <dt>
                <strong>{fact}</strong>
              </dt>
              <dd>
                <span>{note}</span>
              </dd>
            </Reveal>
          ))}
        </dl>

        <div className="lux-intro-plate">
          <Reveal className="lux-intro-quote">
            <blockquote>
              ความฝันมักจางไปเร็วหลังลืมตา จดไว้ตอนที่ยังจำได้
              จะเก็บรายละเอียดได้มากที่สุด
            </blockquote>
          </Reveal>
          <Reveal delay={0.1} className="lux-figure lux-intro-figure">
            <figure>
              <div className="lux-crop-wide">
                <Image
                  src="/archive/closed-eyes.jpg"
                  alt="ภาพพิมพ์หินใบหน้าหญิงหลับตา"
                  width={1889}
                  height={2250}
                  sizes="(max-width: 767px) 100vw, 42vw"
                />
              </div>
              <figcaption>Closed Eyes, Odilon Redon, 1890</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="lux-ritual" aria-labelledby="ritual-title">
        <div className="lux-ritual-text">
          <Reveal>
            <h2 id="ritual-title">หนึ่งคืน หนึ่งบันทึก</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p>
              ใช้เวลาไม่กี่นาทีตอนเช้า เล่าสิ่งที่จำได้
              แล้วรับบทอ่านที่ช่วยให้มองเห็นว่าใจกำลังรู้สึกอะไร
              ยิ่งบันทึกหลายคืน ภาพรวมก็ยิ่งชัด
            </p>
          </Reveal>
          <Reveal delay={0.16} className="lux-figure">
            <figure>
              <div className="lux-crop-tall">
                <Image
                  src="/archive/sleep-of-reason.jpg"
                  alt="ภาพพิมพ์กัดกรดชายหลับฟุบบนโต๊ะ รายล้อมด้วยนกฮูกและค้างคาว"
                  width={1920}
                  height={2904}
                  sizes="360px"
                />
              </div>
              <figcaption>
                The Sleep of Reason Produces Monsters, Goya, 1799
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lux-slip">
          <p className="lux-slip-title">สมุดความฝันของคุณ</p>
          <p>สิ่งที่เกิดขึ้นในหนึ่งบันทึก</p>
          {RITUAL.map((group) => (
            <div key={group.when}>
              <h3>{group.when}</h3>
              <ul>
                {group.rows.map(([what, value]) => (
                  <li key={what}>
                    <span>{what}</span>
                    <span>{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="lux-slip-total">
            <span>สมุดที่อ่านย้อนได้</span>
            <span>ส่วนตัว</span>
          </p>
        </Reveal>
      </section>

      <SampleReadings />

      <ClosingCall
        title={
          <>
            เมื่อคืนนี้
            <br />
            คุณฝันถึงอะไร
          </>
        }
      >
        เขียนไว้ก่อนที่มันจะจางไป ไม่ต้องสมัคร และไม่ต้องรู้ว่ามันแปลว่าอะไร
      </ClosingCall>
    </main>
  );
}
