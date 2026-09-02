import {
  CURRENT_SCHEMA_VERSION,
  parseStoredEntry,
  type DreamAnalysis,
  type DreamEntry,
} from "@/lib/schemas/dream";
import { getBrowserStore, type KeyValueStore } from "@/lib/storage/kv";

export const HISTORY_KEY = "dreamviz:history:v2";
/** คีย์ของแอปเวอร์ชันก่อน — อ่านครั้งเดียวเพื่อย้ายข้อมูล แล้วปล่อยทิ้งไว้เป็นสำเนาสำรอง */
export const LEGACY_HISTORY_KEY = "dream_history";
export const MAX_ENTRIES = 500;

export interface ImportResult {
  added: number;
  skipped: number;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function byNewestFirst(a: DreamEntry, b: DreamEntry) {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}

/** รับ JSON ดิบ คืนเฉพาะรายการที่ parse ผ่าน — รายการที่พังถูกข้าม ไม่ทำให้ทั้งก้อนหาย */
function parseList(raw: string | null): DreamEntry[] {
  if (!raw) return [];
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    return [];
  }
  const list = Array.isArray(decoded)
    ? decoded
    : Array.isArray((decoded as { entries?: unknown })?.entries)
      ? (decoded as { entries: unknown[] }).entries
      : [];

  return list
    .map(parseStoredEntry)
    .filter((entry): entry is DreamEntry => entry !== null);
}

export function createHistoryRepo(
  store: KeyValueStore | null = getBrowserStore(),
) {
  /**
   * เขียนลงที่เก็บ ถ้าโดน quota เต็มจะค่อยๆ ตัดรายการเก่าสุดทิ้งแล้วลองใหม่
   * คืนรายการที่บันทึกได้จริง เพื่อให้ state บนหน้าจอตรงกับสิ่งที่อยู่ในเครื่อง
   */
  function persist(entries: DreamEntry[]): DreamEntry[] {
    if (!store) return entries;
    let candidate = entries.slice(0, MAX_ENTRIES);
    while (candidate.length > 0) {
      try {
        store.setItem(HISTORY_KEY, JSON.stringify(candidate));
        return candidate;
      } catch {
        candidate = candidate.slice(0, candidate.length - 1);
      }
    }
    try {
      store.setItem(HISTORY_KEY, "[]");
    } catch {
      // เขียนไม่ได้เลย — ปล่อยให้ทำงานต่อแบบไม่บันทึก ดีกว่าโยน error ใส่หน้าจอ
    }
    return [];
  }

  function list(): DreamEntry[] {
    if (!store) return [];

    const raw = store.getItem(HISTORY_KEY);
    if (raw !== null) return parseList(raw).sort(byNewestFirst);

    // ยังไม่เคยมีคีย์ v2 = เพิ่งอัปเกรดมา จึงย้ายของเก่ามาให้ครั้งเดียว
    const migrated = parseList(store.getItem(LEGACY_HISTORY_KEY)).sort(
      byNewestFirst,
    );
    return persist(migrated);
  }

  function add(input: {
    dreamText: string;
    analysis: DreamAnalysis;
  }): DreamEntry[] {
    const entry: DreamEntry = {
      id: newId(),
      createdAt: new Date().toISOString(),
      dreamText: input.dreamText,
      analysis: input.analysis,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    };
    return persist([entry, ...list()]);
  }

  function remove(id: string): DreamEntry[] {
    return persist(list().filter((entry) => entry.id !== id));
  }

  function clear(): DreamEntry[] {
    // เขียนอาร์เรย์ว่างทับ แทนที่จะลบคีย์ทิ้ง ไม่อย่างนั้นการอ่านครั้งถัดไป
    // จะเข้าใจว่ายังไม่เคยอัปเกรด แล้วดูดบันทึกเก่าจากคีย์ v1 กลับเข้ามาใหม่
    return persist([]);
  }

  function exportJson(): string {
    return JSON.stringify(
      {
        app: "dreamviz",
        schemaVersion: CURRENT_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        entries: list(),
      },
      null,
      2,
    );
  }

  function importJson(raw: string): ImportResult & { entries: DreamEntry[] } {
    const incoming = parseList(raw);
    const existing = list();
    const seen = new Set(existing.map((entry) => entry.id));

    const fresh = incoming.filter((entry) => !seen.has(entry.id));
    const merged = [...fresh, ...existing].sort(byNewestFirst);
    const entries = persist(merged);

    return {
      added: fresh.length,
      skipped: incoming.length - fresh.length,
      entries,
    };
  }

  return { list, add, remove, clear, exportJson, importJson };
}

export type HistoryRepo = ReturnType<typeof createHistoryRepo>;
