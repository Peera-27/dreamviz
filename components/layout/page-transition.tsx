"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * แอนิเมชันตอนเข้าหน้าใหม่ — จงใจไม่ใช้ AnimatePresence
 *
 * ใน App Router การทำ exit animation ต้องกักเนื้อหาเก่าไว้จนกว่าจะเล่นจบ
 * ซึ่งไปขวาง streaming ของ RSC และทำให้หน้าใหม่มาช้ากว่าเดิม
 * เปลี่ยน key ตาม pathname ให้ React เมานต์ใหม่แล้วเล่นแค่ขาเข้าอย่างเดียวคุ้มกว่า
 *
 * children ถูกส่งมาเป็น prop จึงยังเป็น server component ตามเดิม
 * ไฟล์นี้ที่เป็น "use client" ไม่ได้ลากทั้งเว็บมาเป็นฝั่งไคลเอนต์
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
