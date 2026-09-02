"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { EASE_OUT } from "@/lib/motion";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  setTheme,
  subscribeTheme,
  type Theme,
} from "@/lib/theme";

const NEXT_OPTION: Record<Theme, { label: string; icon: string }> = {
  // ไอคอนคือ "ธีมที่จะได้ถ้ากด" ไม่ใช่ธีมปัจจุบัน ป้ายกำกับจึงต้องพูดตรงกัน
  dark: { label: "โหมดกลางวัน", icon: "☀️" },
  light: { label: "โหมดกลางคืน", icon: "🌙" },
};

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );

  const reduced = useReducedMotion();
  const next: Theme = theme === "dark" ? "light" : "dark";
  const option = NEXT_OPTION[theme];

  return (
    <motion.button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`สลับเป็น${option.label}`}
      title={`สลับเป็น${option.label}`}
      whileHover={reduced ? undefined : { scale: 1.1 }}
      whileTap={reduced ? undefined : { scale: 0.9 }}
      className="border-glass-line text-ink-muted hover:text-ink hover:border-glass-line-strong grid h-9 w-9 place-items-center overflow-hidden rounded-full border transition-colors"
    >
      {/**
       * ไอคอนเก่าหมุนออกทางล่าง ไอคอนใหม่หมุนเข้าจากบน
       * mode="wait" ไม่จำเป็นเพราะทั้งคู่วางทับกันด้วย absolute ไม่ได้ดันกัน
       * key ต้องผูกกับธีม ไม่งั้น React มองว่าเป็น element เดิมแล้วไม่เล่นแอนิเมชัน
       */}
      <AnimatePresence initial={false}>
        <motion.span
          key={theme}
          aria-hidden
          initial={reduced ? false : { y: -18, opacity: 0, rotate: -90 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 18, opacity: 0, rotate: 90 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="col-start-1 row-start-1 text-sm leading-none"
        >
          {option.icon}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
