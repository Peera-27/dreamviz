"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { FINE_POINTER, useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils/cn";

export interface TiltProps {
  children: ReactNode;
  /** องศาสูงสุดที่เอียงได้ การ์ดใบใหญ่ควรน้อยกว่าใบเล็ก */
  max?: number;
  className?: string;
}

/**
 * ครอบการ์ดให้เอียงตามเมาส์ พร้อมแสงสะท้อนที่ขยับตามมุม
 *
 * ────────────────────────────────────────────────────────────
 * ทำไมต้องเป็นตัวครอบ ไม่ใช่แก้ที่ Card เอง
 *
 * การ์ดทุกใบใช้ .glass ซึ่งมี backdrop-filter และ backdrop-filter
 * สร้าง containing block ใหม่ที่บังคับ preserve-3d ให้กลายเป็น flat
 * ถ้าเอา perspective ไปใส่ที่ Card ลูกข้างในจะแบนหมด
 * และชั้นแสงสะท้อนก็ต้องอยู่ "นอก" การ์ดด้วยเหตุผลเดียวกัน
 * ────────────────────────────────────────────────────────────
 *
 * ประสิทธิภาพ — การ์ดมีหลายใบในหน้าเดียว จึงต้องเคร่งกับสามข้อนี้:
 *   1. ไม่มี useState ในลูป pointermove (จะ re-render 60 ครั้ง/วินาที ต่อการ์ดหนึ่งใบ)
 *      เขียนลง CSS custom property ผ่าน ref แทน
 *   2. อ่าน getBoundingClientRect ครั้งเดียวตอนเมาส์เข้า ไม่ใช่ทุกเฟรม
 *      (อ่านทุกเฟรม = forced reflow ทุกเฟรม)
 *   3. throttle ด้วย requestAnimationFrame กันเฟรมซ้อน
 *
 * บนมือถือปิดสนิทและไม่ผูก listener เลย ไม่ใช่แค่เรื่องประสิทธิภาพ
 * แต่เพราะ tilt ที่ผูกกับ touch จะเอียงตอนคนกำลังจะกด = ปุ่มขยับหนีนิ้ว
 */
export function Tilt({ children, max = 10, className }: TiltProps) {
  const reduced = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER);

  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const enabled = !reduced && finePointer;

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      const rect = rectRef.current;
      if (!el || !rect) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;

        el.style.setProperty("--ry", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
        // ตำแหน่งแสงสะท้อน ตามเมาส์ตรงๆ เพื่อให้อ่านว่าเป็นแสงตกกระทบจุดนั้น
        el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      });
    },
    [max],
  );

  const handleEnter = useCallback(() => {
    rectRef.current = ref.current?.getBoundingClientRect() ?? null;
  }, []);

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  }, []);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  // ไม่รองรับ = คืน children ตรงๆ ไม่มี wrapper ส่วนเกินและไม่ผูก listener ใดๆ
  if (!enabled) return <>{children}</>;

  return (
    <div className={cn("scene h-full", className)}>
      <div
        ref={ref}
        data-tilt
        onPointerMove={handleMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        className="tilt-surface h-full"
      >
        {children}
      </div>
    </div>
  );
}
