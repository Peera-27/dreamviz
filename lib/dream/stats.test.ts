import { describe, expect, test } from "bun:test";
import {
  averageStress,
  dailyStressSeries,
  moodBreakdown,
  needsSupportPrompt,
  toDateKey,
} from "@/lib/dream/stats";
import type { DreamEntry, Mood } from "@/lib/schemas/dream";

function entry(
  createdAt: string,
  stressLevel: number,
  mood?: Mood,
): DreamEntry {
  return {
    id: `${createdAt}-${stressLevel}`,
    createdAt,
    dreamText: "ฝัน",
    analysis: {
      insight: "ผลวิเคราะห์",
      stressLevel,
      mood,
      emotions: [],
      symbols: [],
      themes: [],
      suggestion: "",
    },
    schemaVersion: 2,
  };
}

/** สร้างเวลาเที่ยงวันตามเขตเวลาเครื่อง เพื่อให้เทสต์ไม่แกว่งตาม timezone */
function localNoon(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

describe("averageStress", () => {
  test("คืน null เมื่อไม่มีบันทึก ไม่ใช่ 0", () => {
    expect(averageStress([])).toBeNull();
  });

  test("เฉลี่ยและปัดทศนิยมหนึ่งตำแหน่ง", () => {
    const entries = [
      entry(localNoon(0), 3),
      entry(localNoon(1), 8),
      entry(localNoon(2), 4),
    ];
    expect(averageStress(entries)).toBe(5);
    expect(
      averageStress([entry(localNoon(0), 1), entry(localNoon(1), 2)]),
    ).toBe(1.5);
  });
});

describe("dailyStressSeries", () => {
  test("ยาวตามจำนวนวันที่ขอ และเรียงเก่าไปใหม่", () => {
    const series = dailyStressSeries([], 7);
    expect(series).toHaveLength(7);
    expect(series[0].date < series[6].date).toBe(true);
  });

  test("วันที่ไม่มีบันทึกได้ average เป็น null เพื่อให้กราฟเว้นช่อง", () => {
    const series = dailyStressSeries([entry(localNoon(0), 6)], 3);
    expect(series.at(-1)?.average).toBe(6);
    expect(series.at(-1)?.count).toBe(1);
    expect(series[0].average).toBeNull();
    expect(series[0].count).toBe(0);
  });

  test("หลายบันทึกในวันเดียวถูกเฉลี่ยรวมกัน", () => {
    const series = dailyStressSeries(
      [entry(localNoon(0), 4), entry(localNoon(0), 9)],
      2,
    );
    expect(series.at(-1)?.average).toBe(6.5);
    expect(series.at(-1)?.count).toBe(2);
  });

  test("บันทึกที่เก่ากว่าช่วงที่ขอไม่ถูกนับ", () => {
    const series = dailyStressSeries([entry(localNoon(30), 10)], 7);
    expect(series.every((d) => d.count === 0)).toBe(true);
  });
});

describe("moodBreakdown", () => {
  test("นับเฉพาะบันทึกที่มี mood (บันทึกเก่าไม่มี จึงไม่ถูกนับ)", () => {
    const counts = moodBreakdown([
      entry(localNoon(0), 5, "anxious"),
      entry(localNoon(1), 5, "anxious"),
      entry(localNoon(2), 5, "calm"),
      entry(localNoon(3), 5),
    ]);
    expect(counts).toEqual({ anxious: 2, calm: 1 });
  });
});

describe("needsSupportPrompt", () => {
  test("ต้องมีอย่างน้อย 3 บันทึกถึงจะเตือน", () => {
    expect(
      needsSupportPrompt([entry(localNoon(0), 10), entry(localNoon(1), 10)]),
    ).toBe(false);
  });

  test("เตือนเมื่อ 3 ครั้งล่าสุดเครียด 8 ขึ้นไปทั้งหมด", () => {
    const entries = [
      entry(localNoon(0), 9),
      entry(localNoon(1), 8),
      entry(localNoon(2), 10),
    ];
    expect(needsSupportPrompt(entries)).toBe(true);
  });

  test("ไม่เตือนถ้ามีครั้งใดต่ำกว่าเกณฑ์", () => {
    const entries = [
      entry(localNoon(0), 9),
      entry(localNoon(1), 3),
      entry(localNoon(2), 10),
    ];
    expect(needsSupportPrompt(entries)).toBe(false);
  });
});

describe("toDateKey", () => {
  test("ให้รูปแบบ YYYY-MM-DD เติมศูนย์หน้า", () => {
    const d = new Date(2026, 0, 5, 12, 0, 0);
    expect(toDateKey(d)).toBe("2026-01-05");
  });
});
