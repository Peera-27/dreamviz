"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { DreamShards } from "@/components/home/dream-shards";
import { buttonClasses } from "@/components/ui/button";
import { FINE_POINTER, useMediaQuery } from "@/hooks/use-media-query";
import { EASE_OUT, fadeUpItem, staggerContainer } from "@/lib/motion";

/**
 * หัวหน้าแรก — ฉาก 3D ที่มีเศษความฝันลอยอยู่คนละระยะ
 *
 * ทุกชิ้นทยอยขึ้นตามลำดับที่ควรอ่าน: ป้าย → หัวเรื่อง → คำอธิบาย → ปุ่ม
 * ตาจึงถูกพาไปหยุดที่ปุ่มพอดีตอนที่แอนิเมชันจบ
 *
 * ความลึกมาจาก translateZ ของแต่ละชิ้น เมื่อฉากเอียงตามเมาส์
 * ชิ้นที่ z มากจะกวาดไปมามากกว่าชิ้นที่ z น้อยโดยอัตโนมัติ — parallax ฟรีจากเรขาคณิต
 */

/** ระยะความลึกของแต่ละชิ้น ไล่จากไกลไปใกล้ตา ปุ่มอยู่ใกล้ที่สุดเพราะเป็นสิ่งที่อยากให้กด */
const DEPTH = {
  badge: 20,
  lineBack: 45,
  lineFront: 75,
  lede: 30,
  actions: 95,
} as const;

export function HomeHero() {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER);
  const stageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const tiltEnabled = !reduced && finePointer;

  /**
   * เขียนมุมเอียงลง CSS custom property ตรงๆ ไม่ผ่าน state
   *
   * ถ้าใช้ useState ในลูป pointermove จะ re-render หกสิบครั้งต่อวินาที
   * ทั้งที่สิ่งที่เปลี่ยนคือตัวเลขสองตัวใน style — เป็นการจ่าย React reconciliation
   * ให้กับงานที่ CSS ทำเองได้ฟรี
   */
  const handlePointerMove = useCallback((event: React.PointerEvent) => {
    const stage = stageRef.current;
    const rect = rectRef.current;
    if (!stage || !rect) return;

    // อ่าน clientX/Y ตอนนี้เลย เพราะ event object ถูกนำกลับไปใช้ซ้ำก่อนเฟรมถัดไป
    const clientX = event.clientX;
    const clientY = event.clientY;

    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;

      // เอียงน้อยๆ พอ บล็อกกว้างเต็มจอที่เอียงแรงจะทำให้สระไทยที่ขอบอ่านไม่ออก
      stage.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
      stage.style.setProperty("--rx", `${((0.5 - py) * 6).toFixed(2)}deg`);
    });
  }, []);

  /** อ่านขนาดกล่องครั้งเดียวตอนเมาส์เข้า ถ้าอ่านทุกเฟรมจะเกิด forced reflow ทุกเฟรม */
  const handlePointerEnter = useCallback(() => {
    rectRef.current = stageRef.current?.getBoundingClientRect() ?? null;
  }, []);

  const handlePointerLeave = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--rx", "0deg");
    stage.style.setProperty("--ry", "0deg");
  }, []);

  // เฟรมที่ค้างอยู่ต้องถูกยกเลิกตอนถอดคอมโพเนนต์ ไม่งั้นมันจะไปแตะ DOM ที่ไม่มีแล้ว
  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      onPointerMove={tiltEnabled ? handlePointerMove : undefined}
      onPointerEnter={tiltEnabled ? handlePointerEnter : undefined}
      onPointerLeave={tiltEnabled ? handlePointerLeave : undefined}
      /**
       * perspective อยู่ที่ตัวครอบชั้นนี้ ส่วนการหมุนอยู่ชั้นใน
       * แยกกันเพราะ element ที่ถือ perspective ไม่ควรเป็นตัวเดียวกับที่หมุน
       * ไม่งั้นจุดมองจะหมุนตามไปด้วยแล้วความลึกจะเพี้ยน
       */
      className="scene relative py-20 sm:py-28"
    >
      <div className="scene-tilt relative">
        <DreamShards />

        <motion.div
          variants={staggerContainer(0.12, 0.1)}
          initial={reduced ? false : "hidden"}
          animate="show"
          className="relative text-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          <motion.span
            variants={fadeUpItem}
            style={{ z: DEPTH.badge }}
            className="border-glass-line bg-glass text-ink-muted inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
          >
            {/* ดาวหมุนช้าๆ ตลอด เป็นจุดเคลื่อนไหวเล็กๆ ที่บอกว่าหน้านี้ยัง "มีชีวิต" */}
            <motion.span
              aria-hidden
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              ✦
            </motion.span>
            โปรเจกต์เพื่อการศึกษา · ไม่ใช่เครื่องมือทางการแพทย์
          </motion.span>

          <h1
            className="mt-7 text-4xl leading-tight font-bold tracking-tight sm:text-6xl"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/**
             * สองบรรทัดอยู่คนละระยะ ระยะห่างของมันจึงกลายเป็นข้อมูลความลึก
             * ไม่ใช่แค่การจัดหน้า — บรรทัดล่างที่เป็นใจความหลักลอยใกล้ตาที่สุด
             */}
            <motion.span
              variants={fadeUpItem}
              style={{ z: DEPTH.lineBack }}
              className="text-ink block"
            >
              ความฝันเมื่อคืน
            </motion.span>
            <motion.span
              variants={fadeUpItem}
              style={{ z: DEPTH.lineFront }}
              className="text-aurora block"
            >
              กำลังบอกอะไรคุณอยู่
            </motion.span>
          </h1>

          <motion.p
            variants={fadeUpItem}
            style={{ z: DEPTH.lede }}
            className="text-ink-muted mx-auto mt-6 max-w-xl text-base leading-loose sm:text-lg"
          >
            เล่าสิ่งที่ฝันให้ AI ช่วยอ่าน แล้วเปลี่ยนความรู้สึกที่คลุมเครือ
            ให้กลายเป็นสิ่งที่มองเห็นและติดตามได้จริง
          </motion.p>

          <motion.div
            variants={fadeUpItem}
            style={{ z: DEPTH.actions, transformStyle: "preserve-3d" }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.div
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              <Link href="/analyze" className={buttonClasses({ size: "lg" })}>
                <span aria-hidden>✦</span> เริ่มวิเคราะห์ความฝัน
              </Link>
            </motion.div>

            <motion.div
              whileHover={reduced ? undefined : { scale: 1.04 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              <Link
                href="/about"
                className={buttonClasses({ variant: "secondary", size: "lg" })}
              >
                เกี่ยวกับโครงการ
              </Link>
            </motion.div>
          </motion.div>

          <motion.p
            variants={fadeUpItem}
            className="text-ink-muted mt-6 text-sm"
          >
            ใช้ได้ทันที ไม่ต้องสมัครสมาชิก ·
            บันทึกเก็บอยู่ในเบราว์เซอร์ของคุณเอง
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
