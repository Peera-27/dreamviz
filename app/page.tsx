import Link from "next/link";
import { HomeHero } from "@/components/home/home-hero";
import { Reveal } from "@/components/ui/reveal";
const STEPS = [
  [
    "01",
    "เริ่มจากสิ่งที่จำได้",
    "เล่าความฝัน",
    "พิมพ์หรือพูดเป็นภาษาไทย จะเป็นเรื่องราวยาว ๆ หรือเพียงภาพที่ติดอยู่ในใจ ก็เริ่มต้นได้",
  ],
  [
    "02",
    "มองลึกลงไปอีกนิด",
    "สำรวจความหมาย",
    "AI ช่วยอ่านสัญลักษณ์ สะท้อนอารมณ์ และประเมินความเครียดเบื้องต้นจากเรื่องราวของคุณ",
  ],
  [
    "03",
    "ค่อย ๆ รู้จักตัวเอง",
    "เชื่อมโยงแต่ละคืน",
    "เก็บความฝันไว้ในสมุดบันทึก แล้วดูแนวโน้มอารมณ์ย้อนหลังในพื้นที่ส่วนตัวของคุณ",
  ],
];
export default function HomePage() {
  return (
    <main className="editorial-home">
      <HomeHero />
      <section id="discover" className="discovery-section editorial-container">
        <Reveal>
          <p className="editorial-label">01 / THE IDEA</p>
          <div className="intro-grid">
            <h2>
              บางครั้ง ใจก็เล่าเรื่อง
              <br />
              ผ่าน<span>ความฝัน</span>
            </h2>
            <div>
              <p>
                ภาพที่เลือนราง ความรู้สึกที่ยังค้างอยู่
                หรือเรื่องราวที่อธิบายไม่ถูก
                ทุกอย่างอาจเป็นจุดเริ่มต้นของการเข้าใจตัวเอง
              </p>
              <p className="text-ink-subtle mt-5">
                DreamViz คือพื้นที่เล็ก ๆ ให้คุณหยุดฟัง บันทึก
                และสำรวจความฝันด้วยความช่วยเหลือจาก AI
              </p>
              <Link className="text-link" href="/about">
                ทำความรู้จัก DreamViz ↗
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      <section className="journey-section editorial-container">
        <div className="section-caption">
          <p className="editorial-label">02 / YOUR JOURNEY</p>
          <span>สามก้าวเล็ก ๆ สู่โลกข้างใน</span>
        </div>
        <div className="journey-grid">
          {STEPS.map(([number, eyebrow, title, description]) => (
            <Reveal key={number}>
              <article className="journey-card">
                <span className="journey-number">{number}</span>
                <div className={`crystal-symbol crystal-${number}`} aria-hidden>
                  <i />
                  <i />
                  <i />
                </div>
                <p className="editorial-label">{eyebrow}</p>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="dream-example editorial-container">
        <Reveal>
          <div className="example-grid">
            <div>
              <p className="editorial-label">03 / A GLIMPSE INSIDE</p>
              <h2>
                จากภาพในฝัน
                <br />
                สู่ความรู้สึกที่<span>มองเห็น</span>
              </h2>
              <p className="text-ink-muted leading-loose">
                ไม่จำเป็นต้องเข้าใจทุกอย่างในทันที
                <br />
                แค่เริ่มสังเกตว่าใจคุณกำลังรู้สึกอะไร
              </p>
              <Link href="/analyze" className="text-link">
                ลองสำรวจความฝันของคุณ ↗
              </Link>
            </div>
            <div className="dream-preview">
              <div className="preview-heading">
                <span>✧ DREAM JOURNAL</span>
                <span>ตัวอย่างประกอบ</span>
              </div>
              <blockquote>
                “ฝันว่าบินอยู่เหนือเมือง
                <br />
                ตอนที่ฟ้ากำลังจะสาง”
              </blockquote>
              <div className="preview-tags">
                <span>อิสระ</span>
                <span>ความหวัง</span>
                <span>การเริ่มต้น</span>
              </div>
              <p>
                การบินอาจสะท้อนความปรารถนาที่จะก้าวข้ามข้อจำกัด
                และเปิดพื้นที่ให้กับสิ่งใหม่ในชีวิต
              </p>
              <div className="preview-foot">
                ตัวอย่างที่เขียนขึ้นเพื่อแสดงรูปแบบผลลัพธ์
              </div>
            </div>
          </div>
        </Reveal>
      </section>
      <section className="closing-section">
        <Reveal>
          <p className="editorial-label">EVERY DREAM IS A NEW BEGINNING</p>
          <h2>
            เมื่อคืนนี้
            <br />
            <span>คุณฝันถึงอะไร</span>
          </h2>
          <Link className="dream-cta" href="/analyze">
            เริ่มบันทึกความฝัน <span aria-hidden>↗</span>
          </Link>
          <p className="text-ink-subtle mt-6 text-sm">
            บันทึกอยู่ในเบราว์เซอร์ของคุณ · ข้อความถูกส่งให้ AI เมื่อกดวิเคราะห์
          </p>
        </Reveal>
      </section>
    </main>
  );
}
