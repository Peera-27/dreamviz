"use client";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
const CHAPTERS = [
  {
    label: "THE WORLD WITHIN",
    title: (
      <>
        ทุกความฝัน
        <br />
        <em>มีเรื่องราวซ่อนอยู่</em>
      </>
    ),
    description: "ค่อย ๆ สำรวจโลกข้างใน ผ่านความฝันของคุณ",
  },
  {
    label: "LISTEN TO YOUR DREAMS",
    title: (
      <>
        ฟังความฝัน
        <br />
        <em>เข้าใจความรู้สึก</em>
      </>
    ),
    description: "ให้ AI ช่วยสะท้อนอารมณ์และสัญลักษณ์ที่คุณอาจมองข้าม",
  },
  {
    label: "A LITTLE CLOSER TO YOU",
    title: (
      <>
        รู้จักตัวเอง
        <br />
        <em>ทีละความฝัน</em>
      </>
    ),
    description: "บันทึกเรื่องราวของค่ำคืน แล้วมองเห็นใจตัวเองชัดขึ้น",
  },
];
export function HomeHero() {
  const track = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [chapter, setChapter] = useState(0);
  const [failed, setFailed] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    setChapter(Math.min(2, Math.floor(value * 3))),
  );
  useEffect(() => {
    if (reduced || failed) return;
    const media = video.current;
    if (!media) return;
    let frame = 0;
    const seek = () => {
      if (
        media.readyState < 2 ||
        media.seeking ||
        !Number.isFinite(media.duration)
      )
        return;
      const target = scrollYProgress.get() * Math.max(0, media.duration - 0.05);
      if (Math.abs(media.currentTime - target) > 0.035)
        media.currentTime = target;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(seek);
    };
    const unsubscribe = scrollYProgress.on("change", schedule);
    media.addEventListener("loadeddata", schedule);
    media.addEventListener("seeked", schedule);
    schedule();
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      media.removeEventListener("loadeddata", schedule);
      media.removeEventListener("seeked", schedule);
    };
  }, [reduced, failed, scrollYProgress]);
  return (
    <section
      ref={track}
      className="dream-track"
      aria-label="สำรวจโลกของความฝัน"
    >
      <div className="dream-stage">
        <motion.div
          className="dream-media"
          style={{ scale: reduced ? 1 : scale }}
          aria-hidden="true"
        >
          {!reduced && !failed && (
            <video
              ref={video}
              src="/dream-scroll.mp4"
              poster="/hero-poster.jpg"
              muted
              playsInline
              preload="auto"
              onError={() => setFailed(true)}
            />
          )}
        </motion.div>
        <div className="dream-veil" />
        <div className="hero-topline">
          <span>A SPACE FOR YOUR INNER WORLD</span>
          <span>EST. 2026</span>
        </div>
        <div className="dream-copy">
          <p className="editorial-label">✧ &nbsp; {CHAPTERS[chapter].label}</p>
          <motion.div
            key={chapter}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <h1>{CHAPTERS[chapter].title}</h1>
            <p className="hero-description">{CHAPTERS[chapter].description}</p>
          </motion.div>
          <Link className="dream-cta" href="/analyze">
            เล่าความฝันของคุณ <span aria-hidden="true">↗</span>
          </Link>
          <p className="hero-note">
            ไม่ต้องสมัครสมาชิก · เริ่มต้นได้ในไม่กี่นาที
          </p>
        </div>
        <div className="hero-bottomline">
          <a href="#discover" className="scroll-cue">
            เลื่อนเพื่อสำรวจ <span aria-hidden="true">↓</span>
          </a>
          <div
            className="chapter-indicator"
            aria-label={`ช่วงที่ ${chapter + 1} จาก 3`}
          >
            <span>0{chapter + 1}</span>
            <div>
              <motion.i style={{ scaleX: scrollYProgress }} />
            </div>
            <span>03</span>
          </div>
          <span className="hero-bottom-note">YOUR DREAMS. YOUR DISCOVERY.</span>
        </div>
      </div>
    </section>
  );
}
