/**
 * ชั้นบางๆ คั่นระหว่างแอปกับ localStorage
 * มีไว้เพื่อสองอย่าง: เทสต์ได้โดยไม่ต้องมีเบราว์เซอร์
 * และวันที่ย้ายไปเก็บบนเซิร์ฟเวอร์จะเปลี่ยนแค่ implementation ตัวนี้
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStore(
  seed: Record<string, string> = {},
): KeyValueStore {
  const map = new Map(Object.entries(seed));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

/**
 * คืน null เมื่ออยู่ฝั่งเซิร์ฟเวอร์ หรือเมื่อเบราว์เซอร์บล็อก site data
 * (โหมดส่วนตัวบางตัว throw ตั้งแต่ตอน "อ่าน" property ไม่ใช่ตอนเรียกใช้)
 */
export function getBrowserStore(): KeyValueStore | null {
  if (typeof window === "undefined") return null;
  try {
    const probe = "__dreamviz_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}
