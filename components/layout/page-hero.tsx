import Image from "next/image";
import type { ReactNode } from "react";

export interface PageHeroProps {
  title: ReactNode;
  lead: ReactNode;
  /** ข้อความเล็กมุมขวา ซ่อนบนมือถือ */
  aside?: ReactNode;
  /** คลิปวนเงียบ ใส่ชื่อฐาน เช่น "/video/tree" (ต้องมี -4k.mp4 และ -1080.mp4) ใช้ image เป็นเฟรมแรก */
  video?: string;
  /** ภาพนิ่ง หรือเฟรมแรกของคลิป */
  image: string;
  alt?: string;
  /** จุดโฟกัสของภาพตอนครอป เช่น "50% 30%" */
  position?: string;
  /** ภาพพิมพ์เก่าใช้ขาวดำเหมือนหน้าแรก */
  mono?: boolean;
  /** เตี้ยลงสำหรับหน้าที่ต้องถึงเครื่องมือเร็ว */
  compact?: boolean;
}

/**
 * คลิปพื้นหลังวนเงียบ: จอกว้างตั้งแต่ 1024px ได้ไฟล์ 4K มือถือได้ 1080p
 * เบราว์เซอร์จะเลือก <source> ตัวแรกที่ media ตรง
 */
export function LoopVideo({ src, poster }: { src: string; poster: string }) {
  return (
    <video
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
    >
      <source src={`${src}-4k.mp4`} type="video/mp4" media="(min-width: 1024px)" />
      <source src={`${src}-1080.mp4`} type="video/mp4" />
    </video>
  );
}

/**
 * ฮีโร่ของหน้ารอง: ภาษาเดียวกับหน้าแรก (ภาพเต็มกว้าง ชื่อวางบนขอบล่าง)
 * แต่เตี้ยกว่า เพื่อให้เนื้อหาของหน้านั้นโผล่ในจอแรก
 *
 * การเคลื่อนไหวเป็น CSS ล้วน: ตัวหนังสืออยู่ใน HTML ตั้งแต่เฟรมแรก
 * และคนที่ขอลดการเคลื่อนไหวจะเห็นหน้าที่เสร็จแล้วทันที (ดู .page-hero ใน globals.css)
 */
export function PageHero({
  title,
  lead,
  aside,
  video,
  image,
  alt = "",
  position = "50% 50%",
  mono = false,
  compact = false,
}: PageHeroProps) {
  return (
    <header className="page-hero" data-compact={compact || undefined}>
      <div className="page-hero-media" data-mono={mono || undefined}>
        <Image
          src={image}
          alt={alt}
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: position }}
        />
        {video && <LoopVideo src={video} poster={image} />}
      </div>
      <div className="page-hero-scrim" />
      <div className="page-hero-copy">
        <h1>{title}</h1>
        <div className="page-hero-row">
          <p>{lead}</p>
          {aside && <p className="page-hero-aside">{aside}</p>}
        </div>
      </div>
    </header>
  );
}
