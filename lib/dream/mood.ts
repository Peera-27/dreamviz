import type { BadgeTone } from "@/components/ui/badge";
import type { Mood } from "@/lib/schemas/dream";

/**
 * หน้าตาของแต่ละอารมณ์ในฝั่ง UI — คู่กับ MOOD_LABELS ที่อยู่ใน schema
 *
 * เก็บแยกจาก lib/schemas/dream.ts โดยตั้งใจ เพราะ schema ถูกส่งให้โมเดล AI ด้วย
 * อีโมจิและโทนสีเป็นเรื่องการนำเสนอ ไม่ใช่สัญญาข้อมูล ไม่ควรไปปนกัน
 *
 * tone ไม่ได้แปลว่า "อารมณ์นี้ดีหรือแย่" แต่แปลว่าควรใช้สีกลุ่มไหนสื่อ
 * เศร้าจึงเป็น caution ไม่ใช่ alert — alert สงวนไว้ให้สัญญาณที่ต้องรีบดู
 */
export const MOOD_META: Record<Mood, { icon: string; tone: BadgeTone }> = {
  calm: { icon: "🌊", tone: "calm" },
  joyful: { icon: "✨", tone: "calm" },
  confused: { icon: "🌀", tone: "caution" },
  sad: { icon: "🌧️", tone: "caution" },
  anxious: { icon: "🌪️", tone: "caution" },
  fearful: { icon: "🕯️", tone: "alert" },
};
