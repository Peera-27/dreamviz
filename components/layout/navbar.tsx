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
        <Link href="/" onClick={() => setOpen(false)} className="brand-name">
          DreamViz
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
          <Link href="/analyze" className="lux-button nav-start">
            เริ่มบันทึก
          </Link>
          <button
            type="button"
            className="min-h-11 px-2 text-[15px] md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? "ปิด" : "เมนู"}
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
