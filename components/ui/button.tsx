import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

/**
 * ความโค้งอยู่ใน SHAPES ไม่ได้ฝังใน BASE เพราะ cn() ไม่ได้รวมคลาสที่ชนกัน
 * ส่ง className="rounded-full" เข้ามาทับจะไม่มีผล — .rounded-xl อยู่หลัง .rounded-full ในไฟล์ CSS
 */
const BASE =
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45";

const SHAPES = {
  default: "rounded-xl",
  pill: "rounded-full",
} as const;

type ButtonShape = keyof typeof SHAPES;

const VARIANTS: Record<ButtonVariant, string> = {
  /**
   * ปุ่มหลักเป็นไล่เฉดแสงเหนือ ไม่ใช่สีเดียว เพื่อให้เป็นจุดที่ตาไปหยุดจุดเดียวในหน้า
   * เงาใช้สี accent ไม่ใช่สีดำ เงาดำบนพื้นมืดมองไม่เห็นอยู่แล้ว
   */
  /**
   * sheen = ประกายที่วิ่งผ่านเป็นระยะ ใส่เฉพาะปุ่มหลักเท่านั้น
   * ถ้าใส่ทุกปุ่มจะไม่เหลือปุ่มไหนเด่นเลย ซึ่งตรงข้ามกับที่มันควรทำ
   */
  primary:
    "sheen bg-gradient-to-r from-accent-strong to-accent text-accent-ink " +
    "shadow-[0_8px_28px_-8px_var(--color-accent)] hover:brightness-110 hover:-translate-y-0.5 " +
    "hover:shadow-[0_12px_36px_-8px_var(--color-accent)]",
  secondary:
    "glass text-ink hover:border-glass-line-strong hover:-translate-y-0.5",
  ghost: "text-ink-muted hover:bg-glass hover:text-ink",
  danger: "text-alert hover:bg-alert/12",
};

/**
 * min-h ทุกขนาดเพื่อให้นิ้วกดโดนจริงบนมือถือ
 * ปุ่ม sm เดิมสูงราว 30px ซึ่งต่ำกว่าเกณฑ์เป้าหมายสัมผัสที่แนะนำไว้ที่ 44px มาก
 * ตัวอักษรก็ขยับขึ้นจาก text-xs ด้วย เพราะ 12px เล็กเกินไปสำหรับสระบนล่างของไทย
 */
const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-[0.95rem]",
  lg: "min-h-13 px-7 py-3.5 text-base",
};

/**
 * แยกออกมาเป็นฟังก์ชันเพื่อให้ <Link> ใช้หน้าตาเดียวกับปุ่มได้
 * โดยไม่ต้องเอา <button> ไปครอบ <a> ซึ่งผิดหลัก HTML
 */
export function buttonClasses(
  options: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    shape?: ButtonShape;
    className?: string;
  } = {},
): string {
  const {
    variant = "primary",
    size = "md",
    shape = "default",
    className,
  } = options;
  return cn(BASE, SHAPES[shape], VARIANTS[variant], SIZES[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
}

export function Button({
  variant = "primary",
  size = "md",
  shape = "default",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, shape, className })}
      {...props}
    />
  );
}
