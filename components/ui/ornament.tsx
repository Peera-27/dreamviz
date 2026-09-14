import { cn } from "@/lib/utils/cn";

/**
 * เครื่องประดับทองที่เป็นลายเซ็นของงานอ้างอิง
 *
 * ทั้งสามตัวในไฟล์นี้ทำหน้าที่เดียวกันคือ "บอกว่าตรงนี้เริ่มเรื่องใหม่"
 * โดยไม่ต้องพึ่งกล่อง เส้นขอบ หรือพื้นหลังที่ต่างออกไป
 * ซึ่งเป็นวิธีที่ทำให้หน้าดูโปร่งแต่ยังมีลำดับชั้นชัดเจน
 */

/** เพชรเล็กขนาบด้วยเส้นสั้นสองข้าง ใช้คั่นเหนือหัวข้อย่อย */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("flex items-center justify-center gap-2", className)}
    >
      <span className="rule-fade w-10" />
      <svg
        viewBox="0 0 12 12"
        className="text-accent h-2.5 w-2.5 shrink-0"
        fill="currentColor"
      >
        <path d="M6 0 L8 6 L6 12 L4 6 Z" opacity="0.9" />
        <path d="M0 6 L6 4 L12 6 L6 8 Z" opacity="0.55" />
      </svg>
      <span className="rule-fade w-10" />
    </div>
  );
}

export interface EyebrowProps {
  children: React.ReactNode;
  /** "start" ใช้กับหัวหน้าที่จัดชิดซ้าย จะเหลือเส้นแค่ข้างขวา */
  align?: "center" | "start";
  className?: string;
}

/**
 * ป้ายกำกับเล็กขนาบเส้น — ของที่โผล่บนสุดของทุกภาพอ้างอิง
 *
 * ตัวอักษรถ่างและตัวพิมพ์ใหญ่ใช้ได้เฉพาะกับข้อความละติน
 * ถ้าใส่ข้อความไทยตรงนี้ tracking จะถ่างสระออกจากพยัญชนะจนอ่านยาก
 * จึงตั้งใจให้ช่องนี้รับแต่คำอังกฤษสั้นๆ
 *
 * align เป็น prop ไม่ใช่ className ที่ส่งมาทับ เพราะ cn() ไม่ได้รวมคลาสที่ชนกัน
 * ส่ง "justify-start" เข้ามาจะแพ้ "justify-center" ที่อยู่หลังกว่าในไฟล์ CSS
 */
export function Eyebrow({
  children,
  align = "center",
  className,
}: EyebrowProps) {
  const centered = align === "center";

  return (
    <p
      className={cn(
        "text-accent flex items-center gap-4 text-xs font-medium tracking-[0.3em] uppercase",
        centered ? "justify-center" : "justify-start",
        className,
      )}
    >
      {centered && <span aria-hidden className="rule-fade w-8 sm:w-16" />}
      {children}
      <span aria-hidden className="rule-fade w-8 sm:w-16" />
    </p>
  );
}

export interface SectionHeadingProps {
  /** คำอังกฤษสั้นๆ ที่อยู่เหนือหัวเรื่อง */
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}

/** หัวข้อประจำ section — จัดกลางเสมอตามงานอ้างอิง */
export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow && <Eyebrow className="mb-6">{eyebrow}</Eyebrow>}

      <h2 className="text-aurora text-3xl sm:text-4xl">{title}</h2>

      {description && (
        <p className="text-ink-muted mt-5 leading-loose">{description}</p>
      )}
    </div>
  );
}
