import { describe, expect, test } from "bun:test";
import {
  createHistoryRepo,
  HISTORY_KEY,
  LEGACY_HISTORY_KEY,
} from "@/lib/storage/history-repo";
import { createMemoryStore, type KeyValueStore } from "@/lib/storage/kv";

const legacyEntries = [
  {
    id: 1735689600000,
    date: "1/1/2568 07:00:00",
    dreamText: "ฝันว่าวิ่งหนี",
    insight: "ความกดดัน",
    stressLevel: 7,
  },
  {
    id: 1735603200000,
    date: "31/12/2567 07:00:00",
    dreamText: "ฝันถึงทะเล",
    insight: "ผ่อนคลาย",
    stressLevel: 2,
  },
];

const analysis = {
  insight: "ใหม่",
  stressLevel: 5,
  emotions: [],
  symbols: [],
  themes: [],
  suggestion: "",
};

describe("createHistoryRepo", () => {
  test("ย้ายข้อมูลจากคีย์เก่าให้อัตโนมัติเมื่ออ่านครั้งแรก", () => {
    const store = createMemoryStore({
      [LEGACY_HISTORY_KEY]: JSON.stringify(legacyEntries),
    });
    const repo = createHistoryRepo(store);

    const entries = repo.list();
    expect(entries).toHaveLength(2);
    expect(entries[0].dreamText).toBe("ฝันว่าวิ่งหนี"); // ใหม่สุดขึ้นก่อน
    expect(entries[0].schemaVersion).toBe(2);
    // เขียนลงคีย์ใหม่แล้ว แต่ยังไม่แตะคีย์เก่า เผื่อผู้ใช้ต้องการกู้คืน
    expect(store.getItem(HISTORY_KEY)).not.toBeNull();
    expect(store.getItem(LEGACY_HISTORY_KEY)).not.toBeNull();
  });

  test("ไม่ย้ายซ้ำหลังผู้ใช้ล้างประวัติเอง", () => {
    const store = createMemoryStore({
      [LEGACY_HISTORY_KEY]: JSON.stringify(legacyEntries),
    });
    const repo = createHistoryRepo(store);
    repo.list();
    repo.clear();
    expect(repo.list()).toHaveLength(0);
  });

  test("JSON พังทั้งก้อน คืนรายการว่างแทนที่จะโยน error", () => {
    const store = createMemoryStore({ [HISTORY_KEY]: "{ไม่ใช่ json" });
    expect(createHistoryRepo(store).list()).toEqual([]);
  });

  test("รายการเสียแค่บางชิ้น ข้ามเฉพาะชิ้นนั้น ที่เหลือยังอยู่", () => {
    const store = createMemoryStore({
      [HISTORY_KEY]: JSON.stringify([
        legacyEntries[0],
        { id: 5 },
        legacyEntries[1],
      ]),
    });
    expect(createHistoryRepo(store).list()).toHaveLength(2);
  });

  test("add / remove ทำงานและบันทึกลงที่เก็บจริง", () => {
    const store = createMemoryStore();
    const repo = createHistoryRepo(store);

    const afterAdd = repo.add({ dreamText: "ฝันใหม่", analysis });
    expect(afterAdd).toHaveLength(1);
    expect(repo.list()).toHaveLength(1);

    const afterRemove = repo.remove(afterAdd[0].id);
    expect(afterRemove).toHaveLength(0);
    expect(repo.list()).toHaveLength(0);
  });

  test("quota เต็ม: ตัดรายการเก่าสุดทิ้งแล้วบันทึกเท่าที่ลงได้", () => {
    const map = new Map<string, string>();
    const capped: KeyValueStore = {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        if (v.length > 700) throw new Error("QuotaExceededError");
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    };
    const repo = createHistoryRepo(capped);
    let saved: unknown[] = [];
    for (let i = 0; i < 12; i++) {
      saved = repo.add({ dreamText: `ฝันครั้งที่ ${i}`, analysis });
    }
    expect(saved.length).toBeGreaterThan(0);
    expect(saved.length).toBeLessThan(12);
    expect((map.get(HISTORY_KEY) ?? "").length).toBeLessThanOrEqual(700);
  });

  test("export แล้ว import กลับ ไม่เกิดรายการซ้ำ", () => {
    const source = createHistoryRepo(createMemoryStore());
    source.add({ dreamText: "ฝัน ก", analysis });
    source.add({ dreamText: "ฝัน ข", analysis });
    const dump = source.exportJson();

    const target = createHistoryRepo(createMemoryStore());
    const first = target.importJson(dump);
    expect(first.added).toBe(2);

    const second = target.importJson(dump);
    expect(second.added).toBe(0);
    expect(second.skipped).toBe(2);
    expect(target.list()).toHaveLength(2);
  });

  test("ไม่มีที่เก็บ (SSR หรือเบราว์เซอร์บล็อก) ต้องไม่พัง", () => {
    const repo = createHistoryRepo(null);
    expect(repo.list()).toEqual([]);
    expect(() => repo.add({ dreamText: "ฝัน", analysis })).not.toThrow();
  });
});
