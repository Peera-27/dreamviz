import { z } from "zod";
import { DreamAnalysisSchema, MOODS } from "@/lib/schemas/dream";

/**
 * รูปแบบที่บังคับให้ "โมเดล" ตอบกลับมา ต่างจาก DreamAnalysisSchema แค่จุดเดียว
 * คือ mood เป็น required เพราะเวลาขอผลใหม่เราต้องการครบทุกฟิลด์
 * ส่วนตอนอ่านบันทึกเก่าจากเครื่องยังต้องยอมให้ mood ขาดได้
 * ใช้ .extend() ต่อจากตัวเดิม ฟิลด์ที่เพิ่มทีหลังจึงไหลตามมาเองโดยไม่ต้องแก้ที่นี่
 */
export const ModelDreamAnalysisSchema = DreamAnalysisSchema.extend({
  mood: z.enum(MOODS).describe("อารมณ์โดยรวมของความฝัน"),
});

/**
 * คีย์เวิร์ดที่ responseJsonSchema ของ Gemini รองรับ
 * ตัวที่ไม่อยู่ในลิสต์ (เช่น $schema, default, minLength) ต้องตัดทิ้งก่อนส่ง
 * ไม่งั้น request จะถูกปฏิเสธ — ซึ่ง zod ใส่มาให้เองหลายตัว
 */
const SUPPORTED_KEYWORDS = new Set([
  "$id",
  "$defs",
  "$ref",
  "$anchor",
  "type",
  "format",
  "title",
  "description",
  "enum",
  "items",
  "prefixItems",
  "minItems",
  "maxItems",
  "minimum",
  "maximum",
  "anyOf",
  "oneOf",
  "properties",
  "additionalProperties",
  "required",
  "propertyOrdering",
]);

/** คีย์ที่ค่าเป็น "แผนที่ชื่อ → schema" จึงห้ามเอาชื่อฟิลด์ไปกรองด้วยลิสต์คีย์เวิร์ด */
const SCHEMA_MAPS = new Set(["properties", "$defs"]);

/** คีย์ที่ค่าเป็นอาร์เรย์ของสตริงธรรมดา ไม่ต้องลงไปแปลงต่อ */
const LITERAL_ARRAYS = new Set(["enum", "required"]);

export function stripUnsupportedKeywords(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(stripUnsupportedKeywords);
  if (node === null || typeof node !== "object") return node;

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (!SUPPORTED_KEYWORDS.has(key)) continue;

    if (LITERAL_ARRAYS.has(key)) {
      result[key] = value;
    } else if (
      SCHEMA_MAPS.has(key) &&
      value !== null &&
      typeof value === "object"
    ) {
      const mapped: Record<string, unknown> = {};
      for (const [name, sub] of Object.entries(
        value as Record<string, unknown>,
      )) {
        mapped[name] = stripUnsupportedKeywords(sub);
      }
      result[key] = mapped;
    } else {
      result[key] = stripUnsupportedKeywords(value);
    }
  }
  return result;
}

/**
 * io: "output" สำคัญมาก — มันทำให้ฟิลด์ที่มี .default() กลายเป็น required
 * เพราะในมุมของ "ผลลัพธ์" ฟิลด์พวกนั้นมีค่าเสมอ ซึ่งตรงกับที่เราอยากได้จากโมเดล
 */
export function buildModelJsonSchema(): Record<string, unknown> {
  const generated = z.toJSONSchema(ModelDreamAnalysisSchema, { io: "output" });
  return stripUnsupportedKeywords(generated) as Record<string, unknown>;
}
