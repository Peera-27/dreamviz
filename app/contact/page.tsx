import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/ornament";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "ผู้จัดทำ",
  description: "ข้อมูลผู้จัดทำโครงการ DreamViz AI",
};

const AUTHORS = [
  {
    name: "นายธนวัฒน์ น้อยหัวหาด",
    studentId: "66162110045-4",
    email: "thanawant2213@gmail.com",
  },
  {
    name: "นายพีรภัทร์ ชมภูศรี",
    studentId: "66162110163-8",
    email: "peezxx@gmail.com",
  },
];

/** ตัวอักษรแรกของชื่อจริง ใช้แทนรูปโปรไฟล์ที่ไม่มี */
function initial(fullName: string): string {
  // ชื่อไทยขึ้นต้นด้วยคำนำหน้า ("นาย") ซึ่งซ้ำกันทุกคนจนแยกไม่ออก จึงข้ามไปเอาคำถัดไป
  const parts = fullName.trim().split(/\s+/);
  const given = parts.length > 1 ? parts[1] : parts[0];
  return given.slice(0, 1);
}

export default function ContactPage() {
  return (
    <main className="information-page mx-auto w-full max-w-5xl px-4 py-24 sm:px-6 sm:py-32">
      <header className="text-center">
        <Eyebrow>Team</Eyebrow>
        <h1 className="text-aurora mt-7 text-4xl sm:text-5xl">ผู้จัดทำ</h1>
        <p className="text-ink-muted mt-4">
          โครงการ DreamViz AI · จัดทำเพื่อการศึกษา
        </p>
      </header>

      <div className="mt-16 grid gap-5 md:grid-cols-2">
        {AUTHORS.map((author, index) => (
          <Reveal key={author.studentId} delay={index * 0.1}>
            <Card interactive className="h-full text-center">
              <div
                aria-hidden
                className="from-aurora-1 via-accent to-aurora-3 text-accent-ink mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br text-2xl font-bold shadow-lg"
              >
                {initial(author.name)}
              </div>

              <h2 className="text-ink mt-6 text-xl">{author.name}</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div>
                  <dt className="text-ink-subtle text-sm">รหัสนักศึกษา</dt>
                  <dd className="text-ink-muted mt-1 font-medium tabular-nums">
                    {author.studentId}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-subtle text-sm">อีเมล</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${author.email}`}
                      className="text-accent-soft hover:text-ink break-all underline underline-offset-4 transition-colors"
                    >
                      {author.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.2}>
        <Card className="mt-8 text-center">
          <p className="text-ink-muted text-sm leading-relaxed">
            รายวิชาการใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน
          </p>
          <p className="text-ink-subtle mt-2 text-sm leading-relaxed">
            เว็บไซต์นี้เป็นงานประกอบการเรียน ไม่ได้ให้บริการทางการแพทย์
          </p>
        </Card>
      </Reveal>
    </main>
  );
}
