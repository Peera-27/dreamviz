export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "dreamviz_theme";

/**
 * สคริปต์ตัวนี้ถูกฝังแบบ inline ใน <head> และต้องรันก่อนเบราว์เซอร์วาดเฟรมแรก
 * ถ้าไปตั้งธีมใน useEffect แทน ผู้ใช้ธีมสว่างจะเห็นจอมืดแวบหนึ่งทุกครั้งที่โหลดหน้า
 *
 * เขียนเป็นสตริงเพราะต้องส่งเข้า dangerouslySetInnerHTML — บันเดิลปกติมาไม่ทัน
 * ห้ามอ้างอิงตัวแปรนอกสตริงนี้ มันรันตอนที่ยังไม่มี React
 */
export const THEME_INIT_SCRIPT = `
(function () {
  try {
    var saved = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    var theme =
      saved === "light" || saved === "dark"
        ? saved
        : window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark";
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
  }
})();
`;

/**
 * ค่าธีมจริงอยู่บน <html data-theme> ซึ่งเป็นสถานะนอก React
 * จึงห่อเป็น external store แบบเดียวกับ lib/storage/history-store.ts
 * แล้วให้คอมโพเนนต์อ่านผ่าน useSyncExternalStore
 *
 * ทางเลือกที่ง่ายกว่าคืออ่าน DOM ใน useEffect แล้ว setState แต่ทำแบบนั้น
 * จะเกิด render ซ้อนทุกครั้งที่โหลดหน้า และ React 19 ก็เตือนเรื่องนี้ตรงๆ
 */
const listeners = new Set<() => void>();
let snapshot: Theme | null = null;

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** ต้องคืนค่าเดิมเมื่อธีมไม่เปลี่ยน ไม่งั้น useSyncExternalStore จะวน render ไม่จบ */
export function getThemeSnapshot(): Theme {
  snapshot ??=
    document.documentElement.dataset.theme === "light" ? "light" : "dark";
  return snapshot;
}

/** ตอน SSR ยังไม่มี document — คืนค่าเริ่มต้นให้ markup ทั้งสองฝั่งตรงกัน */
export function getThemeServerSnapshot(): Theme {
  return "dark";
}

function commitTheme(theme: Theme): void {
  snapshot = theme;
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // โหมดส่วนตัวของบางเบราว์เซอร์เขียน localStorage ไม่ได้
    // ธีมยังเปลี่ยนได้ตามปกติ แค่จำไม่ได้รอบหน้า ไม่ใช่เหตุให้พังทั้งหน้า
  }

  for (const listener of listeners) listener();
}

export function setTheme(theme: Theme): void {
  /**
   * ห่อด้วย View Transition ให้สีทั้งหน้าค่อยๆ ไล่แทนที่จะสลับกระตุกทีเดียว
   *
   * เบราว์เซอร์ที่ยังไม่มี API นี้จะตกมาที่ commitTheme ตรงๆ ซึ่งคือพฤติกรรมเดิม
   * จึงไม่ต้องเขียนโค้ดสำรองอะไรเพิ่ม และไม่ต้องเช็กเวอร์ชันเบราว์เซอร์
   *
   * ระยะเวลาและการปิดเมื่อผู้ใช้ขอลดการเคลื่อนไหวคุมจาก CSS
   * (::view-transition-old/new ใน globals.css) ไม่ได้คุมจากตรงนี้
   */
  if (!document.startViewTransition) {
    commitTheme(theme);
    return;
  }

  document.startViewTransition(() => commitTheme(theme));
}
