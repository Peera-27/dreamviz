import { describe, expect, test } from "bun:test";
import { stressTone, STRESS_TONE_LABEL } from "@/lib/dream/stress";

describe("stressTone", () => {
  test("1-4 คือผ่อนคลาย", () => {
    expect(stressTone(1)).toBe("calm");
    expect(stressTone(4)).toBe("calm");
  });

  test("5-7 คือเริ่มตึง", () => {
    expect(stressTone(5)).toBe("caution");
    expect(stressTone(7)).toBe("caution");
  });

  test("8-10 คือเครียดสูง", () => {
    expect(stressTone(8)).toBe("alert");
    expect(stressTone(10)).toBe("alert");
  });

  test("ทุกโทนมีคำอธิบายภาษาไทยครบ", () => {
    for (const tone of ["calm", "caution", "alert"] as const) {
      expect(STRESS_TONE_LABEL[tone].length).toBeGreaterThan(0);
    }
  });
});
