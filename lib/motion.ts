import type { Transition, Variants } from "framer-motion";

/**
 * ค่ากลางของแอนิเมชันทั้งเว็บ
 *
 * เว็บนี้มีการเคลื่อนไหวเยอะมากโดยตั้งใจ ซึ่งจะดูมั่วทันทีถ้าแต่ละชิ้น
 * ใช้ความเร็วและเส้นโค้งของตัวเอง รวมไว้ที่เดียวแล้วทุกอย่างจะรู้สึกเป็นชุดเดียวกัน
 *
 * EASE_OUT เป็นเส้นโค้งหลัก: พุ่งออกเร็วแล้วค่อยๆ หยุด
 * ให้ความรู้สึก "มาถึงแล้ว" มากกว่า ease ปกติที่ดูเนือยตอนท้าย
 */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** สำหรับของที่ต้องเด้งนิดๆ เช่น ป้ายที่โผล่มาทีละอัน */
export const SPRING_SOFT: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 30,
};

/**
 * ตัวครอบที่สั่งให้ลูกๆ ทยอยโผล่ตามกัน
 * ตัวมันเองไม่ขยับ ทำหน้าที่จับเวลาให้ลูกอย่างเดียว
 */
export function staggerContainer(stagger = 0.07, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  };
}

/** ลูกของ staggerContainer — ลอยขึ้นพร้อมจางเข้า */
export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE_OUT },
  },
};

/** ลูกที่โผล่มาแบบขยายตัว ใช้กับป้ายและชิปที่เล็กพอจะไม่กวนสายตา */
export const popItem: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: SPRING_SOFT },
};

/** ลูกที่เลื่อนเข้ามาจากซ้าย ใช้กับรายการที่อ่านเรียงลงมาเป็นแถว */
export const slideInItem: Variants = {
  hidden: { opacity: 0, x: -14 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: EASE_OUT },
  },
};
