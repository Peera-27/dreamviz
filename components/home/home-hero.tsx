"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { EASE_OUT } from "@/lib/motion";

/**
 * ฮีโร่แบบชื่อหนัง: คลิปเต็มจอ ชื่อแบรนด์วางบนขอบล่างกว้างจากขอบถึงขอบ
 * คลิปขยายช้าๆ ตามการเลื่อน ส่วนตัวหนังสืออยู่นิ่ง ไม่ทับภาพตรงกลาง
 */
export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1.1, delay, ease: EASE_OUT },
        };

  return (
    <section ref={ref} className="lux-hero">
      <motion.div
        className="lux-hero-media"
        style={{ scale: reduced ? 1 : scale }}
        aria-hidden="true"
      >
        {!reduced && (
          <video
            src="/star-trails.mp4"
            poster="/star-trails-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        )}
      </motion.div>
      <div className="lux-hero-scrim" />
      <div className="lux-hero-copy">
        <div className="lux-hero-row">
          <motion.p {...rise(0.25)}>
            สมุดบันทึกความฝันภาษาไทย ที่มี AI ช่วยอ่านสัญลักษณ์ อารมณ์
            และความเครียดของแต่ละคืน
          </motion.p>
          <motion.p {...rise(0.4)} className="lux-hero-aside">
            ไม่ต้องสมัคร
            <br />
            บันทึกอยู่ในเบราว์เซอร์ของคุณ
          </motion.p>
        </div>
        <motion.h1 {...rise(0.05)}>DreamViz</motion.h1>
      </div>
    </section>
  );
}
