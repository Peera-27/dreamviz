"use client";
import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { JournalIcon } from "@/components/dream/journal-icon";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { DREAM_TEXT_MAX, DREAM_TEXT_MIN } from "@/lib/schemas/dream";
const STARTERS = [
  "ในฝันฉันอยู่ที่…",
  "มีคนที่ฉันรู้จักอยู่ด้วย คือ…",
  "ความรู้สึกตอนตื่นมาคือ…",
];
export interface DreamComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
}
export function DreamComposer({
  value,
  onChange,
  onSubmit,
  loading,
}: DreamComposerProps) {
  const inputId = useId();
  const hintId = useId();
  const validationId = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const { supported, recording, toggle } = useSpeechRecognition({
    onTranscript: onChange,
    getBaseText: () => value,
  });
  const length = value.trim().length;
  const tooShort = length > 0 && length < DREAM_TEXT_MIN;
  const tooLong = length > DREAM_TEXT_MAX;
  const canSubmit =
    !loading && !recording && length >= DREAM_TEXT_MIN && !tooLong;
  return (
    <form
      className="journal-paper"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      <div className="journal-paper-top">
        <span>
          <JournalIcon name="pen" />
          บันทึกหน้าใหม่
        </span>
        <span>YOUR DREAM, YOUR WORDS</span>
      </div>
      <div className="journal-paper-body">
        <label htmlFor={inputId}>เมื่อคืนนี้ คุณฝันถึงอะไร?</label>
        <p id={hintId}>เขียนเท่าที่จำได้ รายละเอียดเล็ก ๆ ก็มีความหมาย</p>
        <textarea
          ref={input}
          id={inputId}
          disabled={loading}
          aria-describedby={`${hintId} ${validationId}`}
          aria-invalid={tooLong || undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={
            recording ? "กำลังฟังคุณอยู่… พูดได้เลย" : "เมื่อคืนฉันฝันว่า…"
          }
          className={recording ? "is-recording" : undefined}
        />
        <div className="journal-word-count">
          <span>
            {recording
              ? "● กำลังฟัง · หยุดอัดเสียงก่อนวิเคราะห์"
              : "ให้เวลากับตัวเองได้เต็มที่"}
          </span>
          <span className={tooLong ? "text-alert" : undefined}>
            {length.toLocaleString("th-TH")} /{" "}
            {DREAM_TEXT_MAX.toLocaleString("th-TH")} ตัวอักษร
          </span>
        </div>
        {!value && (
          <div className="journal-prompts">
            <p>ยังไม่รู้จะเริ่มยังไง? ลองเลือกประโยคเปิด</p>
            <div>
              {STARTERS.map((starter) => (
                <button
                  type="button"
                  key={starter}
                  disabled={loading}
                  onClick={() => {
                    onChange(starter);
                    input.current?.focus();
                  }}
                >
                  {starter}
                  <span aria-hidden>↗</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <p id={validationId} className="journal-validation" aria-live="polite">
          {tooLong
            ? `ยาวเกินไป ตัดออกอีก ${(length - DREAM_TEXT_MAX).toLocaleString("th-TH")} ตัวอักษร`
            : tooShort
              ? `เล่าเพิ่มอีกนิดนะ อย่างน้อย ${DREAM_TEXT_MIN} ตัวอักษร`
              : ""}
        </p>
      </div>
      <div className="journal-paper-actions">
        <div>
          {supported ? (
            <Button
              variant="ghost"
              onClick={toggle}
              disabled={loading}
              aria-pressed={recording}
            >
              <JournalIcon name="mic" />
              {recording ? "หยุดอัดเสียง" : "พูดแทนพิมพ์"}
            </Button>
          ) : (
            <span className="journal-keyboard-note">
              <JournalIcon name="pen" />
              บันทึกทีละความทรงจำ
            </span>
          )}
          <span className="sr-only" aria-live="polite">
            {recording ? "กำลังบันทึกเสียง" : ""}
          </span>
        </div>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="journal-analyze-button"
        >
          {loading ? (
            <>
              <span
                aria-hidden
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              กำลังวิเคราะห์…
            </>
          ) : (
            <>
              สำรวจความหมาย <JournalIcon name="spark" />
            </>
          )}
        </Button>
      </div>
      <p className="journal-paper-note">
        {recording
          ? "กดหยุดอัดเสียงเมื่อเล่าจบ แล้วเริ่มสำรวจความหมาย"
          : `เล่าอย่างน้อย ${DREAM_TEXT_MIN} ตัวอักษร แล้วให้ AI ช่วยสะท้อนความรู้สึก`}
      </p>
    </form>
  );
}
