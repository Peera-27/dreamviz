import { cn } from "@/lib/utils/cn";

/**
 * เศษความฝันที่ลอยกระจายอยู่รอบหัวเรื่อง
 *
 * แนวคิด: ความฝันที่จำได้ตอนตื่นไม่เคยมาเป็นก้อนเดียวครบถ้วน
 * มันมาเป็นเสี้ยวๆ ที่ลอยอยู่คนละระยะ บางชิ้นชัด บางชิ้นเลือนจนเกือบจับไม่ได้
 * ฉากหลังจึงเป็นเศษกระจกหลายชิ้น ไม่ใช่วัตถุกลมๆ ชิ้นเดียวตรงกลาง
 *
 * ────────────────────────────────────────────────────────────
 * กติกาสำคัญสามข้อที่ทำให้มันดูลึกจริง ไม่ใช่วอลเปเปอร์สวย:
 *
 * 1. ต้องมีเศษที่อยู่ "หน้า" ตัวหนังสือ (z เป็นบวก)
 *    การบังกันคือสัญญาณความลึกที่แรงที่สุดที่สมองอ่านออก
 *    ถ้าทุกชิ้นอยู่หลังหมด ตาจะอ่านว่าเป็นภาพพื้นหลัง ไม่ใช่พื้นที่
 *
 * 2. ชิ้นที่อยู่หน้าต้องเล็กและจางกว่าปกติ
 *    ของทึบที่บังตัวหนังสือ = อ่านไม่ออก ยอมให้บังได้เฉพาะของที่แทบโปร่งใส
 *
 * 3. ชิ้นที่ไกลต้องเบลอกว่าและจางกว่า (depth of field)
 *    ตาคนอ่านความชัดเป็นระยะทางโดยอัตโนมัติ
 * ────────────────────────────────────────────────────────────
 *
 * เป็น server component ล้วน ไม่มี JS — การลอยเป็น CSS animation
 * ส่วน parallax เกิดเองฟรีจากการที่ตัวครอบหมุน แล้วชิ้นที่ z ต่างกันขยับไม่เท่ากัน
 */

interface Shard {
  /** ตำแหน่งเทียบกับกลางฉาก */
  className: string;
  /** ความลึก — ลบคืออยู่ไกล บวกคืออยู่หน้าตัวหนังสือ */
  z: number;
  size: number;
  rotate: number;
  blur: number;
  opacity: number;
  duration: number;
  delay: number;
  /** รูปทรงเสี้ยว ไม่ใช้สี่เหลี่ยมเพราะเศษที่แตกจริงไม่มีมุมฉาก */
  clip: string;
  tint: string;
}

const CLIPS = [
  "polygon(52% 0%, 100% 38%, 76% 100%, 12% 82%, 0% 30%)",
  "polygon(28% 0%, 100% 18%, 88% 74%, 34% 100%, 0% 52%)",
  "polygon(46% 2%, 96% 30%, 100% 82%, 40% 96%, 4% 58%, 8% 22%)",
  "polygon(60% 0%, 100% 54%, 62% 100%, 8% 86%, 0% 26%)",
];

const SHARDS: Shard[] = [
  // ---- ชั้นไกล: ใหญ่ เบลอ จาง ทำหน้าที่เป็นความลึกของฉาก ----
  {
    className: "top-[6%] left-[4%]",
    z: -420,
    size: 210,
    rotate: -18,
    blur: 22,
    opacity: 0.3,
    duration: 22,
    delay: 0,
    clip: CLIPS[0],
    tint: "var(--color-aurora-1)",
  },
  {
    className: "top-[52%] right-[2%]",
    z: -380,
    size: 240,
    rotate: 24,
    blur: 26,
    opacity: 0.26,
    duration: 26,
    delay: -7,
    clip: CLIPS[1],
    tint: "var(--color-aurora-2)",
  },
  {
    className: "bottom-[2%] left-[26%]",
    z: -300,
    size: 170,
    rotate: 8,
    blur: 18,
    opacity: 0.28,
    duration: 19,
    delay: -12,
    clip: CLIPS[2],
    tint: "var(--color-aurora-3)",
  },

  // ---- ชั้นกลาง: คมขึ้น เป็นชิ้นที่ตาจับได้ว่า "มีอะไรลอยอยู่" ----
  {
    className: "top-[14%] right-[14%]",
    z: -140,
    size: 108,
    rotate: 32,
    blur: 6,
    opacity: 0.5,
    duration: 15,
    delay: -3,
    clip: CLIPS[3],
    tint: "var(--color-aurora-2)",
  },
  {
    className: "bottom-[20%] left-[8%]",
    z: -90,
    size: 92,
    rotate: -26,
    blur: 4,
    opacity: 0.55,
    duration: 17,
    delay: -9,
    clip: CLIPS[0],
    tint: "var(--color-accent-soft)",
  },

  // ---- ชั้นหน้า: เล็กและจางที่สุด เพราะมันผ่านหน้าตัวหนังสือ ----
  {
    className: "top-[30%] left-[16%]",
    z: 160,
    size: 46,
    rotate: 14,
    blur: 1,
    opacity: 0.42,
    duration: 13,
    delay: -5,
    clip: CLIPS[1],
    tint: "var(--color-aurora-3)",
  },
  {
    className: "top-[62%] right-[22%]",
    z: 210,
    size: 34,
    rotate: -40,
    blur: 0,
    opacity: 0.38,
    duration: 11,
    delay: -2,
    clip: CLIPS[2],
    tint: "var(--color-aurora-2)",
  },
];

export function DreamShards() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {SHARDS.map((shard, i) => (
        /**
         * สามชั้นซ้อนกัน แต่ละชั้นทำหน้าที่เดียว:
         *   นอก  = ตำแหน่ง + ความลึก (translateZ)
         *   กลาง = การลอย (CSS animation ที่กิน transform ไปทั้งอัน)
         *   ใน   = รูปทรงและสีของเศษ
         * รวมสองชั้นแรกเข้าด้วยกันไม่ได้ เพราะ animation จะทับ translateZ จนความลึกหาย
         */
        <div
          key={i}
          className={cn("absolute", shard.className)}
          style={{
            width: shard.size,
            height: shard.size,
            // ทำให้เกิด parallax เองเมื่อตัวครอบหมุน ไม่ต้องเขียน logic เพิ่มเลย
            transform: `translateZ(${shard.z}px)`,
            filter: `blur(${shard.blur}px)`,
            opacity: shard.opacity,
          }}
        >
          <div
            className="shard-drift h-full w-full"
            style={
              {
                "--shard-spin": `${shard.rotate}deg`,
                "--shard-duration": `${shard.duration}s`,
                animationDelay: `${shard.delay}s`,
              } as React.CSSProperties
            }
          >
            {/**
             * ไล่เฉดทแยงจากขอบสว่างไปหาตรงกลางที่โปร่ง เลียนแบบเศษกระจก
             * ที่รับแสงเฉพาะตรงสันคม ส่วนแผ่นกลางมองทะลุได้
             */}
            <div
              className="h-full w-full"
              style={{
                clipPath: shard.clip,
                background: `linear-gradient(135deg, ${shard.tint}, transparent 55%, oklch(100% 0 0 / 22%))`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
