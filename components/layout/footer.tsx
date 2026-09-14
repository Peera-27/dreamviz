import Link from "next/link";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-top">
          <div>
            <Link href="/" className="brand-name">
              ✧ DreamViz
            </Link>
            <p className="text-ink-subtle mt-3 text-xs">
              พื้นที่เล็ก ๆ สำหรับโลกข้างในของคุณ
            </p>
          </div>
          <nav className="footer-links" aria-label="ลิงก์ท้ายเว็บ">
            <Link href="/analyze">สมุดความฝัน ↗</Link>
            <Link href="/about">เกี่ยวกับโครงการ</Link>
            <Link href="/contact">ผู้จัดทำ</Link>
          </nav>
        </div>
        <div className="footer-fineprint">
          <p className="max-w-xl">
            จัดทำเพื่อการศึกษา · ผลวิเคราะห์จาก AI เป็นการประเมินเบื้องต้น
            ไม่สามารถใช้แทนการวินิจฉัยของแพทย์หรือผู้เชี่ยวชาญด้านสุขภาพจิตได้
          </p>
          <p>
            หากรู้สึกว่ารับมือไม่ไหว
            <br />
            สายด่วนสุขภาพจิต{" "}
            <a
              href="tel:1323"
              className="text-accent underline underline-offset-4"
            >
              1323
            </a>{" "}
            ตลอด 24 ชั่วโมง
          </p>
        </div>
      </div>
    </footer>
  );
}
