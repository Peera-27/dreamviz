export function formatThaiDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/**
 * ป้ายแกนนอนของกราฟย้อนหลัง — เอาแค่วันกับเดือน
 * ปีไม่มีประโยชน์บนกราฟ 14 วันและกินที่จนป้ายชนกัน
 *
 * รับคีย์รูปแบบ YYYY-MM-DD จาก toDateKey() ซึ่งอิงเวลาท้องถิ่น
 * จึงต้องแยกส่วนเองแทนที่จะโยนเข้า new Date() ตรงๆ
 * (สตริงแบบนั้นถูกตีความเป็น UTC แล้ววันจะเลื่อนไปหนึ่งวันในไทย)
 */
export function formatDayMonth(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
  });
}
