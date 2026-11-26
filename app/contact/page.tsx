import type { Metadata } from "next";
import Image from "next/image";
import { ClosingCall } from "@/components/layout/closing-call";
import { PageHero } from "@/components/layout/page-hero";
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

export default function ContactPage() {
  return (
    <main className="lux-home">
      <PageHero
        title="ผู้จัดทำ"
        lead="นักศึกษาสองคนที่ทำ DreamViz AI เป็นงานประกอบการเรียน"
        aside={
          <>
            ติดต่อได้ทางอีเมล
            <br />
            ของแต่ละคนด้านล่าง
          </>
        }
        video="/moon-clouds.mp4"
        image="/moon-clouds-poster.jpg"
        position="62% 45%"
      />

      <section className="lux-team" aria-labelledby="team-title">
        <Reveal className="lux-team-head">
          <h2 id="team-title">
            สองคน
            <br />
            หนึ่งโครงการ
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="lux-team-plate lux-figure">
          <figure>
            <div className="lux-crop-wide">
              <Image
                src="/archive/redon-ange.jpg"
                alt="ภาพพิมพ์หินรูปคนมีปีกสีดำ มองตรงมาด้วยสีหน้านิ่ง"
                width={1920}
                height={2278}
                sizes="(max-width: 1023px) 100vw, 36vw"
              />
            </div>
            <figcaption>L’ange perdu, Odilon Redon, 1886</figcaption>
          </figure>
        </Reveal>
        <div className="lux-team-list">
          {AUTHORS.map((author, i) => (
            <Reveal key={author.studentId} delay={i * 0.1}>
              <article className="lux-person">
                <h3>{author.name}</h3>
                <dl>
                  <div>
                    <dt>รหัสนักศึกษา</dt>
                    <dd>{author.studentId}</dd>
                  </div>
                  <div>
                    <dt>อีเมล</dt>
                    <dd>
                      <a href={`mailto:${author.email}`}>{author.email}</a>
                    </dd>
                  </div>
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="lux-course" aria-labelledby="course-title">
        <div className="lux-course-text">
          <Reveal>
            <h2 id="course-title">งานประกอบการเรียน</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p>
              จัดทำในรายวิชาการใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน
              เว็บไซต์นี้ไม่ได้ให้บริการทางการแพทย์
              และผลวิเคราะห์ใช้แทนคำแนะนำของผู้เชี่ยวชาญไม่ได้
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lux-course-plate lux-figure">
          <figure>
            <div className="lux-crop-wide">
              <Image
                src="/archive/redon-light.webp"
                alt="ภาพพิมพ์หินใบหน้ายักษ์ครุ่นคิดอยู่ในกรอบหน้าต่าง มีคนสองคนยืนมองจากข้างล่าง"
                width={1024}
                height={1459}
                sizes="(max-width: 1023px) 100vw, 36vw"
              />
            </div>
            <figcaption>Light, Odilon Redon, 1893</figcaption>
          </figure>
        </Reveal>
        <Reveal className="lux-course-band lux-figure">
          <figure>
            <div className="lux-crop-band">
              <Image
                src="/archive/closed-eyes.jpg"
                alt="ภาพพิมพ์หินใบหน้าหญิงหลับตา"
                width={1889}
                height={2250}
                sizes="100vw"
              />
            </div>
            <figcaption>Closed Eyes, Odilon Redon, 1890</figcaption>
          </figure>
        </Reveal>
      </section>

      <ClosingCall
        title={
          <>
            เมื่อคืนนี้
            <br />
            คุณฝันถึงอะไร
          </>
        }
      >
        เขียนไว้ก่อนที่มันจะจางไป ไม่ต้องสมัคร และไม่ต้องรู้ว่ามันแปลว่าอะไร
      </ClosingCall>
    </main>
  );
}
