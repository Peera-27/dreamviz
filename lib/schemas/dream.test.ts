import { describe, expect, test } from "bun:test";
import {
  AnalyzeRequestSchema,
  DreamAnalysisSchema,
  migrateLegacyEntry,
  parseStoredEntry,
} from "@/lib/schemas/dream";

describe("DreamAnalysisSchema", () => {
  test("เติมค่าเริ่มต้นให้ฟิลด์ใหม่ เพื่อให้บันทึกเก่าที่มีแค่ insight/stressLevel ยังผ่าน", () => {
    const parsed = DreamAnalysisSchema.parse({
      insight: "ความฝันสะท้อนความกังวลเรื่องงาน",
      stressLevel: 6,
    });
    expect(parsed.emotions).toEqual([]);
    expect(parsed.symbols).toEqual([]);
    expect(parsed.themes).toEqual([]);
    expect(parsed.suggestion).toBe("");
    // mood ต้องไม่ถูกเดาให้ เพราะจะกลายเป็นข้อมูลที่กุขึ้น
    expect(parsed.mood).toBeUndefined();
  });

  test("ปฏิเสธ stressLevel นอกช่วง 1-10", () => {
    const tooHigh = DreamAnalysisSchema.safeParse({
      insight: "x",
      stressLevel: 11,
    });
    expect(tooHigh.success).toBe(false);
  });
});

describe("AnalyzeRequestSchema", () => {
  test("ตัดช่องว่างหัวท้ายก่อนวัดความยาว", () => {
    const result = AnalyzeRequestSchema.safeParse({
      dreamText: "   สั้นไป   ",
    });
    expect(result.success).toBe(false);
  });

  test("รับข้อความปกติ", () => {
    const result = AnalyzeRequestSchema.safeParse({
      dreamText: "  ฝันว่าตกจากที่สูงแล้วตื่นขึ้นมากลางดึก  ",
    });
    expect(result.success).toBe(true);
    expect(result.data?.dreamText.startsWith("ฝัน")).toBe(true);
  });
});

describe("migrateLegacyEntry", () => {
  const legacy = {
    id: 1735689600000,
    date: "1/1/2568 07:00:00",
    dreamText: "ฝันว่าวิ่งหนีอะไรบางอย่าง",
    insight: "อาจสะท้อนความกดดันที่เลี่ยงอยู่",
    stressLevel: 7,
  };

  test("กู้เวลาจริงคืนจาก id เพราะ date เดิมเป็น พ.ศ. ที่ parse ไม่ได้", () => {
    const entry = migrateLegacyEntry(legacy);
    expect(entry).not.toBeNull();
    expect(entry!.createdAt).toBe(new Date(1735689600000).toISOString());
    expect(entry!.schemaVersion).toBe(2);
    expect(entry!.analysis.insight).toBe(legacy.insight);
    expect(entry!.analysis.stressLevel).toBe(7);
  });

  test("stressLevel ที่มาเป็นสตริงถูกแปลงและบีบเข้าช่วง", () => {
    const entry = migrateLegacyEntry({ ...legacy, stressLevel: "99" });
    expect(entry!.analysis.stressLevel).toBe(10);
  });

  test("คืน null เมื่อข้อมูลไม่ครบ", () => {
    expect(migrateLegacyEntry({ id: 1, dreamText: "x" })).toBeNull();
    expect(migrateLegacyEntry(null)).toBeNull();
  });

  test("parseStoredEntry รับได้ทั้ง v1 และ v2", () => {
    const v2 = {
      id: "abc",
      createdAt: "2026-01-01T00:00:00.000Z",
      dreamText: "ฝันถึงทะเล",
      analysis: { insight: "สงบ", stressLevel: 2 },
      schemaVersion: 2,
    };
    expect(parseStoredEntry(v2)?.id).toBe("abc");
    expect(parseStoredEntry(legacy)?.id).toBe("1735689600000");
  });
});
