import { cn } from "@/lib/utils/cn";

export interface SkeletonProps {
  className?: string;
  /** ทรงแคปซูล ใช้แทนที่ของที่กำลังโหลดซึ่งเป็นป้ายกลมอย่าง Badge */
  pill?: boolean;
}

/**
 * ความโค้งเป็น prop ไม่ใช่ className เพราะ cn() ไม่ได้รวมคลาสที่ชนกัน
 * ส่ง "rounded-full" เข้ามาจะแพ้ .rounded-lg ที่อยู่หลังกว่าในไฟล์ CSS
 */
export function Skeleton({ className, pill = false }: SkeletonProps) {
  return (
    <div
      aria-hidden
      /**
       * แสงกวาดผ่านแทนการกะพริบทั้งก้อน (animate-pulse)
       * การกวาดมีทิศทาง จึงสื่อว่า "กำลังทำงานอยู่" ไม่ใช่ "ค้าง"
       * และคนอ่านเดาได้ว่าเนื้อหาที่จะมาหน้าตาเป็นรูปนี้
       */
      className={cn(
        "skeleton",
        pill ? "rounded-full" : "rounded-lg",
        className,
      )}
    />
  );
}
