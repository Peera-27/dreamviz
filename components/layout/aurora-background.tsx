"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * ฉากหลังของทั้งเว็บ: แสงเหนือสามก้อน + ดาว
 *
 * aria-hidden ทั้งก้อนเพราะไม่มีความหมายให้อ่าน
 * วางไว้ที่ layout ครั้งเดียว ไม่ใช่หน้าละชุด — ฉากหลังจึงไม่กระตุกตอนเปลี่ยนหน้า
 *
 * แต่ละก้อนเลื่อนตามการสกอลล์คนละอัตรา (parallax) ทำให้รู้สึกว่าท้องฟ้าอยู่ไกล
 * ส่วนเนื้อหาอยู่ใกล้ตา แทนที่จะเป็นภาพแบนๆ ที่ติดหนึบอยู่กับที่
 * blur ใส่ที่ตัวครอบชั้นเดียว ถูกกว่าการเบลอทีละก้อนสามครั้ง
 */
export function AuroraBackground() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  // ก้อนบนขยับมากสุด ก้อนล่างขยับสวนทางเล็กน้อย เพื่อให้เห็นความต่างของระยะ
  const y1 = useTransform(scrollY, [0, 1400], [0, 180]);
  const y2 = useTransform(scrollY, [0, 1400], [0, 320]);
  const y3 = useTransform(scrollY, [0, 1400], [0, -140]);

  /**
   * ก้อนที่ "ใกล้ตา" ต้องโตขึ้นเวลาเลื่อนเข้าหา ไม่ใช่แค่เลื่อนตำแหน่ง
   * นี่คือสิ่งที่แยก parallax ธรรมดาออกจากความรู้สึกว่ามีระยะจริง —
   * ของที่อยู่ไกลเลื่อนอย่างเดียวก็พอ แต่ของใกล้ต้องเปลี่ยนขนาดด้วย
   */
  const scale2 = useTransform(scrollY, [0, 1400], [1, 1.22]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* ไล่เฉดพื้นฐานจากขอบบนลงมา ให้หัวหน้าเว็บลึกกว่าท้ายหน้า */}
      <div className="from-void via-canvas to-canvas absolute inset-0 bg-gradient-to-b" />

      <div
        className="absolute inset-[-25%] blur-[90px] saturate-150"
        style={{ opacity: "var(--aurora-opacity)" }}
      >
        {/* ชั้นนอกวางตำแหน่ง + เลื่อนตามสกอลล์ ชั้นในลอยวนด้วย CSS animation */}
        <motion.div
          style={reduced ? undefined : { y: y1 }}
          className="absolute top-[-10%] left-[5%] h-[55vh] w-[55vw]"
        >
          <div className="bg-aurora-1 aurora-blob h-full w-full" />
        </motion.div>

        <motion.div
          style={reduced ? undefined : { y: y2, scale: scale2 }}
          className="absolute top-[15%] right-0 h-[45vh] w-[45vw]"
        >
          <div
            className="bg-aurora-2 aurora-blob h-full w-full"
            style={{ animationDelay: "-9s" }}
          />
        </motion.div>

        <motion.div
          style={reduced ? undefined : { y: y3 }}
          className="absolute bottom-[-15%] left-[25%] h-[50vh] w-[50vw]"
        >
          <div
            className="bg-aurora-3 aurora-blob h-full w-full"
            style={{ animationDelay: "-17s" }}
          />
        </motion.div>
      </div>

      <div className="starfield absolute inset-0" />

      {/**
       * ฟิล์มเกรนทับทั้งหน้า — ตัวชี้ขาดว่าภาพดู "เรนเดอร์" หรือดู "CSS gradient"
       * ไล่เฉดล้วนๆ จะเรียบเกินจริงเสมอ พอมีกรวดบางๆ ทับ ตาจะอ่านว่าเป็นวัตถุที่มีผิว
       */}
      <div className="grain" />
    </div>
  );
}
