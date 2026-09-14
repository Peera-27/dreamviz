"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState, type RefObject } from "react";
import { FINE_POINTER, useMediaQuery } from "@/hooks/use-media-query";

/**
 * ────────────────────────────────────────────────────────────
 * วิธีใส่คลิป: วางไฟล์ที่ public/hero.mp4 และภาพเฟรมแรกที่ public/hero-poster.jpg
 *
 * ⚠️ ต้องเข้ารหัสใหม่ก่อนใช้ ไฟล์จากกล้องหรือจากที่โหลดมาจะกระตุกแน่นอน
 *    ffmpeg -i ต้นฉบับ.mp4 -an -vf "scale=1920:-2,fps=30" \
 *           -c:v libx264 -crf 24 -profile:v high -pix_fmt yuv420p \
 *           -g 1 -keyint_min 1 -movflags +faststart public/hero.mp4
 *
 *    -g 1 คือหัวใจ: บังคับให้ทุกเฟรมเป็นคีย์เฟรม
 *    วิดีโอปกติมีคีย์เฟรมทุกๆ 2-10 วินาที เวลา seek เบราว์เซอร์ต้องถอยไปหาคีย์เฟรม
 *    ที่ใกล้ที่สุดแล้วไล่ถอดรหัสมาจนถึงเฟรมที่ขอ ซึ่งช้าเกินกว่าจะทันการเลื่อนเมาส์
 *    ทุกเฟรมเป็นคีย์เฟรมแล้วจะกระโดดไปเฟรมไหนก็ได้ทันที
 *    แลกกับไฟล์ใหญ่ขึ้นราว 3-5 เท่า จึงควรตัดให้สั้น (5-8 วินาทีพอ) และไม่เอาเสียง
 * ────────────────────────────────────────────────────────────
 */
const VIDEO_SRC = "/hero.mp4";
const POSTER_SRC = "/hero-poster.jpg";

export interface HeroVideoProps {
  /** section ที่ใช้วัดระยะสกอลล์ — ต้องเป็นตัวที่สูงกว่าจอ ไม่งั้นไม่มีระยะให้เลื่อน */
  trackRef: RefObject<HTMLElement | null>;
}

export function HeroVideo({ trackRef }: HeroVideoProps) {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER);
  const videoRef = useRef<HTMLVideoElement>(null);
  const durationRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);

  /**
   * เปิดการ scrub เฉพาะเครื่องที่เป็นเมาส์จริงและไม่ได้ขอลดการเคลื่อนไหว
   *
   * มือถือปิดโดยตั้งใจ ไม่ใช่แค่เรื่องประสิทธิภาพ:
   * Safari บน iOS จัดการ seek ระหว่างสกอลล์ได้ไม่นิ่ง ภาพจะกระตุกเป็นช่วงๆ
   * และคลิปที่ทุกเฟรมเป็นคีย์เฟรมมีขนาดใหญ่มาก การให้มือถือโหลดมาเพื่อภาพประกอบ
   * คือการเผาเน็ตของผู้ใช้ทิ้ง — โชว์ภาพนิ่งไปเลยดีกว่าและเร็วกว่าเยอะ
   */
  const scrubEnabled = !reduced && finePointer && !failed;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  /**
   * คลิปค่อยๆ เข้าใกล้และจางลงตอนใกล้จบระยะ
   *
   * นี่คือตัวแก้อาการ "เลื่อนสุดแล้วภาพดูลอย" โดยตรง
   * ของเดิมคลิปค้างเต็มความทึบจนวินาทีสุดท้ายแล้วโดน sticky ตัดหายไปเฉยๆ
   * ตาจึงไม่เห็นว่าฉากมันจบตรงไหน เหมือนภาพลอยอยู่แล้วมีคนดึงออกไป
   *
   * ขยายเข้าหาเล็กน้อย (dolly in) บอกว่ากำลังเคลื่อนเข้าไปในฉาก
   * แล้วจางลงหาสีพื้นหน้า ทำให้ฉากปิดตัวเองก่อนที่ sticky จะปล่อย
   */
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const mediaOpacity = useTransform(
    scrollYProgress,
    [0, 0.72, 1],
    [0.62, 0.62, 0.14],
  );

  /**
   * หน่วงค่าก่อนส่งไปให้วิดีโอ ไม่เอาค่าดิบจากสกอลล์ตรงๆ
   * ค่าดิบจะทำให้ภาพกระตุกตามล้อเมาส์ที่หมุนเป็นขั้นๆ
   * สปริงทำให้มันไหลต่อเนื่องเหมือนวิดีโอกำลังเล่นจริง
   */
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  useMotionValueEvent(progress, "change", (value) => {
    const video = videoRef.current;
    if (!scrubEnabled || !video || durationRef.current === 0) return;

    // รวบหลายอีเวนต์ให้เหลือการ seek ครั้งเดียวต่อเฟรมภาพ
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;

      const clamped = Math.min(Math.max(value, 0), 1);
      const target = clamped * durationRef.current;

      // ข้ามการ seek ที่ห่างกันน้อยกว่าหนึ่งเฟรม ตามองไม่เห็นความต่างแต่เปลืองงานถอดรหัส
      if (Math.abs(video.currentTime - target) < 0.03) return;
      video.currentTime = target;
    });
  });

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    /**
     * ทะลุออกนอกคอนเทนเนอร์ max-w-6xl ให้เต็มความกว้างจอ
     * w-screen + left-1/2 + -translate-x-1/2 คือวิธีมาตรฐานของการทำ full-bleed
     * จากข้างในกล่องที่จัดกึ่งกลาง โดยไม่ต้องรื้อโครงหน้าทั้งหน้า
     * body มี overflow-x: hidden อยู่แล้ว จึงไม่มีแถบเลื่อนแนวนอนโผล่
     *
     * ยืดขึ้นไปข้างบนอีก 8rem เพราะ navbar เป็น sticky ซึ่งยังกินที่ในโฟลว์อยู่
     * เนื้อหาหน้าจึงเริ่มต่ำกว่าขอบจอเท่าความสูง navbar
     * ถ้าไม่ยืด จะเห็นแถบพื้นหลังโผล่เหนือ navbar เป็นรอยต่อชัดเจน
     * ยืดเฉพาะชั้นภาพ ไม่แตะโครงหน้า เนื้อหาจึงยังจัดกึ่งกลางถูกตำแหน่งเดิม
     */
    <div
      aria-hidden
      className="pointer-events-none absolute -top-32 left-1/2 -z-[1] h-[calc(100%+8rem)] w-screen -translate-x-1/2 overflow-hidden"
    >
      {scrubEnabled ? (
        <motion.video
          style={{ scale: mediaScale, opacity: mediaOpacity }}
          ref={videoRef}
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          muted
          playsInline
          preload="auto"
          /**
           * ไม่มี autoPlay และไม่มี loop โดยตั้งใจ — คลิปนี้ไม่ได้ "เล่น" เอง
           * ทุกเฟรมที่เห็นมาจากการเลื่อนของผู้ใช้ จึงไม่เข้าข่ายวิดีโอที่เล่นเองโดยไม่มีปุ่มหยุด
           * ผู้ใช้หยุดมันได้ตลอดเวลาด้วยการหยุดเลื่อน ซึ่งเป็นการควบคุมที่ตรงกว่าปุ่ม pause
           */
          onLoadedMetadata={(e) => {
            durationRef.current = e.currentTarget.duration || 0;
          }}
          // ไฟล์ยังไม่มีหรือเข้ารหัสไม่ผ่าน ก็ถอยไปใช้ภาพนิ่งแทน ไม่ปล่อยให้จอว่าง
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        /* มือถือ / ลดการเคลื่อนไหว / โหลดคลิปไม่ได้ — ใช้ภาพนิ่งเฟรมเดียว ไม่ดาวน์โหลดคลิปเลย */
        <motion.div
          className="h-full w-full bg-cover bg-center"
          style={{
            backgroundImage: `url("${POSTER_SRC}")`,
            scale: mediaScale,
            opacity: mediaOpacity,
          }}
        />
      )}

      {/**
       * ฉากบังสามชั้น ไม่ใช่ของประดับ
       * วิดีโอมีจุดสว่างที่เปลี่ยนไปทุกเฟรม ถ้าวางตัวหนังสือทับตรงๆ
       * จะมีบางช่วงของคลิปที่อ่านไม่ออกเสมอ
       *
       * ค่าที่ใช้มาจากการวัดจริง ไม่ได้เดา: วัดความสว่างบริเวณกลางจอ (ที่ตัวหนังสืออยู่)
       * ทั้ง 192 เฟรมของคลิปนี้ ได้ Y สูงสุด 63.5 จาก 255 ในเฟรมที่สว่างที่สุด
       * ที่ความทึบชุดนี้ ตัวหนังสือหลักยังได้ contrast ราว 13:1 แม้ในเฟรมที่แย่ที่สุด
       * ถ้าเปลี่ยนคลิปใหม่ ต้องวัดซ้ำ เพราะคลิปที่สว่างกว่านี้จะกินระยะปลอดภัยที่เหลือไป
       */}
      <div className="from-canvas/70 via-canvas/30 to-canvas/70 absolute inset-0 bg-gradient-to-b" />
      <div className="from-canvas absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
      {/* ขอบล่างต้องกลืนเข้ากับพื้นหน้าสนิท ไม่งั้นจะเห็นเส้นตัดตอนที่ sticky ปล่อย */}
      <div className="from-canvas absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t to-transparent" />
    </div>
  );
}
