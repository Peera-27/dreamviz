"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Tilt } from "@/components/ui/tilt";
import { FINE_POINTER, useMediaQuery } from "@/hooks/use-media-query";
import { fadeUpItem, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

/**
 * ────────────────────────────────────────────────────────────
 * จอลอยที่มีคลิปเล่นวนข้างใน และรายการ "เศษความฝัน" ที่เลื่อนแบบมีแรงเหวี่ยง
 *
 * ที่มา: ดัดแปลงจากคอมโพเนนต์ scroll-locked-video-hero (เดิมเป็น music player hero)
 * ของเดิมเขียน inline style ทั้งไฟล์ ฝังสี cyan/amber ไว้ตรงๆ ใช้ฟอนต์ระบบ
 * และดัก wheel/touch ที่ระดับ window แล้ว preventDefault ทุกครั้ง
 *
 * สามข้อนั้นใช้กับเว็บนี้ตรงๆ ไม่ได้ จึงเปลี่ยนไว้ตามนี้:
 *
 *   1. สีทุกค่ามาจาก token ใน globals.css — ไม่มีเลขสีในไฟล์นี้เลย
 *      globals.css เขียนกฎนี้ไว้บรรทัดแรกๆ และมันไม่ใช่เรื่องความเป็นระเบียบเท่านั้น
 *      cyan/amber บนพื้นกระดาษครีมของธีมสว่างเหลือ contrast ไม่ถึงเกณฑ์ทั้งคู่
 *
 *   2. listener ผูกกับ "ตัวรายการ" ไม่ใช่ window และรายการหยุดที่ปลายทั้งสองข้าง
 *      ของเดิมวนไม่มีที่สิ้นสุด (mod) + preventDefault ทุกครั้ง = เอาเมาส์ไปค้าง
 *      บนรายการแล้วเลื่อนหน้าลงต่อไม่ได้เลย ซึ่งเป็นกับดัก ไม่ใช่ลูกเล่น
 *      ของนี่พอชนใบแรก/ใบสุดท้ายแล้วปล่อยการเลื่อนคืนให้หน้าเว็บ
 *
 *   3. เสียงคลิกปิดเป็นค่าเริ่มต้น มีปุ่มเปิด
 *      ของเดิมเปิดเสียงเองตอนผู้ใช้ขยับครั้งแรก เว็บที่คนเข้ามาตอนเพิ่งตื่น
 *      ไม่ควรส่งเสียงใส่โดยไม่ถาม — กลไกเสียงยังอยู่ครบ แค่ต้องกดเปิด
 *
 * ของเดิมมีปุ่มสลับธีมในตัวและปุ่มขยายเต็มจอ ถอดออกทั้งสอง:
 *   ธีม — เว็บนี้มีปุ่มสลับธีมที่ navbar อยู่แล้ว สองปุ่มที่ใช้คำเดียวกันแต่ทำคนละเรื่อง
 *         คือความสับสนที่แก้ไม่ได้ด้วยการเขียน label ให้ดีขึ้น
 *   เต็มจอ — ของเดิมทำด้วย position: fixed; inset: 0 ซึ่งลอยทับทั้ง viewport
 *         พอ hero อยู่บนหน้าที่มีเนื้อหาต่อ มันจะบังทุกอย่างขณะที่หน้าเลื่อนอยู่ข้างหลัง
 * ────────────────────────────────────────────────────────────
 */

/** ชื่อ token สีของแต่ละใบ ไม่ใช่ค่าสี — สลับธีมแล้วตามไปเอง */
export type FragmentTone = "accent" | "violet" | "calm" | "caution" | "alert";

export interface DreamFragment {
  id: string;
  /** สิ่งที่ฝัน ประโยคสั้นๆ แบบที่คนจำได้ตอนตื่น */
  title: string;
  /** อารมณ์ที่ค้างอยู่ คำเดียวหรือสองคำ */
  mood: string;
  tone: FragmentTone;
}

export interface ScrollLockedVideoHeroProps {
  /** คำอังกฤษสั้นๆ เหนือหัวเรื่อง ตามแพตเทิร์น Eyebrow ของเว็บ */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** ปุ่มหลัก/ปุ่มรอง — ส่งมาจากหน้า ไม่ฝังไว้ในนี้ */
  actions?: ReactNode;
  note?: ReactNode;
  fragments?: DreamFragment[];
  videoSrc?: string;
  posterSrc?: string;
  className?: string;
}

/**
 * ตัวอย่างที่เขียนขึ้นเอง ไม่ได้มาจากความฝันของใครจริง
 * เลือกเรื่องที่คนส่วนใหญ่เคยฝัน เพื่อให้คนที่เพิ่งเข้ามาเห็นว่า "ของแบบนี้ก็เล่าได้"
 * ก่อนจะกดเข้าไปเล่าเรื่องของตัวเอง
 */
const DEFAULT_FRAGMENTS: DreamFragment[] = [
  {
    id: "f1",
    title: "วิ่งไล่รถไฟที่ไม่เคยจอด",
    mood: "เร่งรีบ",
    tone: "caution",
  },
  {
    id: "f2",
    title: "บ้านเก่าที่มีห้องเพิ่มขึ้นเรื่อยๆ",
    mood: "สับสน",
    tone: "violet",
  },
  {
    id: "f3",
    title: "น้ำท่วมถึงเอวแต่ยังเดินต่อได้",
    mood: "อึดอัด",
    tone: "alert",
  },
  {
    id: "f4",
    title: "สอบวิชาที่ไม่เคยเข้าเรียน",
    mood: "กังวล",
    tone: "caution",
  },
  {
    id: "f5",
    title: "บินข้ามหลังคาตอนฟ้าเพิ่งสาง",
    mood: "ปลอดโปร่ง",
    tone: "calm",
  },
  {
    id: "f6",
    title: "คนที่ไม่ได้เจอนานมานั่งข้างๆ",
    mood: "คิดถึง",
    tone: "accent",
  },
  {
    id: "f7",
    title: "ลืมของสำคัญไว้ที่ไหนก็ไม่รู้",
    mood: "ค้างคาใจ",
    tone: "violet",
  },
  {
    id: "f8",
    title: "เดินอยู่ในเมืองที่ไม่มีใครเลย",
    mood: "เปล่าเปลี่ยว",
    tone: "violet",
  },
  { id: "f9", title: "พูดออกไปแล้วไม่มีเสียง", mood: "อัดอั้น", tone: "alert" },
  {
    id: "f10",
    title: "ตื่นซ้ำอีกชั้นหนึ่งในฝัน",
    mood: "ล้า",
    tone: "caution",
  },
  {
    id: "f11",
    title: "เก็บของที่หายไปนานได้คืน",
    mood: "โล่งใจ",
    tone: "calm",
  },
  {
    id: "f12",
    title: "กลับบ้านถูกทางในที่สุด",
    mood: "อบอุ่น",
    tone: "accent",
  },
];

const TONE_COLOR: Record<FragmentTone, string> = {
  accent: "var(--color-accent)",
  violet: "var(--color-violet-soft)",
  calm: "var(--color-calm)",
  caution: "var(--color-caution)",
  alert: "var(--color-alert)",
};

/**
 * ไล่เฉดของรูปย่อประจำใบ คำนวณจาก token ใบเดียวด้วย color-mix
 * ไม่เก็บคู่สีไว้เป็นค่าคงที่แบบของเดิม (colorA/colorB) เพราะคู่สีที่เขียนด้วยมือ
 * จะถูกต้องได้แค่ธีมเดียว — ผสมกับ --color-void ทำให้แต่ละธีมได้ปลายเข้มของตัวเอง
 */
function toneGradient(tone: FragmentTone): string {
  const c = TONE_COLOR[tone];
  return `linear-gradient(135deg, ${c}, color-mix(in oklab, ${c} 45%, var(--color-void)))`;
}
function toneGlow(tone: FragmentTone, percent: number): string {
  return `color-mix(in oklab, ${TONE_COLOR[tone]} ${percent}%, transparent)`;
}
/** ฟิล์มสีพื้นจอ ใช้ token เดียวกันทั้งสองธีม จึงเข้มขึ้นในธีมมืดและสว่างขึ้นในธีมสว่าง */
function veil(percent: number): string {
  return `color-mix(in oklab, var(--color-void) ${percent}%, transparent)`;
}

/**
 * ระยะห่างแต่ละแถว 66px ไม่ใช่ 60 อย่างของเดิม
 * แถวหนึ่งมีสองบรรทัด (เรื่องที่ฝัน + อารมณ์) และอักษรไทยซ้อนสระบนล่างได้สามชั้น
 * ที่ 60px วรรณยุกต์ของบรรทัดล่างเกือบชนสระล่างของบรรทัดบนตอนแถวถูกย่อ
 */
const ROW_HEIGHT = 66;
/** แถวที่ไกลกว่านี้จางหมดแล้ว ไม่ต้องเสียงานเขียน transform ให้ */
const VISIBLE_SPAN = 3.4;
/** ระยะที่ยังกดเลือกได้ — ใบถัดไปหนึ่งใบ ไกลกว่านั้นซ้อนกันจนกดพลาด */
const CLICKABLE_SPAN = 1.6;
const DAMPING = 0.93;
const SNAP_EASE = 0.22;
const MAX_VELOCITY = 14;
const WHEEL_GAIN = 0.05;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/**
 * เสียงคลิกของวงล้อ สังเคราะห์สดจาก noise ที่ผ่าน bandpass
 * ไม่มีไฟล์เสียงโดยตั้งใจ — ไฟล์เสียงสำหรับคลิกเดียวคือคำขอเน็ตที่ไม่คุ้ม
 * และเสียงสังเคราะห์ปรับความแรงตามความเร็วที่หมุนได้ ซึ่งไฟล์เดียวทำไม่ได้
 */
function playDetentClick(ctx: AudioContext, velocity: number): void {
  const at = ctx.currentTime;
  const strength = clamp(velocity, 0, 1);

  const size = Math.floor(ctx.sampleRate * 0.012);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.6);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 4200 + strength * 700;
  band.Q.value = 3;

  const gain = ctx.createGain();
  // เบากว่าของเดิมราวครึ่ง — คลิกที่ดังเท่าเดิมกลายเป็นเสียงรบกวนบนหน้าที่มีเนื้อหาต่อ
  gain.gain.setValueAtTime(0.055 + strength * 0.035, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.018);

  noise.connect(band);
  band.connect(gain);
  gain.connect(ctx.destination);
  noise.start(at);
}

export function ScrollLockedVideoHero({
  eyebrow,
  title,
  description,
  actions,
  note,
  fragments = DEFAULT_FRAGMENTS,
  videoSrc = "/hero.mp4",
  posterSrc = "/hero-poster.jpg",
  className,
}: ScrollLockedVideoHeroProps) {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER);
  const idPrefix = useId();

  const n = fragments.length;
  const maxOffset = (n - 1) * ROW_HEIGHT;

  const listRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const snapTargetRef = useRef<number | null>(null);
  const lastDetentRef = useRef(0);
  const draggingRef = useRef(false);
  const lastTouchYRef = useRef(0);
  const lastTouchTRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [announcement, setAnnouncement] = useState("");

  /**
   * โหมดโต้ตอบเต็มรูปแบบเปิดเฉพาะคนที่ไม่ได้ขอลดการเคลื่อนไหว
   *
   * คนที่ขอลดการเคลื่อนไหวได้รายการเรียบที่เลื่อนด้วยกลไกของเบราว์เซอร์เอง
   * ไม่ใช่กลไกเดิมที่ปิดแอนิเมชัน เพราะตัวกลไกเองคือ scroll-jacking
   * ซึ่งคือสิ่งที่ค่านั้นขอให้เลิกทำ ไม่ใช่ขอให้ทำเร็วขึ้น
   */
  const interactive = !reduced;
  const videoOn = showVideo && !videoFailed && !reduced;
  const activeFragment = fragments[activeIndex] ?? fragments[0];

  // ── เสียง ────────────────────────────────────────────────
  const fireClick = useCallback(
    (velocity: number) => {
      if (!soundOn) return;
      try {
        if (!audioCtxRef.current) {
          const Ctor =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (!Ctor) return;
          audioCtxRef.current = new Ctor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().then(
            () => playDetentClick(ctx, velocity),
            () => {},
          );
          return;
        }
        playDetentClick(ctx, velocity);
      } catch {
        // เบราว์เซอร์บล็อก AudioContext ก็ปล่อยให้รายการทำงานต่อแบบไม่มีเสียง
      }
    },
    [soundOn],
  );

  useEffect(() => {
    // ปิดเสียงแล้วต้องคืน AudioContext ไม่ใช่แค่หยุดเล่น — ของที่ยังเปิดอยู่กิน CPU ตลอด
    if (soundOn) return;
    const ctx = audioCtxRef.current;
    audioCtxRef.current = null;
    if (ctx) ctx.close().catch(() => {});
  }, [soundOn]);

  useEffect(() => {
    return () => {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx) ctx.close().catch(() => {});
    };
  }, []);

  // ── ลูปฟิสิกส์ + วาด ────────────────────────────────────
  /**
   * ลูปเดียวทำทั้งสองอย่าง ของเดิมแยกเป็นสอง requestAnimationFrame
   * ซึ่งแปลว่าฟิสิกส์เดินไปก่อนที่ตัววาดจะเห็นค่าใหม่อยู่หนึ่งเฟรมในบางจังหวะ
   * และเป็นสองคอลแบ็กต่อเฟรมทั้งที่งานทั้งก้อนใช้เวลาไม่ถึงหนึ่งมิลลิวินาที
   */
  useEffect(() => {
    if (!interactive) return;
    let raf = 0;

    const step = () => {
      raf = requestAnimationFrame(step);

      if (snapTargetRef.current !== null) {
        const target = snapTargetRef.current;
        offsetRef.current += (target - offsetRef.current) * SNAP_EASE;
        if (Math.abs(target - offsetRef.current) < 0.4) {
          offsetRef.current = target;
          snapTargetRef.current = null;
        }
      } else if (!draggingRef.current) {
        offsetRef.current += velocityRef.current;
        velocityRef.current *= DAMPING;
        if (Math.abs(velocityRef.current) < 0.02) velocityRef.current = 0;
      }

      /**
       * หยุดที่ปลาย ไม่วนกลับ (ของเดิมใช้ mod วนไม่มีที่สิ้นสุด)
       * รายการที่ไม่มีปลายคือรายการที่ไม่มีทางออก ซึ่งเป็นเหตุผลเดียวที่ของเดิม
       * ต้องยึดการเลื่อนทั้งหน้าไว้ — พอมีปลายแล้วก็ปล่อยคืนให้หน้าเว็บได้
       */
      const clamped = clamp(offsetRef.current, 0, maxOffset);
      if (clamped !== offsetRef.current) {
        offsetRef.current = clamped;
        velocityRef.current = 0;
        snapTargetRef.current = null;
      }

      const center = offsetRef.current / ROW_HEIGHT;

      for (let i = 0; i < n; i++) {
        const el = rowRefs.current[i];
        if (!el) continue;

        const d = i - center;
        const absD = Math.abs(d);

        if (absD > VISIBLE_SPAN) {
          // visibility ไม่ใช่ display — display: none ทำให้เบราว์เซอร์ทิ้ง layout แล้วคำนวณใหม่ทุกครั้งที่กลับมา
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
          continue;
        }

        el.style.visibility = "visible";
        el.style.transform =
          `translateY(${(d * ROW_HEIGHT).toFixed(1)}px) ` +
          `translateZ(${(-absD * 18).toFixed(1)}px) ` +
          `rotateX(${clamp(d * 9, -22, 22).toFixed(1)}deg) ` +
          `scale(${clamp(1 - absD * 0.09, 0.74, 1).toFixed(3)})`;
        el.style.opacity = clamp(1 - absD * 0.34, 0, 1).toFixed(3);
        el.style.pointerEvents = absD < CLICKABLE_SPAN ? "auto" : "none";
        el.style.zIndex = String(100 - Math.round(absD * 10));
      }

      const nearest = clamp(Math.round(center), 0, n - 1);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));

      const detent = Math.round(offsetRef.current / ROW_HEIGHT);
      if (detent !== lastDetentRef.current) {
        lastDetentRef.current = detent;
        fireClick(clamp(Math.abs(velocityRef.current) / ROW_HEIGHT, 0.15, 1));
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [interactive, n, maxOffset, fireClick]);

  // ── ล้อเมาส์และการลาก ผูกกับตัวรายการเท่านั้น ──────────
  useEffect(() => {
    const el = listRef.current;
    if (!el || !interactive) return;

    const atTop = () => offsetRef.current <= 0.5;
    const atBottom = () => offsetRef.current >= maxOffset - 0.5;

    const onWheel = (e: WheelEvent) => {
      /**
       * ชนปลายแล้ว "ไม่" preventDefault — ปล่อยให้เบราว์เซอร์เลื่อนหน้าต่อ
       * เป็นพฤติกรรมเดียวกับกล่อง overflow ปกติ (scroll chaining)
       * ผู้ใช้จึงไม่ต้องเรียนรู้อะไรใหม่ และไม่มีทางติดอยู่ในรายการ
       */
      if ((e.deltaY < 0 && atTop()) || (e.deltaY > 0 && atBottom())) return;

      e.preventDefault();
      snapTargetRef.current = null;
      velocityRef.current = clamp(
        velocityRef.current + e.deltaY * WHEEL_GAIN,
        -MAX_VELOCITY,
        MAX_VELOCITY,
      );
    };

    const onTouchStart = (e: TouchEvent) => {
      draggingRef.current = true;
      snapTargetRef.current = null;
      velocityRef.current = 0;
      lastTouchYRef.current = e.touches[0]?.clientY ?? 0;
      lastTouchTRef.current = performance.now();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!draggingRef.current) return;
      const y = e.touches[0]?.clientY ?? lastTouchYRef.current;
      const dy = lastTouchYRef.current - y;

      /**
       * touch-action: none บนตัวรายการ แปลว่าเบราว์เซอร์ไม่เลื่อนหน้าให้เองเลย
       * จึงต้องส่งส่วนที่เกินปลายคืนให้หน้าเว็บด้วยมือผ่าน scrollBy
       * ไม่ทำข้อนี้ = นิ้วที่ลากอยู่บนรายการพาหน้าเว็บไปไหนไม่ได้ ซึ่งคือกับดักเดิม
       */
      const next = offsetRef.current + dy;
      if (next < 0) {
        offsetRef.current = 0;
        window.scrollBy(0, next);
      } else if (next > maxOffset) {
        offsetRef.current = maxOffset;
        window.scrollBy(0, next - maxOffset);
      } else {
        e.preventDefault();
        offsetRef.current = next;
      }

      const t = performance.now();
      velocityRef.current = (dy / Math.max(1, t - lastTouchTRef.current)) * 16;
      lastTouchYRef.current = y;
      lastTouchTRef.current = t;
    };

    const onTouchEnd = () => {
      draggingRef.current = false;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [interactive, maxOffset]);

  /**
   * ประกาศให้โปรแกรมอ่านหน้าจอ หน่วง 400ms ก่อน
   * สะบัดรายการทีเดียวผ่านสิบใบ ถ้าประกาศทุกใบคนที่ใช้โปรแกรมอ่านหน้าจอ
   * จะได้ยินสิบประโยครัวๆ — รอให้นิ่งก่อนแล้วประกาศใบที่หยุดจริงใบเดียว
   */
  useEffect(() => {
    if (!interactive || !activeFragment) return;
    const timer = setTimeout(() => {
      setAnnouncement(`${activeFragment.title} · ${activeFragment.mood}`);
    }, 400);
    return () => clearTimeout(timer);
  }, [interactive, activeFragment]);

  /**
   * หยุดคลิปตอนเลื่อนผ่านไปแล้ว
   * hero อยู่บนสุดของหน้าที่มีเนื้อหาต่ออีกยาว คลิปที่ยังเล่นอยู่ตอนผู้ใช้อ่านส่วนล่าง
   * คือการถอดรหัสวิดีโอทิ้งเปล่าๆ กินแบตเตอรี่และ CPU โดยไม่มีใครเห็น
   */
  useEffect(() => {
    const el = screenRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── การควบคุม ────────────────────────────────────────────
  const goStep = useCallback(
    (dir: 1 | -1) => {
      const current = Math.round(offsetRef.current / ROW_HEIGHT);
      snapTargetRef.current = clamp((current + dir) * ROW_HEIGHT, 0, maxOffset);
      velocityRef.current = 0;
      fireClick(0.5);
    },
    [maxOffset, fireClick],
  );

  const goTo = useCallback(
    (index: number) => {
      snapTargetRef.current = clamp(index, 0, n - 1) * ROW_HEIGHT;
      velocityRef.current = 0;
      fireClick(0.5);
    },
    [n, fireClick],
  );

  /**
   * คีย์บอร์ดตามแพตเทิร์น listbox มาตรฐาน — ลูกศร Home End
   *
   * ของเดิมผูก Space/Enter ไว้กับเล่น/หยุดบน div ที่เป็น role="application"
   * ตรงนี้ไม่ผูก เพราะใน listbox ปุ่ม Space มีความหมายว่า "เลือก" อยู่แล้ว
   * เอาไปทำอย่างอื่นคือการสอนผู้ใช้ผิด และปุ่มเล่น/หยุดอยู่ถัดไปหนึ่ง Tab อยู่ดี
   */
  const onListKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        goStep(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        goStep(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(n - 1);
      }
    },
    [goStep, goTo, n],
  );

  /**
   * ฉากบังบนจอ ไม่ใช่ของประดับ
   *
   * คลิปมีจุดสว่างที่เปลี่ยนทุกเฟรม ถ้าวางตัวหนังสือทับตรงๆ จะมีบางช่วงของคลิป
   * ที่อ่านไม่ออกเสมอ ค่าที่ใช้เผื่อไว้ให้ "ทั้งสองธีม" ไม่ใช่ธีมมืดอย่างเดียว
   * เพราะในธีมสว่างฟิล์มนี้กลายเป็นครีม แล้วตัวอักษรที่เข้มต้องอาศัยมันเป็นพื้น
   * ช่วง 18–34% เว้นไว้บางสุดโดยตั้งใจ เป็นแถบเดียวที่เห็นคลิปเต็มๆ
   */
  const veilStyle: CSSProperties = {
    background: `linear-gradient(180deg, ${veil(58)} 0%, ${veil(24)} 20%, ${veil(22)} 34%, ${veil(58)} 52%, ${veil(92)} 100%)`,
  };

  return (
    <section
      className={cn(
        "relative grid items-center gap-12 pt-16 pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 lg:pt-24 lg:pb-28",
        className,
      )}
    >
      {/* ---------- คอลัมน์ซ้าย: เนื้อหาและปุ่ม ---------- */}
      <motion.div
        variants={staggerContainer(0.1, 0.08)}
        initial={reduced ? false : "hidden"}
        animate="show"
        className="text-center lg:text-left"
      >
        {eyebrow && <motion.div variants={fadeUpItem}>{eyebrow}</motion.div>}

        {/**
         * leading-[1.3] ตรงกับที่ globals.css ตั้งให้ h1-h3
         * อักษรไทยขนาดนี้มีสระบน วรรณยุกต์ และสระล่างซ้อนกันได้สามชั้น
         * แคบกว่านี้วรรณยุกต์บรรทัดล่างจะชนสระล่างของบรรทัดบน
         */}
        <motion.h1
          variants={fadeUpItem}
          className="mt-7 text-[2.5rem] leading-[1.3] sm:text-6xl lg:text-[3.5rem]"
        >
          {title}
        </motion.h1>

        {description && (
          <motion.p
            variants={fadeUpItem}
            className="text-ink-muted mx-auto mt-7 max-w-xl text-base leading-loose sm:text-lg lg:mx-0"
          >
            {description}
          </motion.p>
        )}

        {actions && (
          <motion.div
            variants={fadeUpItem}
            className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          >
            {actions}
          </motion.div>
        )}

        {note && (
          <motion.p
            variants={fadeUpItem}
            className="text-ink-subtle mt-7 text-sm leading-relaxed"
          >
            {note}
          </motion.p>
        )}
      </motion.div>

      {/* ---------- คอลัมน์ขวา: จอลอย ---------- */}
      <div ref={screenRef} className="relative mx-auto w-full max-w-[26rem]">
        {/**
         * แสงหลังจอ ทำให้จอดูลอยอยู่หน้าฉากหลังจริง ไม่ใช่รูปที่แปะติดพื้น
         * ใช้ token accent ไม่ใช่ cyan ของเดิม — ต้องเป็นสีเดียวกับหัวเรื่องทองทั้งเว็บ
         */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[112%] w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[52px]"
          style={{
            background:
              "radial-gradient(ellipse, color-mix(in oklab, var(--color-accent) 30%, transparent), transparent 68%)",
            opacity: "var(--aurora-opacity)",
          }}
        />

        <Tilt max={8}>
          {/**
           * rounded-card ไม่ใช่ค่าที่ตั้งเอง — .tilt-surface::after (ชั้นแสงที่ตกบนผิว
           * ตอนเอาเมาส์ชี้) ใช้ border-radius: var(--radius-card) ตายตัว
           * ถ้าจอโค้งคนละค่ากับมัน แสงจะล้นมุมการ์ดออกมาเป็นเสี้ยวสี่มุม
           */}
          <div className="border-glass-line-strong bg-void rounded-card relative aspect-[4/5] w-full overflow-hidden border shadow-[var(--shadow-lift)] sm:aspect-square">
            {/* ---------- ชั้นภาพ ---------- */}
            {videoOn ? (
              <SeamlessLoopVideo
                src={videoSrc}
                poster={posterSrc}
                playing={isPlaying && onScreen}
                crossfade={finePointer}
                onFail={() => setVideoFailed(true)}
              />
            ) : (
              <QuietBackdrop poster={reduced ? posterSrc : undefined} />
            )}

            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={veilStyle}
            />

            {/* ---------- ป้ายบนจอ ---------- */}
            <p className="text-ink-muted absolute inset-x-0 top-5 z-10 text-center text-[0.7rem] tracking-[0.24em] uppercase">
              Dream fragments
            </p>

            {/* ---------- รายการ ---------- */}
            {interactive ? (
              <>
                <span aria-live="polite" className="sr-only">
                  {announcement}
                </span>

                <div
                  ref={listRef}
                  role="listbox"
                  tabIndex={0}
                  aria-label="ตัวอย่างเศษความฝัน ใช้ลูกศรขึ้นลงเพื่อเลื่อน"
                  aria-activedescendant={`${idPrefix}-${activeIndex}`}
                  onKeyDown={onListKeyDown}
                  /**
                   * วงแหวนโฟกัสวาดเข้าข้างในด้วย outline-offset ติดลบ
                   * ค่าเริ่มต้นของเว็บคือ +2px ซึ่งอยู่นอกกล่อง แล้วการ์ดชั้นนอกมี
                   * overflow: hidden — วงแหวนจะถูกตัดหายไปสามด้าน
                   * คนที่ใช้คีย์บอร์ดจึงไม่เห็นว่าโฟกัสมาถึงรายการแล้ว
                   */
                  className="rounded-card absolute inset-x-0 bottom-[7.75rem] z-10 h-[46%] touch-none overflow-hidden focus-visible:[outline-offset:-4px]"
                >
                  {/**
                   * ชั้นนี้ถือ mask กับ perspective ไม่ใช่ตัวที่รับโฟกัสข้างบน
                   *
                   * mask ไล่จางที่ขอบบนล่างของกล่อง และมันจางทุกอย่างที่ element นั้นวาด
                   * รวมถึงวงแหวนโฟกัสของตัวมันเอง ถ้าเอา mask ไปไว้บนตัวที่รับโฟกัส
                   * ขอบบนกับขอบล่างของวงแหวนจะจางหายไปด้วย
                   *
                   * perspective ต้องอยู่ "ชั้นเดียวกับ mask" ไม่ใช่ชั้นนอกสุด
                   * เพราะ perspective มีผลกับลูกโดยตรงเท่านั้น ไม่ได้สืบทอดลงไปเรื่อยๆ
                   * ยกไปไว้ชั้นนอกแล้วแถวที่อยู่ลึกลงไปสองชั้นจะแบนหมด เหลือแต่เลื่อนขึ้นลง
                   *
                   * role="presentation" ทั้งสองชั้น เพื่อให้ assistive tech ยังอ่านว่า
                   * listbox เป็นเจ้าของ option โดยตรงตามที่สเปกกำหนด
                   */}
                  <div
                    role="presentation"
                    className="absolute inset-0"
                    style={{
                      perspective: "1500px",
                      perspectiveOrigin: "50% 30%",
                      maskImage:
                        "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                    }}
                  >
                    <div
                      role="presentation"
                      className="absolute inset-x-0 top-[30%] h-0"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {fragments.map((fragment, i) => (
                        <FragmentRow
                          key={fragment.id}
                          ref={(el) => {
                            rowRefs.current[i] = el;
                          }}
                          id={`${idPrefix}-${i}`}
                          fragment={fragment}
                          active={i === activeIndex}
                          playing={isPlaying}
                          onSelect={() => goTo(i)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <ScreenControls
                  fragment={activeFragment}
                  index={activeIndex}
                  total={n}
                  isPlaying={isPlaying}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onPrev={() => goStep(-1)}
                  onNext={() => goStep(1)}
                  soundOn={soundOn}
                  onToggleSound={() => setSoundOn((s) => !s)}
                  showVideo={showVideo}
                  onToggleVideo={() => setShowVideo((v) => !v)}
                />
              </>
            ) : (
              /**
               * โหมดลดการเคลื่อนไหว: รายการเรียบที่เลื่อนด้วยกลไกของเบราว์เซอร์
               * ไม่มี 3D ไม่มีแรงเหวี่ยง ไม่ยึดการเลื่อน และไม่มีปุ่มเล่น
               * เพราะไม่มีคลิปให้เล่น — ปุ่มที่ไม่ทำอะไรแย่กว่าไม่มีปุ่ม
               */
              <ul className="custom-scrollbar absolute inset-x-0 bottom-0 z-10 max-h-[64%] space-y-1.5 overflow-y-auto p-4">
                {fragments.map((fragment) => (
                  <li
                    key={fragment.id}
                    className="border-glass-line bg-glass flex items-center gap-3 rounded-xl border p-2.5"
                  >
                    <span
                      aria-hidden
                      className="h-9 w-9 shrink-0 rounded-lg"
                      style={{ background: toneGradient(fragment.tone) }}
                    />
                    <span className="min-w-0">
                      <span className="text-ink block truncate text-sm">
                        {fragment.title}
                      </span>
                      <span className="text-ink-subtle block text-xs">
                        {fragment.mood}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Tilt>
      </div>
    </section>
  );
}

export default ScrollLockedVideoHero;

/* ══════════════════════════════════════════════════════════ */

/**
 * คลิปเล่นวนแบบไม่มีรอยต่อ — วิดีโอสองตัวไล่ความทึบสลับกันก่อนถึงจุดจบ
 *
 * แอตทริบิวต์ loop ของ HTML ทำงานด้วยการ seek กลับไปที่ศูนย์ ซึ่งคือการหยุด
 * ถอดรหัสแล้วเริ่มใหม่ จึงเห็นเป็นสะดุดหนึ่งเฟรมทุกรอบ ไม่เกี่ยวกับว่าไฟล์ต่อกันดีแค่ไหน
 *
 * ราคาของวิธีนี้คือตัวถอดรหัสวิดีโอสองตัวพร้อมกัน มือถือหลายรุ่นจำกัดจำนวนไว้
 * และการไล่ความทึบ 60 ครั้งต่อวินาทีบนจอเล็กแทบมองไม่เห็นความต่าง
 * จึงเปิดเฉพาะเครื่องที่เป็นเมาส์จริง ที่เหลือใช้ loop ธรรมดาตัวเดียว
 *
 * คลิปนี้ muted ตายตัวและไม่มีปุ่มเสียงของตัวเอง — public/hero.mp4 เข้ารหัสด้วย -an
 * คือไม่มีแทร็กเสียงอยู่แล้ว สไลเดอร์ปรับเสียงวิดีโอของเดิมจึงเป็นปุ่มที่ไม่ทำอะไร
 */
const CROSSFADE_S = 1;

function SeamlessLoopVideo({
  src,
  poster,
  playing,
  crossfade,
  onFail,
}: {
  src: string;
  poster: string;
  playing: boolean;
  crossfade: boolean;
  onFail: () => void;
}) {
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef<"a" | "b">("a");
  const fadingRef = useRef(false);
  const [aOpacity, setAOpacity] = useState(1);
  const [bOpacity, setBOpacity] = useState(0);

  useEffect(() => {
    const both = [aRef.current, bRef.current].filter(
      (v): v is HTMLVideoElement => v !== null,
    );

    if (!playing) {
      both.forEach((v) => v.pause());
      return;
    }

    const active =
      crossfade && activeRef.current === "b" ? bRef.current : aRef.current;
    // play() คืน Promise ที่ reject ได้ถ้าเบราว์เซอร์ยังไม่ยอมเล่น ต้องรับไว้ ไม่งั้นเป็น unhandled rejection
    active?.play().catch(() => {});
  }, [playing, crossfade]);

  useEffect(() => {
    if (!crossfade) return;
    const a = aRef.current;
    const b = bRef.current;
    if (!a || !b) return;

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);

      const active = activeRef.current === "a" ? a : b;
      const idle = activeRef.current === "a" ? b : a;
      if (!active.duration || active.paused) return;

      const remaining = active.duration - active.currentTime;
      if (!fadingRef.current && remaining <= CROSSFADE_S) {
        fadingRef.current = true;
        idle.currentTime = 0;
        idle.play().catch(() => {});
      }
      if (!fadingRef.current) return;

      const t = clamp(1 - remaining / CROSSFADE_S, 0, 1);
      if (activeRef.current === "a") {
        setAOpacity(1 - t);
        setBOpacity(t);
      } else {
        setBOpacity(1 - t);
        setAOpacity(t);
      }

      if (remaining <= 0.05) {
        active.pause();
        fadingRef.current = false;
        activeRef.current = activeRef.current === "a" ? "b" : "a";
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [crossfade]);

  const base = "absolute inset-0 h-full w-full object-cover";

  return (
    <>
      <video
        ref={aRef}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="auto"
        loop={!crossfade}
        onError={onFail}
        className={base}
        style={crossfade ? { opacity: aOpacity } : undefined}
      />
      {crossfade && (
        <video
          ref={bRef}
          src={src}
          poster={poster}
          muted
          playsInline
          preload="auto"
          className={base}
          style={{ opacity: bOpacity }}
        />
      )}
    </>
  );
}

/**
 * ฉากหลังตอนปิดคลิป — ใช้ของที่เว็บมีอยู่แล้ว ไม่ประกาศคีย์เฟรมใหม่
 * aurora-blob / starfield / grain อยู่ใน globals.css และถูกใช้ทั้งเว็บ
 * เขียนชุดวงแหวนหมุนใหม่เฉพาะที่นี่จะได้บรรยากาศที่ไม่เข้ากับส่วนอื่นของเว็บ
 */
function QuietBackdrop({ poster }: { poster?: string }) {
  return (
    <div
      aria-hidden
      className="from-surface to-void absolute inset-0 bg-gradient-to-b"
    >
      {poster && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url("${poster}")` }}
        />
      )}

      <div
        className="absolute inset-[-20%] blur-[44px]"
        style={{ opacity: "var(--aurora-opacity)" }}
      >
        <div className="bg-accent aurora-blob absolute top-[-10%] left-[-10%] h-[55%] w-[65%]" />
        <div className="bg-violet aurora-blob absolute right-[-12%] bottom-[-8%] h-[50%] w-[60%] [animation-delay:-8s]" />
      </div>

      <div className="starfield absolute inset-0" />
      <div className="grain" />
    </div>
  );
}

/**
 * แถวเดียวในรายการ
 *
 * ใบที่อยู่กลางเท่านั้นที่ได้พื้นกระจกกับแสง ที่เหลือวางบนคลิปตรงๆ
 * มีแค่เงาตัวอักษรช่วยให้อ่านออก — ถ้าทุกใบมีพื้น จอจะกลายเป็นตารางทับคลิป
 * แล้วคลิปที่เป็นเหตุผลของทั้งชิ้นก็มองไม่เห็น
 *
 * React 19 ส่ง ref เป็น prop ธรรมดาได้ จึงไม่ต้องใช้ forwardRef
 */
function FragmentRow({
  ref,
  id,
  fragment,
  active,
  playing,
  onSelect,
}: {
  ref: (el: HTMLDivElement | null) => void;
  id: string;
  fragment: DreamFragment;
  active: boolean;
  playing: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      ref={ref}
      id={id}
      role="option"
      aria-selected={active}
      onClick={onSelect}
      style={{
        top: -ROW_HEIGHT / 2,
        height: ROW_HEIGHT,
        boxShadow: active
          ? `inset 0 0 0 1px ${toneGlow(fragment.tone, 45)}, 0 0 26px ${toneGlow(fragment.tone, 26)}`
          : undefined,
        // pointerEvents ถูกเขียนทับทุกเฟรมจากลูปวาด ตามระยะห่างจากกลางจอ
        pointerEvents: "none",
      }}
      className={cn(
        "absolute inset-x-[6%] flex origin-center cursor-pointer items-center gap-3 rounded-2xl px-2.5 transition-[background-color,box-shadow] duration-300",
        active
          ? "bg-glass backdrop-blur-md"
          : "bg-transparent [text-shadow:0_1px_6px_var(--color-void)]",
      )}
    >
      <span
        aria-hidden
        className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl"
        style={{
          background: toneGradient(fragment.tone),
          boxShadow: active
            ? `0 0 18px ${toneGlow(fragment.tone, 45)}`
            : undefined,
        }}
      >
        {/* แสงตกบนมุมซ้ายบนของรูปย่อ ขาวล้วนเพราะเป็น "แสง" ไม่ใช่สีของแบรนด์ */}
        <span
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(100% 0 0 / 35%), transparent 55%)",
          }}
        />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate",
            active
              ? "text-ink text-[0.95rem]"
              : "text-ink-muted text-[0.85rem]",
          )}
        >
          {fragment.title}
        </span>
        <span
          className={cn(
            "block truncate text-xs",
            active ? "text-ink-muted" : "text-ink-subtle",
          )}
        >
          {fragment.mood}
        </span>
      </span>

      {/**
       * แท่งคลื่นใช้ utility voice-bar ที่มีอยู่แล้วสำหรับปุ่มไมค์
       * คีย์เฟรมเดียวกันแปลว่า "กำลังทำงานอยู่" ทั้งเว็บ ไม่ใช่ภาษาใหม่เฉพาะที่นี่
       */}
      {active && (
        <span aria-hidden className="flex h-4 shrink-0 items-end gap-[3px]">
          {[0, 0.18, 0.36].map((delay) => (
            <span
              key={delay}
              className={cn("w-[3px] rounded-full", playing && "voice-bar")}
              style={{
                height: playing ? 16 : 4,
                background: TONE_COLOR[fragment.tone],
                animationDelay: `${delay}s`,
              }}
            />
          ))}
        </span>
      )}
    </div>
  );
}

/**
 * แถบควบคุมท้ายจอ
 *
 * ปุ่มทุกปุ่มสูง 44px ตามที่ Button ในเว็บนี้ตั้งไว้ (SIZES.md = min-h-11)
 * ของเดิมใช้ 40px และ 34px บนมือถือ ซึ่งต่ำกว่าเกณฑ์เป้าหมายสัมผัสทั้งสองค่า
 * ทุกปุ่มเป็นไอคอนล้วนจึงต้องมี aria-label — ไม่มีข้อความข้างในให้อ่าน
 *
 * ปุ่มก่อนหน้า/ถัดไป "ไม่" disabled ที่ปลาย ทั้งที่รายการหยุดจริง
 * เพราะปุ่มที่หายไปจากลำดับ Tab เวลาถึงปลายทำให้โฟกัสเด้งไปที่อื่นกลางทาง
 * ใช้ aria-disabled แทน: ยัง Tab ถึง ยังอ่านสถานะได้ แต่กดแล้วไม่เกิดอะไร
 */
function ScreenControls({
  fragment,
  index,
  total,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  soundOn,
  onToggleSound,
  showVideo,
  onToggleVideo,
}: {
  fragment: DreamFragment;
  index: number;
  total: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  showVideo: boolean;
  onToggleVideo: () => void;
}) {
  const atStart = index === 0;
  const atEnd = index === total - 1;
  const icon =
    "grid h-11 w-11 place-items-center rounded-full border transition-colors aria-disabled:opacity-35";

  return (
    <div className="absolute inset-x-0 bottom-0 z-20 p-4">
      <div className="border-glass-line bg-glass rounded-2xl border px-3 py-3 backdrop-blur-xl">
        <p className="text-ink truncate text-center text-sm">
          {fragment.title}
        </p>
        <p className="text-ink-subtle mt-0.5 truncate text-center text-xs">
          {fragment.mood} · {index + 1}/{total}
        </p>

        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={atStart ? undefined : onPrev}
            aria-disabled={atStart}
            aria-label="เศษความฝันก่อนหน้า"
            className={cn(
              icon,
              "border-glass-line text-ink-muted hover:text-ink",
            )}
          >
            <ChevronIcon direction="up" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "หยุดคลิป" : "เล่นคลิป"}
            className={cn(
              icon,
              "border-accent/45 bg-accent/18 text-accent hover:bg-accent/28",
            )}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <button
            type="button"
            onClick={atEnd ? undefined : onNext}
            aria-disabled={atEnd}
            aria-label="เศษความฝันถัดไป"
            className={cn(
              icon,
              "border-glass-line text-ink-muted hover:text-ink",
            )}
          >
            <ChevronIcon direction="down" />
          </button>

          {/* เส้นคั่นบอกว่าสองปุ่มขวาเป็นการตั้งค่า ไม่ใช่การเล่น */}
          <span aria-hidden className="bg-glass-line mx-1 h-7 w-px" />

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={
              soundOn ? "ปิดเสียงคลิกตอนเลื่อน" : "เปิดเสียงคลิกตอนเลื่อน"
            }
            className={cn(
              icon,
              soundOn
                ? "border-accent/45 text-accent"
                : "border-glass-line text-ink-subtle hover:text-ink",
            )}
          >
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </button>

          <button
            type="button"
            onClick={onToggleVideo}
            aria-pressed={showVideo}
            aria-label={showVideo ? "ปิดคลิปเพื่อประหยัดเน็ต" : "เปิดคลิป"}
            className={cn(
              icon,
              showVideo
                ? "border-accent/45 text-accent"
                : "border-glass-line text-ink-subtle hover:text-ink",
            )}
          >
            <FilmIcon crossed={!showVideo} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── ไอคอน: SVG ทั้งหมด ไม่ใช้อีโมจิ ─────────────────────── */

const STROKE = {
  width: 17,
  height: 17,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
} as const;

function ChevronIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg {...STROKE}>
      <path d={direction === "up" ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg {...STROKE} fill="currentColor" stroke="none">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg {...STROKE} fill="currentColor" stroke="none">
      <rect x="7" y="5.5" width="3.5" height="13" rx="1.2" />
      <rect x="13.5" y="5.5" width="3.5" height="13" rx="1.2" />
    </svg>
  );
}
function SoundOnIcon() {
  return (
    <svg {...STROKE}>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.2a10 10 0 0 1 0 13.6" />
    </svg>
  );
}
function SoundOffIcon() {
  return (
    <svg {...STROKE}>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M22 9l-6 6M16 9l6 6" />
    </svg>
  );
}
function FilmIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg {...STROKE}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M7 5v14M17 5v14" />
      {crossed && <path d="M3 20 21 4" />}
    </svg>
  );
}
