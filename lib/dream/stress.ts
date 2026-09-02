export type StressTone = "calm" | "caution" | "alert";

/**
 * แปลงระดับความเครียด 1-10 เป็นโทนสีเดียวที่ใช้ทั้งเว็บ
 * ก่อนหน้านี้เกณฑ์กระจายอยู่หลายที่และไม่ตรงกัน
 * (การ์ดประวัติเคยมีแค่แดงกับเขียว ไม่มีเหลืองเลย) จึงรวบมาไว้ที่เดียว
 */
export function stressTone(level: number): StressTone {
  if (level >= 8) return "alert";
  if (level >= 5) return "caution";
  return "calm";
}

export const STRESS_TONE_LABEL: Record<StressTone, string> = {
  calm: "ผ่อนคลาย",
  caution: "เริ่มตึง",
  alert: "เครียดสูง",
};
