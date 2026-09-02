"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toDateKey } from "@/lib/dream/stats";
import type { ImportResult } from "@/lib/storage/history-repo";

export interface HistoryActionsProps {
  count: number;
  exportJson: () => string;
  importJson: (raw: string) => ImportResult;
  onClear: () => void;
}

/**
 * นำเข้า/ส่งออก/ล้างประวัติ
 *
 * ฟังก์ชันสามตัวนี้มีอยู่ใน history-repo มาตั้งแต่แรกแต่ไม่เคยมีปุ่มให้กด
 * ซึ่งเป็นปัญหาจริงเพราะบันทึกทั้งหมดอยู่ใน localStorage ของเบราว์เซอร์เดียว
 * ล้างข้อมูลเว็บทีเดียวก็หายหมด — ผู้ใช้ต้องมีทางสำรองข้อมูลของตัวเองออกไป
 */
export function HistoryActions({
  count,
  exportJson,
  importJson,
  onClear,
}: HistoryActionsProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleExport = () => {
    const blob = new Blob([exportJson()], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dreamviz-${toDateKey(new Date())}.json`;
    link.click();
    // ต้องคืน object URL ไม่งั้นก้อนข้อมูลค้างในหน่วยความจำจนปิดแท็บ
    // แต่คืนทันทีหลัง click() บางเบราว์เซอร์จะยกเลิกดาวน์โหลด จึงรอให้จบรอบอีเวนต์ก่อน
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setMessage(`ส่งออก ${count} บันทึกแล้ว`);
  };

  const handleImport = async (file: File) => {
    try {
      const result = importJson(await file.text());

      /**
       * importJson กลืน JSON ที่พังแล้วคืนศูนย์ทั้งคู่ ไม่ได้โยน error ออกมา
       * ทั้งสองศูนย์จึงแปลว่า "อ่านอะไรไม่ได้เลย" ไม่ใช่ "ไม่มีของใหม่"
       * ต้องแยกสองกรณีนี้ ไม่งั้นผู้ใช้เลือกไฟล์ผิดแล้วไม่มีทางรู้
       */
      if (result.added === 0 && result.skipped === 0) {
        setMessage(
          "ไฟล์นี้ไม่มีบันทึกที่อ่านได้ ต้องเป็นไฟล์ที่ส่งออกจาก DreamViz",
        );
        return;
      }

      setMessage(
        result.added === 0
          ? `บันทึกทั้ง ${result.skipped} รายการมีอยู่แล้ว ไม่ได้เพิ่มใหม่`
          : `นำเข้า ${result.added} บันทึก · ข้ามที่ซ้ำ ${result.skipped} รายการ`,
      );
    } catch {
      setMessage("เปิดไฟล์ไม่สำเร็จ ลองใหม่อีกครั้ง");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleExport}
          disabled={count === 0}
        >
          <span aria-hidden>⬇</span> ส่งออก
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => fileRef.current?.click()}
        >
          <span aria-hidden>⬆</span> นำเข้า
        </Button>

        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (confirm("ต้องการลบประวัติทั้งหมดใช่ไหม? กู้คืนไม่ได้")) {
              onClear();
              setMessage("ลบประวัติทั้งหมดแล้ว");
            }
          }}
          disabled={count === 0}
        >
          ล้างทั้งหมด
        </Button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImport(file);
            // เคลียร์ค่าไว้ เผื่อผู้ใช้เลือกไฟล์เดิมซ้ำ — ไม่งั้น onChange จะไม่ยิงอีก
            e.target.value = "";
          }}
        />
      </div>

      {message && (
        <p role="status" className="text-ink-muted text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
