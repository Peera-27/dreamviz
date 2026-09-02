import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "@/lib/ai/prompt";
import {
  AiParseError,
  AiUnavailableError,
  type DreamAnalyzer,
} from "@/lib/ai/provider";
import {
  buildModelJsonSchema,
  ModelDreamAnalysisSchema,
} from "@/lib/ai/schema";

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export interface GeminiAnalyzerConfig {
  apiKey?: string;
  model?: string;
}

export function createGeminiAnalyzer(
  config: GeminiAnalyzerConfig = {},
): DreamAnalyzer {
  const apiKey = config.apiKey ?? process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiUnavailableError(
      "ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์",
    );
  }

  const model =
    config.model ?? process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL;
  const client = new GoogleGenAI({ apiKey });
  // สร้าง schema ครั้งเดียวตอนสร้าง analyzer ไม่ต้องสร้างใหม่ทุก request
  const responseJsonSchema = buildModelJsonSchema();

  return {
    async analyze(dreamText, signal) {
      let text: string | undefined;

      try {
        const response = await client.models.generateContent({
          model,
          contents: dreamText,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: "application/json",
            responseJsonSchema,
            temperature: 0.7,
            abortSignal: signal,
          },
        });
        text = response.text;
      } catch (error) {
        throw new AiUnavailableError("เรียกโมเดลไม่สำเร็จ", { cause: error });
      }

      if (!text) {
        // เกิดได้จริงเมื่อ safety filter บล็อกผลลัพธ์ทั้งก้อน
        throw new AiParseError("โมเดลไม่ได้ส่งเนื้อหากลับมา");
      }

      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch (error) {
        throw new AiParseError("ผลลัพธ์จากโมเดลไม่ใช่ JSON", { cause: error });
      }

      const parsed = ModelDreamAnalysisSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AiParseError("ผลลัพธ์จากโมเดลไม่ตรงกับ schema ที่กำหนด");
      }

      return parsed.data;
    },
  };
}
