import { z } from "zod";

/**
 * Schema กลางของ DreamViz — เป็น single source of truth ที่ใช้ร่วมกัน 3 ที่:
 *   1. responseSchema ที่ส่งให้โมเดล AI
 *   2. ตรวจผลลัพธ์ที่ API ส่งกลับมาให้หน้าเว็บ
 *   3. ตรวจข้อมูลที่อ่านออกมาจาก localStorage
 * แก้ที่นี่ที่เดียว แล้วอีกสามที่จะขยับตามทันที
 */

export const MOODS = [
  "calm",
  "anxious",
  "sad",
  "joyful",
  "confused",
  "fearful",
] as const;

export type Mood = (typeof MOODS)[number];

export const MOOD_LABELS: Record<Mood, string> = {
  calm: "สงบ",
  anxious: "กังวล",
  sad: "เศร้า",
  joyful: "สดใส",
  confused: "สับสน",
  fearful: "หวาดกลัว",
};

/**
 * คำอธิบายใน .describe() ไม่ได้มีไว้ให้คนอ่านอย่างเดียว
 * แต่ถูกแปลงเป็น description ใน JSON Schema ที่ส่งให้โมเดลด้วย
 * เขียนที่นี่ที่เดียว โมเดลกับ validator จึงเข้าใจตรงกันเสมอ
 */
export const EmotionSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(40)
    .describe("ชื่ออารมณ์เป็นภาษาไทย เช่น กังวล คิดถึง โล่งใจ"),
  intensity: z.number().min(0).max(1).describe("ความเข้มของอารมณ์ 0 ถึง 1"),
});

export const SymbolSchema = z.object({
  symbol: z
    .string()
    .min(1)
    .max(60)
    .describe("สัญลักษณ์ที่ปรากฏในความฝัน เช่น น้ำ การตกจากที่สูง"),
  meaning: z
    .string()
    .min(1)
    .max(300)
    .describe("ความหมายเชิงจิตวิทยาของสัญลักษณ์นั้น เป็นภาษาไทย"),
});

export const DreamAnalysisSchema = z.object({
  insight: z
    .string()
    .min(1)
    .describe(
      "คำวิเคราะห์ความฝันเป็นภาษาไทย ความยาว 3-5 ประโยค อ่านง่ายและเป็นกันเอง",
    ),
  stressLevel: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe(
      "ระดับความเครียดที่ประเมินจากความฝัน 1 = ผ่อนคลายมาก 10 = เครียดหนักมาก",
    ),
  /**
   * ฟิลด์ตั้งแต่ mood ลงไปเป็นของใหม่ใน v2 จึงต้อง optional/default ไว้
   * เพื่อให้บันทึกเก่าที่ผู้ใช้มีอยู่แล้ว parse ผ่าน ไม่ใช่ถูกทิ้ง
   * mood จงใจไม่ใส่ default เพราะการเดาอารมณ์ให้บันทึกเก่าคือการกุข้อมูล
   * (ตอนขอผลจากโมเดลจะบังคับให้ mood เป็น required อีกที ดู lib/ai/schema.ts)
   */
  mood: z.enum(MOODS).optional().describe("อารมณ์โดยรวมของความฝัน"),
  emotions: z
    .array(EmotionSchema)
    .max(5)
    .default([])
    .describe("อารมณ์เด่นที่พบในความฝัน มากที่สุด 5 รายการ"),
  symbols: z
    .array(SymbolSchema)
    .max(5)
    .default([])
    .describe("สัญลักษณ์เด่นในความฝันพร้อมความหมาย มากที่สุด 5 รายการ"),
  themes: z
    .array(z.string().min(1).max(40))
    .max(4)
    .default([])
    .describe("ธีมหรือแก่นของความฝันเป็นวลีสั้นภาษาไทย มากที่สุด 4 รายการ"),
  suggestion: z
    .string()
    .default("")
    .describe(
      "ข้อแนะนำดูแลใจแบบทำได้จริง 1-2 ประโยค ห้ามวินิจฉัยโรคหรือให้คำแนะนำทางการแพทย์",
    ),
});

export type DreamAnalysis = z.infer<typeof DreamAnalysisSchema>;

export const CURRENT_SCHEMA_VERSION = 2;

const isoDate = z
  .string()
  .refine(
    (v) => !Number.isNaN(Date.parse(v)),
    "createdAt ไม่ใช่วันที่ที่ถูกต้อง",
  );

export const DreamEntrySchema = z.object({
  id: z.string().min(1),
  createdAt: isoDate,
  dreamText: z.string().min(1),
  analysis: DreamAnalysisSchema,
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
});

export type DreamEntry = z.infer<typeof DreamEntrySchema>;

/** รูปแบบที่แอปเวอร์ชันก่อนหน้าเขียนลง localStorage คีย์ "dream_history" */
export const LegacyDreamEntryV1Schema = z.object({
  id: z.union([z.number(), z.string()]),
  date: z.string().optional(),
  dreamText: z.string().min(1),
  insight: z.string().min(1),
  stressLevel: z.coerce.number(),
});

/**
 * ขอบเขตความยาวของข้อความความฝัน
 * export ออกไปเพื่อให้ตัวนับตัวอักษรบนหน้าเว็บใช้ค่าเดียวกับที่ API ตรวจจริง
 * ไม่งั้นปุ่มจะยอมให้กดแล้วค่อยไปโดนปฏิเสธที่เซิร์ฟเวอร์ ซึ่งผู้ใช้งงกว่า
 */
export const DREAM_TEXT_MIN = 10;
export const DREAM_TEXT_MAX = 4000;

export const AnalyzeRequestSchema = z.object({
  dreamText: z
    .string()
    .trim()
    .min(
      DREAM_TEXT_MIN,
      `เล่าความฝันเพิ่มอีกนิดนะ อย่างน้อย ${DREAM_TEXT_MIN} ตัวอักษร`,
    )
    .max(
      DREAM_TEXT_MAX,
      `ความฝันยาวเกินไป (จำกัด ${DREAM_TEXT_MAX.toLocaleString("en-US")} ตัวอักษร)`,
    ),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const API_ERROR_CODES = [
  "INVALID_INPUT",
  "RATE_LIMITED",
  "AI_UNAVAILABLE",
  "PARSE_FAILED",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export const ApiErrorSchema = z.object({
  code: z.enum(API_ERROR_CODES),
  error: z.string(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/**
 * แปลงบันทึกรูปแบบเก่า (v1) ให้เป็น DreamEntry
 * v1 เก็บ date เป็นสตริง toLocaleString("th-TH") ซึ่งเป็น พ.ศ. และ parse กลับไม่ได้จริง
 * แต่ v1 ใช้ Date.now() เป็น id พอดี จึงกู้เวลาจริงคืนมาจาก id ได้
 */
export function migrateLegacyEntry(raw: unknown): DreamEntry | null {
  const parsed = LegacyDreamEntryV1Schema.safeParse(raw);
  if (!parsed.success) return null;

  const legacy = parsed.data;
  const ms = Number(legacy.id);
  const usable = Number.isFinite(ms) && ms > 0 && ms < 8.64e15;

  const analysis = DreamAnalysisSchema.safeParse({
    insight: legacy.insight,
    stressLevel: clamp(Math.round(legacy.stressLevel) || 1, 1, 10),
  });
  if (!analysis.success) return null;

  return {
    id: String(legacy.id),
    createdAt: new Date(usable ? ms : Date.now()).toISOString(),
    dreamText: legacy.dreamText,
    analysis: analysis.data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
  };
}

/** รับข้อมูลดิบหนึ่งชิ้นจากที่เก็บ แล้วคืน DreamEntry ไม่ว่าจะเป็นรูปแบบ v1 หรือ v2 */
export function parseStoredEntry(raw: unknown): DreamEntry | null {
  const current = DreamEntrySchema.safeParse(raw);
  if (current.success) return current.data;
  return migrateLegacyEntry(raw);
}
