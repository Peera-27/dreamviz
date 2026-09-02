import type { DreamAnalysis } from "@/lib/schemas/dream";

/**
 * หน้าเว็บและ API route รู้จักแค่ interface ตัวนี้ ไม่รู้ว่าเบื้องหลังเป็น Gemini
 * วันที่อยากลองผู้ให้บริการเจ้าอื่นหรือใส่ตัวปลอมตอนเทสต์ จึงเปลี่ยนได้ที่เดียว
 */
export interface DreamAnalyzer {
  analyze(dreamText: string, signal?: AbortSignal): Promise<DreamAnalysis>;
}

/** เรียกผู้ให้บริการไม่ได้ — คีย์หาย เน็ตล่ม โควตาหมด หรือฝั่งโน้นล่ม */
export class AiUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "AiUnavailableError";
  }
}

/** เรียกได้ แต่สิ่งที่ตอบกลับมาไม่ตรงรูปแบบที่ตกลงกันไว้ */
export class AiParseError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "AiParseError";
  }
}
