import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-cols">
        <div>
          <p>DreamViz</p>
          <p>สมุดบันทึกความฝันที่มี AI ช่วยอ่าน จัดทำเพื่อการศึกษา</p>
        </div>
        <nav aria-label="ลิงก์ท้ายเว็บ">
          <p>เมนู</p>
          <Link href="/analyze">สมุดความฝัน</Link>
          <Link href="/about">เกี่ยวกับโครงการ</Link>
          <Link href="/contact">ผู้จัดทำ</Link>
        </nav>
        <div>
          <p>ถ้ารู้สึกว่ารับมือไม่ไหว</p>
          <p>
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
      <div />
      <div>
        <p className="footer-wordmark" aria-hidden="true">
          DreamViz
        </p>
        <p className="footer-legal">
          ผลวิเคราะห์จาก AI เป็นการประเมินเบื้องต้น
          ไม่สามารถใช้แทนการวินิจฉัยของแพทย์หรือผู้เชี่ยวชาญด้านสุขภาพจิตได้
        </p>
        {/* เครดิตยังต้องอยู่บนหน้า (CC BY / BY-SA บังคับ) แต่ไม่ต้องเด่น */}
        <p className="footer-credits">
          ภาพ: Redon, Goya, Fuseli, Draper, แผนที่ดาว Rijksmuseum (สาธารณสมบัติ)
          · วิดีโอ: Giles Laurent{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Air_traffic_in_the_Swiss_night_sky_as_seen_from_Oeschinensee_Video_by_Giles_Laurent.webm">
            CC BY-SA 4.0
          </a>
          , ESO{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Panning_across_the_Orion_Nebula.webm">
            CC BY 4.0
          </a>
          , Horváth Csaba{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Perseid_shower_of_2023.webm">
            CC BY 3.0
          </a>
          , Wikideas1{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Moon_360_animation_4k.webm">
            CC0
          </a>{" "}
          (ตัดย่อและทำให้วนต่อเนื่อง)
        </p>
      </div>
    </footer>
  );
}
