import type { DreamAnalysis, DreamEntry } from "@/lib/schemas/dream";
import {
  createHistoryRepo,
  type HistoryRepo,
  type ImportResult,
} from "@/lib/storage/history-repo";

/**
 * External store บางๆ ครอบ repo อีกชั้น เพื่อให้ใช้กับ useSyncExternalStore ได้
 * เหตุผลที่ไม่ใช้ useState + useEffect: การอ่าน localStorage ตอน mount แล้ว setState
 * ทำให้เกิด render ซ้อน และ React ไม่แนะนำ — useSyncExternalStore จัดการ
 * ทั้งเรื่อง hydration และการ sync หลายคอมโพเนนต์ให้เอง
 */

const EMPTY: DreamEntry[] = [];
const listeners = new Set<() => void>();

let repo: HistoryRepo | null = null;
let snapshot: DreamEntry[] = EMPTY;
let loaded = false;

function getRepo(): HistoryRepo {
  repo ??= createHistoryRepo();
  return repo;
}

function commit(next: DreamEntry[]) {
  snapshot = next;
  loaded = true;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * ต้องคืนอ้างอิงเดิมทุกครั้งที่ข้อมูลไม่เปลี่ยน
 * ไม่อย่างนั้น useSyncExternalStore จะ re-render วนไม่จบ
 */
export function getSnapshot(): DreamEntry[] {
  if (!loaded) {
    snapshot = getRepo().list();
    loaded = true;
  }
  return snapshot;
}

/** ตอน SSR และตอน hydrate ครั้งแรกต้องได้ค่าว่างเสมอ ไม่งั้น markup ไม่ตรงกัน */
export function getServerSnapshot(): DreamEntry[] {
  return EMPTY;
}

export function addEntry(input: {
  dreamText: string;
  analysis: DreamAnalysis;
}): void {
  commit(getRepo().add(input));
}

export function removeEntry(id: string): void {
  commit(getRepo().remove(id));
}

export function clearEntries(): void {
  commit(getRepo().clear());
}

export function exportEntries(): string {
  return getRepo().exportJson();
}

export function importEntries(raw: string): ImportResult {
  const result = getRepo().importJson(raw);
  commit(result.entries);
  return { added: result.added, skipped: result.skipped };
}

/** ใช้ในเทสต์เท่านั้น: ล้าง state ที่ค้างอยู่ในหน่วยความจำของโมดูล */
export function resetHistoryStore(): void {
  repo = null;
  snapshot = EMPTY;
  loaded = false;
  listeners.clear();
}
