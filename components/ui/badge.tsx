import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone = "neutral" | "accent" | "calm" | "caution" | "alert";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-glass-line bg-glass text-ink-muted",
  accent: "border-accent/40 bg-accent/12 text-accent-soft",
  calm: "border-calm/40 bg-calm/12 text-calm",
  caution: "border-caution/40 bg-caution/12 text-caution",
  alert: "border-alert/40 bg-alert/12 text-alert",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        // 0.8rem แทน text-xs (0.75rem) — สระบนล่างของไทยที่ 12px เริ่มอ่านไม่ออก
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.8rem] font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
