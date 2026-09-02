export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  /** กันหน่วยความจำโตไม่จำกัดเมื่อมีคีย์แปลกหน้าเข้ามาเรื่อยๆ */
  maxKeys?: number;
  /** ฉีดนาฬิกาเข้ามาได้เพื่อให้เทสต์เดินเวลาเองโดยไม่ต้องรอจริง */
  now?: () => number;
}

/**
 * Sliding window แบบเก็บในหน่วยความจำ
 * ข้อจำกัดที่ต้องรู้: บน serverless แต่ละ instance นับแยกกัน
 * พอสำหรับกันยิงรัวจากเครื่องเดียว แต่ถ้าจะเอาจริงจังบน production
 * ต้องเปลี่ยนไปใช้ที่เก็บส่วนกลาง เช่น Upstash Redis
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const { limit, windowMs, maxKeys = 5000, now = Date.now } = options;
  const hits = new Map<string, number[]>();

  function prune(cutoff: number) {
    for (const [key, times] of hits) {
      const alive = times.filter((t) => t > cutoff);
      if (alive.length === 0) hits.delete(key);
      else hits.set(key, alive);
    }
  }

  return {
    check(key: string): RateLimitDecision {
      const current = now();
      const cutoff = current - windowMs;
      const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);

      if (recent.length >= limit) {
        hits.set(key, recent);
        const oldest = recent[0];
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(
            1,
            Math.ceil((oldest + windowMs - current) / 1000),
          ),
        };
      }

      recent.push(current);
      hits.set(key, recent);
      if (hits.size > maxKeys) prune(cutoff);

      return {
        allowed: true,
        remaining: limit - recent.length,
        retryAfterSeconds: 0,
      };
    },
    reset() {
      hits.clear();
    },
  };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;

/**
 * ระบุตัวผู้เรียกจาก header ที่ reverse proxy ใส่มาให้
 * ปลอมได้ถ้าเข้าถึงเซิร์ฟเวอร์ตรงๆ จึงเป็นแค่ตัวชะลอ ไม่ใช่ระบบความปลอดภัย
 */
export function getClientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return req.headers.get("x-real-ip") ?? "unknown";
}
