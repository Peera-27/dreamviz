import { NextResponse } from "next/server";
import { createGeminiAnalyzer } from "@/lib/ai/gemini";
import {
  AiParseError,
  AiUnavailableError,
  type DreamAnalyzer,
} from "@/lib/ai/provider";
import { createRateLimiter, getClientKey } from "@/lib/rate-limit";
import {
  AnalyzeRequestSchema,
  type ApiError,
  type ApiErrorCode,
} from "@/lib/schemas/dream";

export const runtime = "nodejs";
export const maxDuration = 30;

const limiter = createRateLimiter({
  limit: Number(process.env.ANALYZE_RATE_LIMIT ?? 10),
  windowMs: 60_000,
});

/** สร้าง analyzer ครั้งแรกที่ใช้ แล้วใช้ซ้ำ — ไม่สร้างตอน import เพื่อไม่ให้ build ล้มเมื่อยังไม่มีคีย์ */
let analyzer: DreamAnalyzer | null = null;
function getAnalyzer(): DreamAnalyzer {
  analyzer ??= createGeminiAnalyzer();
  return analyzer;
}

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  INVALID_INPUT: 400,
  RATE_LIMITED: 429,
  AI_UNAVAILABLE: 503,
  PARSE_FAILED: 502,
};

function fail(code: ApiErrorCode, error: string, headers?: HeadersInit) {
  const body: ApiError = { code, error };
  return NextResponse.json(body, { status: STATUS_BY_CODE[code], headers });
}

export async function POST(req: Request) {
  // เช็กโควตาก่อนอ่าน body เพื่อไม่ให้ยิงรัวๆ มากินงานเซิร์ฟเวอร์ตั้งแต่แรก
  const decision = limiter.check(getClientKey(req));
  if (!decision.allowed) {
    return fail(
      "RATE_LIMITED",
      `ขอวิเคราะห์ถี่เกินไป ลองใหม่ในอีก ${decision.retryAfterSeconds} วินาที`,
      { "Retry-After": String(decision.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_INPUT", "รูปแบบคำขอไม่ถูกต้อง");
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message ?? "ข้อมูลที่ส่งมาไม่ถูกต้อง",
    );
  }

  try {
    const analysis = await getAnalyzer().analyze(
      parsed.data.dreamText,
      req.signal,
    );
    return NextResponse.json(analysis);
  } catch (error) {
    // จงใจไม่ log ตัวข้อความความฝัน เพราะเป็นข้อมูลอ่อนไหวของผู้ใช้
    if (error instanceof AiParseError) {
      console.error("[analyze] ผลลัพธ์จากโมเดลผิดรูปแบบ:", error.message);
      return fail("PARSE_FAILED", "ผลวิเคราะห์ที่ได้ผิดรูปแบบ ลองใหม่อีกครั้ง");
    }

    if (error instanceof AiUnavailableError) {
      // ข้อความจริงเก็บไว้ใน log เท่านั้น ไม่ส่งรายละเอียดการตั้งค่าเซิร์ฟเวอร์ออกไป
      console.error("[analyze] เรียกโมเดลไม่สำเร็จ:", error.message);
      return fail(
        "AI_UNAVAILABLE",
        "ตอนนี้ระบบวิเคราะห์ไม่พร้อมใช้งาน ลองใหม่อีกครั้งนะ",
      );
    }

    console.error(
      "[analyze] ข้อผิดพลาดที่ไม่คาดคิด:",
      error instanceof Error ? error.name : "unknown",
    );
    return fail("AI_UNAVAILABLE", "วิเคราะห์ความฝันไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
}
