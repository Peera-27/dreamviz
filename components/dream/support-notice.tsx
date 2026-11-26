import { JournalIcon } from "@/components/dream/journal-icon";

/**
 * ขึ้นเมื่อ needsSupportPrompt() เป็นจริง — บันทึกสามครั้งล่าสุดเครียด 8 ขึ้นไปทั้งหมด
 *
 * เกณฑ์นี้อยู่ใน lib/dream/stats.ts มาตั้งแต่ต้นและ hook ก็คำนวณให้ทุกครั้ง
 * แต่ไม่เคยมีอะไรบนหน้าจอใช้ค่านั้นเลย ซึ่งเป็นช่องโหว่ที่แย่ที่สุดของแอปนี้
 * เพราะมันคือกรณีเดียวที่แอปควรพูดอะไรสักอย่างกับผู้ใช้จริงๆ
 *
 * จงใจไม่ใช้สี alert เต็มใบ ไม่ใช่การเตือนภัย แต่เป็นการยื่นมือ
 */
export function SupportNotice() {
  return (
    <aside
      role="note"
      className="bg-accent/10 p-6"
    >
      <h2 className="text-ink flex items-center gap-2 text-sm font-semibold">
        <JournalIcon name="heart" className="text-accent h-4 w-4" />{" "}
        ช่วงนี้ดูหนักอยู่นะ
      </h2>
      <p className="text-ink-muted mt-2 text-[0.95rem] leading-loose">
        บันทึกสามครั้งล่าสุดของคุณอยู่ในระดับความเครียดสูงติดกัน
        ถ้ารู้สึกว่าแบกไว้คนเดียวไม่ไหว
        การคุยกับใครสักคนไม่ใช่เรื่องใหญ่เกินไปเลย
      </p>
      <a
        href="tel:1323"
        className="bg-accent text-accent-ink hover:bg-accent-soft mt-4 inline-flex min-h-11 items-center gap-2 px-4 py-2 text-[0.9375rem] font-medium transition-colors"
      >
        <JournalIcon name="phone" className="h-4 w-4" /> สายด่วนสุขภาพจิต 1323 ·
        ฟรี 24 ชม.
      </a>
    </aside>
  );
}
