"use client";
import { useId, useState } from "react";
import { AnalysisResult } from "@/components/dream/analysis-result";
import { JournalIcon } from "@/components/dream/journal-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatThaiDateTime } from "@/lib/dream/format";
import { STRESS_TONE_LABEL, stressTone } from "@/lib/dream/stress";
import { MOOD_LABELS, type DreamEntry } from "@/lib/schemas/dream";
export interface HistoryListProps {
  entries: DreamEntry[];
  onRemove: (id: string) => void;
}
export function HistoryList({ entries, onRemove }: HistoryListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const listId = useId();
  if (!entries.length)
    return (
      <div className="journal-empty">
        <JournalIcon name="book" />
        <h3>หน้าถัดไป รอเรื่องราวของคุณอยู่</h3>
        <p>
          เริ่มจากเขียนความฝัน แล้วกดบันทึกหลังวิเคราะห์เสร็จ
          เรื่องราวของคุณจะถูกรวบรวมไว้ที่นี่
        </p>
      </div>
    );
  return (
    <ul className="journal-entry-list">
      {entries.map((entry, index) => {
        const open = openId === entry.id;
        const tone = stressTone(entry.analysis.stressLevel);
        const date = new Date(entry.createdAt);
        const panelId = `${listId}-${index}`;
        return (
          <li key={entry.id} className="journal-entry" data-open={open}>
            <div className="journal-entry-row">
              <div className="journal-date-stamp" aria-hidden="true">
                <span>
                  {date.toLocaleDateString("th-TH", { month: "short" })}
                </span>
                <strong>{date.getDate().toString().padStart(2, "0")}</strong>
                <span>
                  {date.toLocaleDateString("th-TH", { year: "numeric" })}
                </span>
              </div>
              <button
                className="journal-entry-toggle"
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : entry.id)}
              >
                <time dateTime={entry.createdAt}>
                  {formatThaiDateTime(entry.createdAt)}
                </time>
                <p
                  className={
                    open
                      ? "journal-entry-text"
                      : "journal-entry-text line-clamp-2"
                  }
                >
                  {entry.dreamText}
                </p>
                <div className="journal-entry-meta">
                  {entry.analysis.mood && (
                    <span className="journal-mood-label">
                      {MOOD_LABELS[entry.analysis.mood]}
                    </span>
                  )}
                  <Badge tone={tone}>
                    {entry.analysis.stressLevel}/10 · {STRESS_TONE_LABEL[tone]}
                  </Badge>
                  <span className="journal-read-link">
                    {open ? "ย่อบันทึก" : "อ่านความหมาย"}
                    <JournalIcon name="arrow" />
                  </span>
                </div>
              </button>
              <button
                type="button"
                className="journal-delete"
                aria-label={`ลบบันทึกวันที่ ${formatThaiDateTime(entry.createdAt)}`}
                aria-expanded={deleteId === entry.id}
                onClick={() =>
                  setDeleteId(deleteId === entry.id ? null : entry.id)
                }
              >
                <JournalIcon name="trash" />
              </button>
            </div>
            {deleteId === entry.id && (
              <div className="journal-delete-confirm">
                <p>ลบบันทึกนี้จากสมุดของคุณ?</p>
                <div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setDeleteId(null)}
                  >
                    เก็บไว้
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      onRemove(entry.id);
                      setDeleteId(null);
                      if (open) setOpenId(null);
                    }}
                  >
                    ลบบันทึก
                  </Button>
                </div>
              </div>
            )}
            <div id={panelId} hidden={!open} className="journal-entry-detail">
              {open && <AnalysisResult analysis={entry.analysis} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
