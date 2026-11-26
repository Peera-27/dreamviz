"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type KeyboardEvent } from "react";
import { Reveal } from "@/components/ui/reveal";

/** ตัวอย่างที่เขียนขึ้นเพื่อแสดงรูปแบบผลลัพธ์ ไม่ใช่ความฝันหรือผลวิเคราะห์ของผู้ใช้จริง */
const SAMPLES = [
  {
    tab: "บินเหนือเมือง",
    dream: "“ฝันว่าบินอยู่เหนือเมือง ตอนที่ฟ้ากำลังจะสาง”",
    insight:
      "การบินมักสะท้อนความอยากก้าวข้ามข้อจำกัดบางอย่างในชีวิต ส่วนฟ้าที่กำลังสางบอกถึงความหวังว่าจะมีสิ่งใหม่เริ่มต้น ความฝันนี้มีน้ำเสียงเบาและเปิดกว้าง",
    symbols: "การบิน · รุ่งสาง",
    mood: "ความหวัง",
    stress: "3 จาก 10",
    image: { src: "/archive/draper-moon.jpg", alt: "ภาพถ่ายดวงจันทร์ภาพแรกของโลก โดย John W. Draper ปี 1840" },
  },
  {
    tab: "ฟันหลุด",
    dream: "“ฝันว่าฟันค่อย ๆ หลุดทีละซี่ ขณะกำลังคุยกับคนแปลกหน้า”",
    insight:
      "ฟันหลุดมักผูกกับความกังวลเรื่องภาพลักษณ์หรือการสื่อสาร การคุยกับคนแปลกหน้าอาจสะท้อนสถานการณ์ใหม่ที่คุณยังไม่แน่ใจว่าจะวางตัวอย่างไร",
    symbols: "ฟัน · คนแปลกหน้า",
    mood: "กังวล",
    stress: "6 จาก 10",
    image: { src: "/archive/closed-eyes.jpg", alt: "ภาพพิมพ์หินใบหน้าหลับตา Closed Eyes โดย Odilon Redon ปี 1890" },
  },
  {
    tab: "ประตูที่ล็อก",
    dream: "“ฝันว่าเดินหาห้องสอบในตึกที่ไม่รู้จัก แต่ทุกประตูล็อกหมด”",
    insight:
      "การหาทางไม่เจอและประตูที่เปิดไม่ออกมักสะท้อนแรงกดดันจากเส้นตายหรือความคาดหวัง ลองสังเกตว่าช่วงนี้มีเรื่องไหนที่รู้สึกว่ายังไม่พร้อม",
    symbols: "ห้องสอบ · ประตู",
    mood: "กดดัน",
    stress: "7 จาก 10",
    image: { src: "/archive/homage-to-goya.jpg", alt: "ภาพพิมพ์หิน In My Dream I Saw in the Heavens a Mysterious Countenance โดย Odilon Redon ปี 1885" },
  },
];

export function SampleReadings() {
  const [active, setActive] = useState(0);
  const id = useId();
  const sample = SAMPLES[active];

  // ลูกศรซ้ายขวาเลื่อนแท็บตามแบบแผน tablist
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + SAMPLES.length) % SAMPLES.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <section className="lux-reading" aria-labelledby={`${id}-title`}>
      <div className="lux-reading-plate">
        {SAMPLES.map((s, i) => (
          <Image
            key={s.tab}
            src={s.image.src}
            alt={i === active ? s.image.alt : ""}
            aria-hidden={i !== active}
            data-active={i === active}
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
          />
        ))}
      </div>

      <div className="lux-reading-body">
        <Reveal>
          <h2 id={`${id}-title`}>ลองอ่านตัวอย่าง จากสามความฝัน</h2>
          <p className="text-ink-muted mt-3 text-[0.9375rem]">
            ตัวอย่างที่เขียนขึ้นเพื่อแสดงรูปแบบผลลัพธ์ที่คุณจะได้รับ
          </p>
          <div className="lux-tabs" role="tablist" aria-label="ตัวอย่างความฝัน" onKeyDown={onKey}>
            {SAMPLES.map((s, i) => (
              <button
                key={s.tab}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${id}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </Reveal>

        <div
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${active}`}
          className="lux-reading-panel"
          key={active}
        >
          <Reveal>
            <blockquote>{sample.dream}</blockquote>
          </Reveal>
          <Reveal delay={0.08}>
            <p>{sample.insight}</p>
            <dl className="lux-reading-meta">
              <div>
                <dt>สัญลักษณ์</dt>
                <dd>{sample.symbols}</dd>
              </div>
              <div>
                <dt>อารมณ์เด่น</dt>
                <dd>{sample.mood}</dd>
              </div>
              <div>
                <dt>ระดับความเครียด</dt>
                <dd>{sample.stress}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.16} className="lux-reading-actions">
          <Link href="/analyze" className="lux-cell is-primary">
            ลองกับความฝันของคุณ <span aria-hidden="true">→</span>
          </Link>
          <Link href="/about" className="lux-cell is-quiet">
            อ่านเรื่องโครงการ <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
