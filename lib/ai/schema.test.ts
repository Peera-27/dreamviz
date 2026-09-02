import { describe, expect, test } from "bun:test";
import {
  buildModelJsonSchema,
  ModelDreamAnalysisSchema,
  stripUnsupportedKeywords,
} from "@/lib/ai/schema";
import { DreamAnalysisSchema } from "@/lib/schemas/dream";

/** เดินทั้งต้นไม้เก็บเฉพาะ "คีย์เวิร์ด" ของ JSON Schema ข้ามระดับที่เป็นชื่อฟิลด์ */
function collectKeywords(
  node: unknown,
  found = new Set<string>(),
): Set<string> {
  if (Array.isArray(node)) {
    for (const item of node) collectKeywords(item, found);
    return found;
  }
  if (node === null || typeof node !== "object") return found;

  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    found.add(key);
    if (key === "properties" || key === "$defs") {
      for (const sub of Object.values(value as Record<string, unknown>)) {
        collectKeywords(sub, found);
      }
    } else if (key !== "enum" && key !== "required") {
      collectKeywords(value, found);
    }
  }
  return found;
}

describe("buildModelJsonSchema", () => {
  const schema = buildModelJsonSchema();

  test("ไม่มีคีย์เวิร์ดที่ Gemini ไม่รองรับหลงเหลือ", () => {
    const keywords = collectKeywords(schema);
    for (const banned of ["$schema", "default", "minLength", "maxLength"]) {
      expect(keywords.has(banned)).toBe(false);
    }
  });

  test("บังคับให้โมเดลตอบครบทุกฟิลด์ รวมถึง mood ที่ปกติเป็น optional", () => {
    const required = schema.required as string[];
    const shapeKeys = Object.keys(ModelDreamAnalysisSchema.shape);
    expect([...required].sort()).toEqual([...shapeKeys].sort());
    expect(required).toContain("mood");
  });

  /** กันโค้ดสองที่หลุดจากกัน: เพิ่มฟิลด์ใน DreamAnalysisSchema แล้วลืมอัปเดตฝั่งโมเดล */
  test("ฟิลด์ที่ส่งให้โมเดลตรงกับ DreamAnalysisSchema เสมอ", () => {
    const properties = Object.keys(
      schema.properties as Record<string, unknown>,
    );
    expect(properties.sort()).toEqual(
      Object.keys(DreamAnalysisSchema.shape).sort(),
    );
  });

  test("คำอธิบายจาก .describe() ถูกส่งต่อไปให้โมเดลด้วย", () => {
    const properties = schema.properties as Record<
      string,
      { description?: string }
    >;
    expect(properties.insight.description).toContain("ภาษาไทย");
    expect(properties.stressLevel.description).toContain("ความเครียด");
  });

  test("ยังคงข้อจำกัดที่ Gemini รองรับไว้ เช่น ช่วงตัวเลขและจำนวนสมาชิก", () => {
    const properties = schema.properties as Record<
      string,
      Record<string, unknown>
    >;
    expect(properties.stressLevel.minimum).toBe(1);
    expect(properties.stressLevel.maximum).toBe(10);
    expect(properties.emotions.maxItems).toBe(5);
    expect(properties.themes.maxItems).toBe(4);
    expect(properties.mood.enum).toContain("anxious");
  });
});

describe("stripUnsupportedKeywords", () => {
  test("ไม่เผลอตัดชื่อฟิลด์ที่บังเอิญไปพ้องกับคีย์เวิร์ด", () => {
    const result = stripUnsupportedKeywords({
      type: "object",
      properties: { default: { type: "string" }, title: { type: "number" } },
      unknownKeyword: "ทิ้ง",
    }) as Record<string, Record<string, unknown>>;

    expect(Object.keys(result.properties).sort()).toEqual(["default", "title"]);
    expect(result.unknownKeyword).toBeUndefined();
  });
});

describe("ModelDreamAnalysisSchema", () => {
  test("ผลลัพธ์ที่โมเดลตอบครบถูกยอมรับ", () => {
    const parsed = ModelDreamAnalysisSchema.safeParse({
      insight: "ความฝันสะท้อนความกดดันจากงาน",
      stressLevel: 7,
      mood: "anxious",
      emotions: [{ name: "กังวล", intensity: 0.8 }],
      symbols: [
        { symbol: "การตกจากที่สูง", meaning: "ความรู้สึกควบคุมไม่ได้" },
      ],
      themes: ["ความกดดัน"],
      suggestion: "ลองจดสิ่งที่กังวลออกมาก่อนนอน",
    });
    expect(parsed.success).toBe(true);
  });

  test("ปฏิเสธเมื่อ mood หายไป (ฝั่งโมเดลต้องครบ)", () => {
    const parsed = ModelDreamAnalysisSchema.safeParse({
      insight: "x",
      stressLevel: 5,
    });
    expect(parsed.success).toBe(false);
  });
});
