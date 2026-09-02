import { NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

const SYSTEM_PROMPT = `คุณคือผู้ช่วยวิเคราะห์ความฝันที่อบอุ่นและเข้าใจความรู้สึกคน
วิเคราะห์ความฝันที่ผู้ใช้เล่ามา แล้วตอบกลับเป็นภาษาไทยเสมอ

- insight: คำวิเคราะห์ความฝัน สื่อถึงอารมณ์และสิ่งที่อาจสะท้อนจากจิตใต้สำนึก
  เขียนให้อ่านง่าย เป็นกันเอง ความยาวประมาณ 3-5 ประโยค
- stressLevel: ระดับความเครียดที่ประเมินได้จากความฝัน เป็นตัวเลข 1-10
  (1 = ผ่อนคลายมาก, 10 = เครียดหนักมาก)

ห้ามวินิจฉัยโรคหรือให้คำแนะนำทางการแพทย์`;

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("ยังไม่ได้ตั้งค่า GEMINI_API_KEY");
    return NextResponse.json(
      { error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์" },
      { status: 500 },
    );
  }

  try {
    const { dreamText } = await req.json();

    if (typeof dreamText !== "string" || !dreamText.trim()) {
      return NextResponse.json(
        { error: "กรุณาเล่าความฝันของคุณก่อน" },
        { status: 400 },
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        // บังคับให้ตอบเป็น JSON ตามรูปแบบที่หน้า /analyze ใช้
        responseMimeType: "application/json",
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            insight: {
              type: SchemaType.STRING,
              description: "คำวิเคราะห์ความฝันเป็นภาษาไทย 3-5 ประโยค",
            },
            stressLevel: {
              type: SchemaType.INTEGER,
              description: "ระดับความเครียด 1-10",
            },
          },
          required: ["insight", "stressLevel"],
        },
      },
    });

    const result = await model.generateContent(dreamText);
    const data = JSON.parse(result.response.text());

    return NextResponse.json({
      insight: String(data.insight ?? ""),
      stressLevel: Math.min(10, Math.max(1, Number(data.stressLevel) || 1)),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "วิเคราะห์ความฝันไม่สำเร็จ ลองใหม่อีกครั้ง" },
      { status: 500 },
    );
  }
}
