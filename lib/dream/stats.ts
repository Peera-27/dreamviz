import type { DreamEntry, Mood } from "@/lib/schemas/dream";

/** คีย์วันแบบ YYYY-MM-DD อิงเวลาท้องถิ่นของผู้ใช้ ไม่ใช่ UTC */
export function toDateKey(value: string | number | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

/** คืน null เมื่อยังไม่มีบันทึก เพื่อให้หน้าเว็บแยกออกระหว่าง "ไม่มีข้อมูล" กับ "ค่าเฉลี่ยเป็น 0" */
export function averageStress(entries: DreamEntry[]): number | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((sum, e) => sum + e.analysis.stressLevel, 0);
  return Math.round((total / entries.length) * 10) / 10;
}

export interface DailyStress {
  date: string;
  average: number | null;
  count: number;
}

/**
 * ซีรีส์ค่าเฉลี่ยความเครียดรายวันย้อนหลัง N วัน (เรียงเก่า → ใหม่)
 * วันที่ไม่มีบันทึกจะได้ average เป็น null เพื่อให้กราฟเว้นช่องว่างไว้
 * แทนที่จะลากเส้นผ่านศูนย์ซึ่งอ่านผิดความหมาย
 */
export function dailyStressSeries(
  entries: DreamEntry[],
  days = 14,
  today: Date = new Date(),
): DailyStress[] {
  const buckets = new Map<string, number[]>();
  for (const entry of entries) {
    const key = toDateKey(entry.createdAt);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(entry.analysis.stressLevel);
    else buckets.set(key, [entry.analysis.stressLevel]);
  }

  const series: DailyStress[] = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(today);
    day.setDate(day.getDate() - offset);
    const key = toDateKey(day);
    const values = buckets.get(key) ?? [];
    series.push({
      date: key,
      count: values.length,
      average:
        values.length === 0
          ? null
          : Math.round(
              (values.reduce((a, b) => a + b, 0) / values.length) * 10,
            ) / 10,
    });
  }
  return series;
}

export function moodBreakdown(entries: DreamEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    const mood: Mood | undefined = entry.analysis.mood;
    if (!mood) continue;
    counts[mood] = (counts[mood] ?? 0) + 1;
  }
  return counts;
}

/**
 * สัญญาณว่าควรเสนอแหล่งช่วยเหลือให้ผู้ใช้
 * เกณฑ์: บันทึกล่าสุด 3 ครั้งมีความเครียด >= 8 อย่างน้อย 3 ครั้ง
 */
export function needsSupportPrompt(entries: DreamEntry[]): boolean {
  const recent = entries.slice(0, 3);
  if (recent.length < 3) return false;
  return recent.every((entry) => entry.analysis.stressLevel >= 8);
}
