"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { EASE_OUT, fadeUpItem, staggerContainer } from "@/lib/motion";

/**
 * หัวหน้าแรก — แยกออกมาเป็น client component เพราะต้องใช้ framer-motion
 * ส่วนที่เหลือของหน้าแรกยังเป็น server component ตามเดิม
 *
 * ทุกชิ้นทยอยขึ้นตามลำดับที่ควรอ่าน: ป้ายกำกับ → หัวเรื่อง → คำอธิบาย → ปุ่ม
 * ตาจึงถูกพาไปหยุดที่ปุ่มพอดีตอนที่แอนิเมชันจบ
 */
export function HomeHero() {
  const reduced = useReducedMotion();

  return (
    <section className="py-20 text-center sm:py-28">
      <motion.div
        variants={staggerContainer(0.12, 0.1)}
        initial={reduced ? false : "hidden"}
        animate="show"
      >
        <motion.span
          variants={fadeUpItem}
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

        <h1 className="mt-7 text-4xl leading-tight font-bold tracking-tight sm:text-6xl">
          {/* สองบรรทัดขึ้นแยกกัน ให้บรรทัดที่เป็นใจความหลักมาถึงทีหลังและค้างสายตาไว้ */}
          <motion.span variants={fadeUpItem} className="text-ink block">
            ความฝันเมื่อคืน
          </motion.span>
          <motion.span variants={fadeUpItem} className="text-aurora block">
            กำลังบอกอะไรคุณอยู่
          </motion.span>
        </h1>

        <motion.p
          variants={fadeUpItem}
          className="text-ink-muted mx-auto mt-6 max-w-xl text-base leading-loose sm:text-lg"
        >
          เล่าสิ่งที่ฝันให้ AI ช่วยอ่าน แล้วเปลี่ยนความรู้สึกที่คลุมเครือ
          ให้กลายเป็นสิ่งที่มองเห็นและติดตามได้จริง
        </motion.p>

        <motion.div
          variants={fadeUpItem}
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

        <motion.p variants={fadeUpItem} className="text-ink-muted mt-6 text-sm">
          ใช้ได้ทันที ไม่ต้องสมัครสมาชิก · บันทึกเก็บอยู่ในเบราว์เซอร์ของคุณเอง
        </motion.p>
      </motion.div>
    </section>
  );
}
