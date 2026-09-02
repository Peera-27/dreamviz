"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * อ่านผลของ media query แบบ reactive
 *
 * ใช้ useSyncExternalStore แทน useEffect + setState ตามแพตเทิร์นเดียวกับ
 * lib/storage/history-store.ts และ lib/theme.ts — matchMedia คือ state ที่อยู่นอก React
 * ถ้าไปอ่านใน effect แล้ว setState จะเกิด render ซ้อนทุกครั้งที่โหลดหน้า
 * และ React 19 ก็เตือนเรื่องนี้ตรงๆ
 *
 * ฝั่งเซิร์ฟเวอร์ตอบ false เสมอ — ของที่ต้องรอ query นี้จะโผล่หลัง hydrate
 * ซึ่งถูกต้องแล้ว เพราะเซิร์ฟเวอร์ไม่มีทางรู้ว่าเครื่องผู้ใช้เป็นแบบไหน
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/** เมาส์หรือปากกาที่เล็งได้แม่น — ไม่ใช่นิ้ว */
export const FINE_POINTER = "(pointer: fine)";
