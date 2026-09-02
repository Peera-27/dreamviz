"use client";

import { useMemo, useSyncExternalStore } from "react";
import { averageStress, needsSupportPrompt } from "@/lib/dream/stats";
import {
  addEntry,
  clearEntries,
  exportEntries,
  getServerSnapshot,
  getSnapshot,
  importEntries,
  removeEntry,
  subscribe,
} from "@/lib/storage/history-store";

/**
 * หน้าเว็บคุยกับ hook ตัวนี้เท่านั้น ไม่แตะ localStorage ตรงๆ
 * วันที่ย้ายไปเก็บบนเซิร์ฟเวอร์ จะเปลี่ยนแค่ repo ข้างล่าง ไม่ต้องแก้ component
 */
export function useDreamHistory() {
  const entries = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const average = useMemo(() => averageStress(entries), [entries]);
  const showSupport = useMemo(() => needsSupportPrompt(entries), [entries]);

  return {
    entries,
    average,
    showSupport,
    add: addEntry,
    remove: removeEntry,
    clear: clearEntries,
    exportJson: exportEntries,
    importJson: importEntries,
  };
}
