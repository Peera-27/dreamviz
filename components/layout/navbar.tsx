"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
const LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/analyze", label: "สมุดความฝัน" },
  { href: "/about", label: "เกี่ยวกับเรา" },
  { href: "/contact", label: "ผู้จัดทำ" },
];
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2"
        >
          <span className="brand-mark" aria-hidden>
            ✧
          </span>
          <span className="brand-name">
            DreamViz<small>AI</small>
          </span>
        </Link>
        <nav aria-label="เมนูหลัก" className="desktop-links">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/analyze" className="nav-start">
            เริ่มสำรวจ ↗
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="เมนูมือถือ"
          className="mobile-links md:hidden"
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
