import Link from "next/link";

/**
 * คำเตือนนี้เคยอยู่แต่ใน README ซึ่งผู้ใช้จริงไม่มีวันได้อ่าน
 * แอปที่ประเมินสภาพจิตใจควรบอกขอบเขตของตัวเองให้เห็นบนหน้าเว็บทุกหน้า
 */
const LINKS = [
  { href: "/analyze", label: "วิเคราะห์ความฝัน" },
  { href: "/about", label: "เกี่ยวกับโครงการ" },
  { href: "/contact", label: "ผู้จัดทำ" },
];

export function Footer() {
  return (
    <footer className="mt-24 px-4 pb-6 sm:px-6">
      <div className="glass mx-auto max-w-6xl rounded-2xl px-6 py-8 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm space-y-3">
            <p className="text-ink flex items-center gap-2 font-bold">
              <span aria-hidden>🌙</span>
              Dream<span className="text-aurora -ml-2">Viz</span>
            </p>
            <p className="text-ink-muted text-sm leading-relaxed">
              จัดทำเพื่อการศึกษาในรายวิชา การใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน
            </p>
          </div>

          <nav aria-label="ลิงก์ท้ายเว็บ">
            <ul className="space-y-2 text-sm">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ink-muted hover:text-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/**
         * กล่องสายด่วนต้องเด่นกว่าลิงก์ทั่วไป เพราะเป็นข้อความเดียวในหน้า
         * ที่อาจมีคนต้องใช้จริงตอนที่กำลังแย่ ไม่ใช่ข้อความประกอบ
         */}
        <div className="border-alert/30 bg-alert/8 mt-8 rounded-2xl border p-4">
          <p className="text-ink-muted text-sm leading-relaxed">
            หากรู้สึกว่ารับมือไม่ไหว โทรสายด่วนสุขภาพจิต{" "}
            <a
              href="tel:1323"
              className="text-alert font-semibold underline underline-offset-4"
            >
              1323
            </a>{" "}
            ได้ตลอด 24 ชั่วโมง
          </p>
        </div>

        <p className="border-glass-line text-ink-subtle mt-6 border-t pt-6 text-sm leading-relaxed">
          ผลวิเคราะห์เป็นการประเมินเบื้องต้นจากปัญญาประดิษฐ์เท่านั้น
          ไม่สามารถใช้แทนการวินิจฉัยของแพทย์หรือผู้เชี่ยวชาญด้านสุขภาพจิตได้
        </p>
      </div>
    </footer>
  );
}
