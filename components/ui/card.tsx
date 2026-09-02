import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type CardTone = "glass" | "raised" | "accent" | "plain";
type CardPadding = "none" | "sm" | "md" | "lg";

/**
 * ทุกโทนใช้พื้นผิวกระจกเป็นฐาน เพราะฉากหลังแสงเหนือต้องมองทะลุขึ้นมาได้
 * ถ้าการ์ดทึบ ธีมจะเหลือแค่แถบสีที่ขอบจอ ไม่ใช่บรรยากาศทั้งหน้า
 *
 * แต่ละโทนต้องเป็นคลาสเดียวจบ ห้ามผสมคลาสสีเพิ่ม — ดูเหตุผลที่ glass-accent ใน globals.css
 */
const TONES: Record<CardTone, string> = {
  glass: "glass",
  raised: "glass-strong",
  accent: "glass-accent",
  plain: "border border-line bg-surface",
};

/**
 * ระยะขอบในต้องมาจาก prop ไม่ใช่ส่ง className="p-0" เข้ามาทับ
 *
 * cn() เป็นแค่การต่อสตริง ไม่ได้รวมคลาสที่ชนกันแบบ tailwind-merge
 * เวลาชน ผู้ชนะคือคลาสที่อยู่หลังกว่าในไฟล์ CSS ไม่ใช่คลาสที่เขียนทีหลังใน JSX
 * ซึ่ง .p-6 อยู่หลัง .p-0 — className="p-0" จึงไม่เคยมีผลเลย
 */
const PADDINGS: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-10 sm:p-14",
};

/**
 * ยกลอยตอนเอาเมาส์ชี้ ใช้กับการ์ดที่กดได้หรือเป็นเนื้อหาชิ้นเดี่ยวๆ ในกริด
 * ทำเป็นคลาส CSS ล้วนไม่ใช่ framer-motion เพราะการ์ดพวกนี้มีเยอะมากในหน้าเดียว
 * การผูก motion component ให้ทุกใบเป็นการจ่ายค่า JavaScript ให้กับสิ่งที่ CSS ทำได้ฟรี
 */
const INTERACTIVE =
  "transition-[transform,border-color,box-shadow] duration-300 " +
  "hover:-translate-y-1 hover:border-glass-line-strong hover:shadow-[0_18px_50px_-24px_var(--color-accent)]";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: CardPadding;
  /** ยกลอยตอน hover */
  interactive?: boolean;
}

export function Card({
  tone = "glass",
  padding = "md",
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card",
        TONES[tone],
        PADDINGS[padding],
        interactive && INTERACTIVE,
        className,
      )}
      {...props}
    />
  );
}
