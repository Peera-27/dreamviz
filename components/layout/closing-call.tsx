import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

/** ปิดท้ายทุกหน้า: กลับสีเป็นกระดาษงาช้าง คำถามใหญ่ และปุ่มเดียว */
export function ClosingCall({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="lux-close" aria-labelledby="close-title">
      <Reveal>
        <h2 id="close-title">{title}</h2>
      </Reveal>
      <div className="lux-close-row">
        <Reveal delay={0.08}>
          <p>{children}</p>
        </Reveal>
        <Reveal delay={0.16}>
          <Link href="/analyze" className="lux-button is-ink">
            เริ่มบันทึกความฝัน <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
