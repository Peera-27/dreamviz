import { describe, expect, test } from "bun:test";
import { createRateLimiter, getClientKey } from "@/lib/rate-limit";

function fakeClock(start = 1_000_000) {
  let current = start;
  return {
    now: () => current,
    advance: (ms: number) => {
      current += ms;
    },
  };
}

describe("createRateLimiter", () => {
  test("ปล่อยผ่านจนครบโควตา แล้วบล็อกตัวถัดไป", () => {
    const clock = fakeClock();
    const limiter = createRateLimiter({
      limit: 3,
      windowMs: 60_000,
      now: clock.now,
    });

    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(true);
    const third = limiter.check("a");
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const fourth = limiter.check("a");
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBe(60);
  });

  test("แต่ละคีย์นับแยกกัน", () => {
    const clock = fakeClock();
    const limiter = createRateLimiter({
      limit: 1,
      windowMs: 60_000,
      now: clock.now,
    });

    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("b").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });

  test("หน้าต่างเลื่อนไปตามเวลา ไม่ใช่รีเซ็ตเป็นช่วงๆ", () => {
    const clock = fakeClock();
    const limiter = createRateLimiter({
      limit: 2,
      windowMs: 60_000,
      now: clock.now,
    });

    limiter.check("a");
    clock.advance(30_000);
    limiter.check("a");
    expect(limiter.check("a").allowed).toBe(false);

    // ผ่านไปอีก 31 วินาที ครั้งแรกหลุดหน้าต่างแล้ว จึงเหลือที่ว่างหนึ่งช่อง
    clock.advance(31_000);
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("a").allowed).toBe(false);
  });

  test("retryAfterSeconds นับจากคำขอที่เก่าที่สุดในหน้าต่าง", () => {
    const clock = fakeClock();
    const limiter = createRateLimiter({
      limit: 1,
      windowMs: 60_000,
      now: clock.now,
    });

    limiter.check("a");
    clock.advance(45_000);
    expect(limiter.check("a").retryAfterSeconds).toBe(15);
  });

  test("reset ล้างทุกคีย์", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    limiter.check("a");
    expect(limiter.check("a").allowed).toBe(false);
    limiter.reset();
    expect(limiter.check("a").allowed).toBe(true);
  });
});

describe("getClientKey", () => {
  const make = (headers: Record<string, string>) =>
    new Request("http://localhost/api/analyze", { headers });

  test("ใช้ค่าแรกของ x-forwarded-for", () => {
    expect(
      getClientKey(make({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" })),
    ).toBe("203.0.113.9");
  });

  test("ถอยไปใช้ x-real-ip เมื่อไม่มี x-forwarded-for", () => {
    expect(getClientKey(make({ "x-real-ip": "198.51.100.7" }))).toBe(
      "198.51.100.7",
    );
  });

  test("ไม่มี header ใดเลยได้ค่า unknown", () => {
    expect(getClientKey(make({}))).toBe("unknown");
  });
});
