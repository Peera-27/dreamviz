"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils/cn";

const LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/analyze", label: "วิเคราะห์ความฝัน" },
  { href: "/about", label: "เกี่ยวกับโครงการ" },
  { href: "/contact", label: "ผู้จัดทำ" },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <div className="glass rounded-2xl px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="text-ink flex items-center gap-2.5">
              <span
                aria-hidden
                className="from-aurora-1 via-accent to-aurora-3 grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br text-sm shadow-lg"
              >
                🌙
              </span>
              <span className="text-lg font-bold tracking-tight">
                Dream<span className="text-aurora">Viz</span>
              </span>
            </Link>

            <nav aria-label="เมนูหลัก" className="hidden md:block">
              <ul className="flex items-center gap-1 text-sm">
                {LINKS.map((link) => {
                  const active = isActive(pathname, link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative block rounded-xl px-3.5 py-2 transition-colors",
                          active
                            ? "text-ink"
                            : "text-ink-muted hover:text-ink hover:bg-glass",
                        )}
                      >
                        {/**
                         * ไฮไลต์เป็น element เดียวที่ layoutId เดียวกันทุกลิงก์
                         * framer-motion จึงเลื่อนมันจากปุ่มเก่าไปปุ่มใหม่ได้เอง
                         * แทนที่จะเป็นพื้นหลังโผล่/หายทีละอันแบบกระตุก
                         */}
                        {active && (
                          <motion.span
                            layoutId="nav-pill"
                            aria-hidden
                            className="bg-accent/18 border-accent/35 absolute inset-0 -z-10 rounded-xl border"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                          />
                        )}
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
                className="border-glass-line text-ink-muted hover:text-ink grid h-9 w-9 place-items-center rounded-full border transition-colors md:hidden"
              >
                <span aria-hidden className="text-sm leading-none">
                  {open ? "✕" : "☰"}
                </span>
              </button>
            </div>
          </div>

          {open && (
            <nav
              id="mobile-nav"
              aria-label="เมนูหลัก (มือถือ)"
              className="border-glass-line mt-3 border-t pt-3 md:hidden"
            >
              <ul className="grid gap-1 text-sm">
                {LINKS.map((link) => {
                  const active = isActive(pathname, link.href);

                  return (
                    <li key={link.href}>
                      {/**
                       * ปิดเมนูตรงนี้ ไม่ใช่ใน effect ที่เฝ้า pathname
                       * เพราะ "กดลิงก์" คือเหตุการณ์ที่ทำให้เมนูควรปิด ไม่ใช่ผลข้างเคียงของการเปลี่ยนหน้า
                       * และวิธีนี้ยังปิดให้ด้วยตอนกดลิงก์ของหน้าที่เปิดอยู่แล้ว ซึ่ง pathname ไม่เปลี่ยน
                       */}
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block rounded-xl px-3.5 py-2.5 transition-colors",
                          active
                            ? "bg-accent/18 border-accent/35 text-ink border"
                            : "text-ink-muted hover:bg-glass hover:text-ink",
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
