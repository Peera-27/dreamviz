export type ClassValue = string | false | null | undefined;

/**
 * ต่อ class เข้าด้วยกันโดยตัดค่าที่เป็นเท็จทิ้ง — เล็กพอที่จะไม่ต้องพึ่ง clsx
 *
 * ข้อควรระวัง: นี่คือการ "ต่อสตริง" ไม่ใช่การ "รวม" แบบ tailwind-merge
 * เวลามีสองคลาสที่คุมพร็อพเพอร์ตี้เดียวกัน (p-0 กับ p-6, rounded-full กับ rounded-xl)
 * ผู้ชนะคือคลาสที่อยู่หลังกว่าใน "ไฟล์ CSS" ไม่ใช่คลาสที่เขียนทีหลังใน JSX
 * และลำดับในไฟล์ CSS นั้น Tailwind เป็นคนจัดเอง เดาจากโค้ดไม่ได้
 *
 * ดังนั้นห้ามออกแบบคอมโพเนนต์ให้ "ส่ง className มาทับค่าเริ่มต้น"
 * ให้ทำเป็น prop แทน (ดู padding ใน Card, shape ใน Button, pill ใน Skeleton)
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
