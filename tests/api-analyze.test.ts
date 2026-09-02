import { describe, expect, test } from "bun:test";
import { POST } from "@/app/api/analyze/route";

/**
 * เทสต์เฉพาะเส้นทางที่ "ไม่แตะโมเดลจริง" คือ validation กับ rate limit
 * ทุกเคสตั้งใจให้ตกก่อนถึงขั้นเรียก Gemini จึงไม่มีการยิง API จริงและไม่เปลืองโควตา
 * แต่ละเคสใช้ IP คนละตัว เพื่อไม่ให้โควตาของเคสหนึ่งไปกวนอีกเคส
 */
function request(body: unknown, ip: string) {
  return new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  test("body ที่ไม่ใช่ JSON ได้ 400", async () => {
    const res = await POST(request("ไม่ใช่ json", "203.0.113.1"));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toMatchObject({ code: "INVALID_INPUT" });
  });

  test("ไม่ส่ง dreamText มาเลยได้ 400", async () => {
    const res = await POST(request({}, "203.0.113.2"));
    expect(res.status).toBe(400);
  });

  test("ข้อความสั้นเกินไปได้ 400 พร้อมข้อความอธิบายเป็นภาษาไทย", async () => {
    const res = await POST(request({ dreamText: "สั้น" }, "203.0.113.3"));
    expect(res.status).toBe(400);
    const body = (await res.json()) as { code: string; error: string };
    expect(body.code).toBe("INVALID_INPUT");
    expect(body.error).toContain("10 ตัวอักษร");
  });

  test("ข้อความยาวเกิน 4,000 ตัวอักษรได้ 400", async () => {
    const res = await POST(
      request({ dreamText: "ฝัน".repeat(3000) }, "203.0.113.4"),
    );
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("ยาวเกินไป");
  });

  test("ยิงถี่เกินโควตาได้ 429 พร้อม header Retry-After", async () => {
    const ip = "203.0.113.5";
    let last: Response | null = null;
    // ยิงด้วย payload ที่ตกด่าน validation อยู่แล้ว เพื่อไม่ให้หลุดไปถึงโมเดล
    for (let i = 0; i < 30; i++) {
      last = await POST(request({ dreamText: "x" }, ip));
      if (last.status === 429) break;
    }
    expect(last?.status).toBe(429);
    expect(last?.headers.get("Retry-After")).toBeTruthy();
    await expect(last!.json()).resolves.toMatchObject({ code: "RATE_LIMITED" });
  });
});
