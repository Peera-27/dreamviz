# 🔮 DreamViz AI

> ถอดรหัสจิตใต้สำนึกของคุณด้วย AI — แพลตฟอร์มวิเคราะห์ความฝันเพื่อสะท้อนสภาวะสุขภาพจิต

DreamViz AI เป็นเว็บแอปพลิเคชันที่ให้ผู้ใช้ "เล่าความฝัน" ผ่านการพิมพ์หรือพูด
แล้วใช้ปัญญาประดิษฐ์ช่วยตีความเชิงจิตวิทยา พร้อมประเมินระดับความเครียด (1–10)
และบันทึกเป็นสมุดบันทึกความฝันย้อนหลัง เพื่อให้เห็นแนวโน้มด้านอารมณ์ของตนเอง

> ⚠️ เว็บไซต์นี้จัดทำขึ้นเพื่อ **การศึกษา** เป็นการประเมินเบื้องต้นเท่านั้น
> ไม่สามารถใช้แทนการวินิจฉัยของแพทย์หรือผู้เชี่ยวชาญได้

---

## ✨ คุณสมบัติหลัก (Features)

- 📝 **Digital Dream Diary** — บันทึกความฝันเป็นข้อมูลสุขภาพจิต
- 🧠 **AI Psychological Interpreter** — วิเคราะห์เชิงจิตวิทยา (ไม่ใช่หมอดู)
- 🎙️ **Voice Input** — พูดเล่าความฝันได้ด้วย Web Speech API (รองรับภาษาไทย)
- 📊 **Stress Level Tracking** — ประเมินระดับความเครียด 1–10 พร้อม Dashboard ค่าเฉลี่ย
- 📚 **ประวัติย้อนหลัง** — เก็บบันทึกไว้ในเครื่อง (localStorage) ไม่ต้องล็อกอิน
- 🔍 **Abstract to Concrete** — แปลงความรู้สึกนามธรรมให้เข้าใจได้ง่าย

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

| ส่วน      | เทคโนโลยี                                                           |
| --------- | ------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router)                       |
| UI        | React 19, Tailwind CSS 4                                            |
| ภาษา      | TypeScript                                                          |
| Voice     | Web Speech API (`webkitSpeechRecognition`)                          |
| AI        | [Google Gemini](https://ai.google.dev) ผ่าน `@google/generative-ai` |
| Font      | Geist / Geist Mono                                                  |

---

## 🏗️ โครงสร้างโปรเจกต์

```
app/
├── page.tsx            # หน้าแรก (Landing)
├── analyze/page.tsx    # หน้าวิเคราะห์ความฝัน + ไมโครโฟน + ประวัติ
├── about/page.tsx      # เกี่ยวกับโครงการ
├── contact/page.tsx    # ข้อมูลผู้จัดทำ
├── api/analyze/route.ts# API เรียก Gemini เพื่อวิเคราะห์ความฝัน
└── layout.tsx          # Navbar + โครงหน้าเว็บ
```

---

## ⚙️ การทำงานของระบบ (How it works)

```
ผู้ใช้พิมพ์/พูดความฝัน
        │
        ▼
  หน้า /analyze  ──►  POST /api/analyze  ──►  Google Gemini API
        ▲                                                          │
        └──────────  { insight, stressLevel }  ◄──────────────────┘
```

1. ผู้ใช้กรอกความฝันในหน้า `/analyze` (พิมพ์เอง หรือกดไมค์เพื่อพูด)
2. ระบบส่งข้อความไปยัง API `POST /api/analyze`
3. API เรียก **Google Gemini** พร้อม response schema ที่บังคับรูปแบบผลลัพธ์
4. รับผลลัพธ์กลับมาเป็น `insight` (คำตีความ) และ `stressLevel` (1–10)
5. ผู้ใช้สามารถ "บันทึกลงสมุดบันทึก" ซึ่งเก็บไว้ใน `localStorage` ของเบราว์เซอร์

---

## 🚀 เริ่มต้นใช้งาน (Getting Started)

### 1. ติดตั้ง dependencies

```bash
bun install
```

### 2. ตั้งค่า Environment Variables

คัดลอก `.env.example` เป็น `.env.local` ที่ root ของโปรเจกต์:

```bash
cp .env.example .env.local
```

แล้วใส่ API key ของ Gemini (ขอได้ที่ [Google AI Studio](https://aistudio.google.com/apikey)):

```env
GEMINI_API_KEY=your-gemini-api-key
```

| ตัวแปร           | จำเป็น | ค่าเริ่มต้น        | คำอธิบาย                  |
| ---------------- | ------ | ------------------ | ------------------------- |
| `GEMINI_API_KEY` | ✅     | –                  | API key ของ Google Gemini |
| `GEMINI_MODEL`   | –      | `gemini-2.5-flash` | เปลี่ยนโมเดลที่ใช้ได้     |

> ทั้งสองตัวเป็น server-side only (ไม่มี `NEXT_PUBLIC_`) จึงไม่หลุดไปฝั่ง client
> ถ้า deploy บน Vercel ต้องเพิ่มค่าเหล่านี้ใน Project Settings → Environment Variables ด้วย

### 3. รัน development server

```bash
bun run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์เพื่อดูผลลัพธ์

> 💡 ฟีเจอร์ไมโครโฟนใช้ Web Speech API ซึ่งรองรับดีที่สุดบน **Google Chrome**

---

## 📦 คำสั่งที่ใช้บ่อย (Scripts)

| คำสั่ง              | คำอธิบาย                               |
| ------------------- | -------------------------------------- |
| `bun run dev`       | รันโหมดพัฒนา                           |
| `bun run build`     | Build สำหรับ production                |
| `bun run start`     | รันเวอร์ชัน production                 |
| `bun run lint`      | ตรวจสอบโค้ดด้วย ESLint                 |
| `bun run typecheck` | ตรวจชนิดข้อมูลด้วย TypeScript          |
| `bun run test`      | รันเทสต์ (schema / repository / สถิติ) |
| `bun run format`    | จัดรูปแบบโค้ดด้วย Prettier             |

---

## 👥 ผู้จัดทำ (Contributors)

โครงการนี้จัดทำขึ้นเพื่อเป็นส่วนหนึ่งของรายวิชา **การใช้เทคโนโลยีดิจิทัลในชีวิตประจำวัน**

| ชื่อ                  | รหัสนักศึกษา  | Email                   |
| --------------------- | ------------- | ----------------------- |
| นายธนวัฒน์ น้อยหัวหาด | 66162110045-4 | thanawant2213@gmail.com |
| นายพีรภัทร์ ชมภูศรี   | 66162110163-8 | peezxx@gmail.com        |

---

## 📄 หมายเหตุ

เว็บไซต์นี้จัดทำขึ้นเพื่อการศึกษาเท่านั้น ไม่ใช่ระบบทางการแพทย์
ผลการวิเคราะห์เป็นเพียงการประเมินเบื้องต้น ควรใช้ร่วมกับวิจารณญาณของผู้ใช้
