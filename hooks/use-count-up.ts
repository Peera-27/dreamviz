"use client";

import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect } from "react";
import { EASE_OUT } from "@/lib/motion";

export interface UseCountUpOptions {
  /** จำนวนทศนิยม เช่น ค่าเฉลี่ยความเครียดใช้ 1 */
  decimals?: number;
  durationSeconds?: number;
}

/**
 * นับตัวเลขไต่ขึ้นไปหาค่าจริง
 *
 * คืนค่าเป็น MotionValue<string> ไม่ใช่ state ธรรมดา เพราะ framer-motion
 * เขียนค่าลง DOM ให้ตรงๆ ได้โดยไม่ต้อง render ใหม่ทุกเฟรม
 * ถ้าใช้ useState คอมโพเนนต์จะ re-render ราวหกสิบครั้งต่อวินาทีตลอดช่วงแอนิเมชัน
 *
 * ต้องเอาไปแสดงผ่าน motion component เท่านั้น (เช่น motion.span, motion.tspan)
 * แท็กธรรมดารับ MotionValue เป็นลูกไม่ได้
 */
export function useCountUp(
  target: number,
  { decimals = 0, durationSeconds = 0.9 }: UseCountUpOptions = {},
): MotionValue<string> {
  const reduced = useReducedMotion();

  // เริ่มที่ค่าจริงไปเลยเมื่อผู้ใช้ขอลดการเคลื่อนไหว จะได้ไม่มีเฟรมที่โชว์ศูนย์
  const value = useMotionValue(reduced ? target : 0);
  const text = useTransform(value, (v) => v.toFixed(decimals));

  useEffect(() => {
    if (reduced) {
      value.set(target);
      return;
    }

    const controls = animate(value, target, {
      duration: durationSeconds,
      ease: EASE_OUT,
    });
    return () => controls.stop();
  }, [target, reduced, durationSeconds, value]);

  return text;
}
