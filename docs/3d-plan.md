# แผนทำ DreamViz ให้เป็น 3D (แบบไม่เพิ่ม dependency)

> เป้าหมาย: ได้ฟีล 3D แบบเว็บใน Dribbble โดยใช้ของที่โปรเจกต์มีอยู่แล้ว —
> framer-motion 13 + Tailwind 4 + CSS transform เท่านั้น ไม่มี WebGL ไม่มีโมเดล
> bundle เพิ่มขึ้นเกือบศูนย์ และ SEO ไม่กระทบเลยเพราะเนื้อหายังเป็น HTML เหมือนเดิม

---

## หลักคิด: 3D ปลอมที่ตาเชื่อ ต้องมีครบ 4 อย่าง

เว็บ 3D สวยๆ ไม่ได้ชนะเพราะ "มีการหมุน" แต่ชนะเพราะสี่อย่างนี้ทำงานพร้อมกัน
ถ้าทำแค่ข้อ 1 มันจะดูเหมือนการ์ดกระดาษที่บิดไปมา ไม่ใช่วัตถุ

1. **Perspective + rotate** — ความลึกทางเรขาคณิต ด้านที่ไกลกว่าต้องเล็กกว่าจริงๆ
2. **Depth layering** — ของหลายชั้นเลื่อนคนละความเร็ว (parallax) สมองอ่านว่าคือระยะ
3. **Lighting ที่สอดคล้อง** — แสงสะท้อน (glare) ต้องขยับ _ตาม_ มุมที่เอียง
   นี่คือข้อที่คนข้ามบ่อยที่สุด และเป็นข้อที่ทำให้ 90% ของ tilt card ดูปลอม
4. **Occlusion** — ของใกล้บังของไกล และมีเงาทอดลงบนของที่อยู่ข้างหลัง

DreamViz ได้เปรียบตรงที่ข้อ 2 มีอยู่แล้ว (aurora parallax ใน `aurora-background.tsx`)
เหลือเติมข้อ 1, 3, 4 เป็นหลัก

---

## ⚠️ กับดักใหญ่ที่สุดของโปรเจกต์นี้: `backdrop-filter` ฆ่า `preserve-3d`

ทุกการ์ดในเว็บใช้ `.glass` / `.glass-strong` / `.glass-accent`
ซึ่งทั้งสามคลาสมี `backdrop-filter: blur(...)`

`backdrop-filter` สร้าง **containing block ใหม่** ให้ลูกทั้งหมด ผลคือ:

- `transform-style: preserve-3d` บน element นั้น **ถูกเบราว์เซอร์บังคับเป็น `flat`**
- ลูกที่ใส่ `translateZ()` ไว้จะแบนติดกับพ่อ ไม่มีความลึกเลย
- บน Safari ยังเจอ backdrop-filter กระพริบตอน parent กำลังหมุนอีกด้วย

**กติกาที่ต้องยึดทั้งโปรเจกต์:**

```
ตัวครอบ (perspective + preserve-3d, ไม่มี backdrop-filter)
└── การ์ด .glass  ← หมุนได้ (rotateX/Y) แต่ห้ามเป็นตัวถือ preserve-3d
    └── เนื้อหา   ← ห้ามคาดหวัง translateZ ที่นี่ มันจะแบน
```

ของที่ต้อง "ลอยเหนือ" การ์ด (ไอคอน ตัวเลข 01/02/03 ป้าย) ให้เป็น **พี่น้อง**
ของการ์ดในตัวครอบเดียวกัน ไม่ใช่ลูกที่อยู่ใน `.glass` — จะได้ translateZ จริง

---

## Phase 0 — รากฐาน (ต้องทำก่อน ไม่งั้นเฟสอื่นจะขัดกันเอง)

### `app/globals.css`

เพิ่มใน `@theme`:

```css
--depth-perspective: 1200px; /* ไกลๆ ไว้ ยิ่งค่าน้อยยิ่งบิดเบี้ยวแรงจนดูเป็นการ์ตูน */
--tilt-max: 10deg; /* การ์ดเล็ก */
--tilt-max-block: 5deg; /* บล็อกใหญ่อย่าง hero ต้องน้อยกว่ามาก */
```

เพิ่ม utility:

```css
@utility scene {
  perspective: var(--depth-perspective);
  transform-style: preserve-3d;
}
```

> ทำไมต้องแยก `scene` ออกมาแทนที่จะใส่ `perspective` ที่ตัวการ์ด:
> ถ้าใส่ที่การ์ดแต่ละใบ แต่ละใบจะมีจุดมองของตัวเอง (vanishing point อยู่กลางใบ)
> การ์ดในกริดสามใบจะเอียงเหมือนกันเป๊ะทุกใบ ซึ่งผิดธรรมชาติ
> ใส่ที่ตัวครอบกริดครั้งเดียว ทั้งสามใบจะแชร์จุดมองเดียวกัน — ใบซ้ายกับใบขวาเอียงไม่เท่ากัน
> เหมือนมองของจริงที่วางเรียงบนโต๊ะ

และใน `@media (prefers-reduced-motion: reduce)` เพิ่ม:

```css
[data-tilt] {
  transform: none !important;
}
```

### `lib/motion.ts`

```ts
/** สปริงของการเอียง — นุ่มกว่า SPRING_SOFT เพราะ tilt ต้องตามเมาส์แบบหน่วงๆ ไม่ใช่เด้ง */
export const TILT_SPRING: Transition = {
  type: "spring",
  stiffness: 150,
  damping: 20,
  mass: 0.6,
};
```

---

## Phase 1 — `TiltCard` (แกนหลักของงานนี้)

ไฟล์ใหม่ `components/ui/tilt.tsx` — client component ที่ **ครอบ** `Card`
`Card` ยังเป็น server component เหมือนเดิม ไม่ต้องแก้

### ข้อจำกัดที่ต้องเคารพ

ใน `card.tsx` มีคอมเมนต์เขียนไว้ชัดว่าจงใจใช้ CSS hover ไม่ใช่ framer-motion
เพราะการ์ดมีเยอะมากในหน้าเดียว **แผนนี้ต้องไม่ทำลายเหตุผลนั้น** ดังนั้น:

- ทุกอย่างขับด้วย **CSS custom property** (`--rx`, `--ry`, `--mx`, `--my`)
  เขียนผ่าน `ref.current.style.setProperty()` ตรงๆ
- **ห้าม `useState` ในลูป pointermove** — re-render 60 ครั้ง/วินาที ต่อการ์ดหนึ่งใบคือหายนะ
- อ่าน `getBoundingClientRect()` แค่ตอน `pointerenter` ครั้งเดียว แล้วเก็บใน ref
  ถ้าอ่านทุกเฟรมจะเกิด forced reflow ทุกเฟรม (layout thrashing)
- ห่อ handler ด้วย `requestAnimationFrame` กันเฟรมซ้อน

### เงื่อนไขที่ต้องปิดตัวเอง

```ts
const reduced = useReducedMotion();
const fine = useMediaQuery("(pointer: fine)");   // ← hook ใหม่ ~15 บรรทัด
if (reduced || !fine) return <>{children}</>;    // ไม่ผูก listener เลย
```

มือถือต้องปิด ไม่ใช่เพราะ perf อย่างเดียว แต่เพราะ tilt ที่ผูกกับ touch
จะเอียงตอนคนกำลังจะกด = ปุ่มขยับหนีนิ้ว

### ชั้น glare (ข้อ 3 ของหลักคิด)

`::after` ของตัวครอบ (ไม่ใช่ในการ์ด เพราะการ์ดมี backdrop-filter):

```css
background: radial-gradient(
  circle at var(--mx, 50%) var(--my, 50%),
  oklch(100% 0 0 / 22%),
  transparent 55%
);
```

ธีมสว่างต้องลดลงเหลือ ~8% — แสงสะท้อนขาวบนพื้นขาวคือคราบสกปรก ไม่ใช่แสง
ใช้ `:root[data-theme="light"] &` ตามแพตเทิร์นที่ globals.css ใช้อยู่

### เอาไปใช้ที่ไหน

| ที่                               | ใช้ไหม                    | เหตุผล                                          |
| --------------------------------- | ------------------------- | ----------------------------------------------- |
| การ์ด STEPS 3 ใบ (`app/page.tsx`) | ✅                        | ของโชว์ อยู่ครึ่งบนสุด                          |
| การ์ด FEATURES 4 ใบ               | ✅                        | เหมือนกัน                                       |
| การ์ด CTA ปิดท้าย                 | ✅ ค่า `--tilt-max-block` | ใบใหญ่ เอียงแรงจะเมา                            |
| `history-list.tsx`                | ❌                        | รายการยาวไม่จำกัด ผูก listener ทุกแถวไม่คุ้ม    |
| `analysis-result.tsx`             | ❌                        | คนกำลังอ่านเนื้อหาจริงจัง อย่าให้ตัวหนังสือขยับ |

> กติกาที่ควรยึด: **เอียงได้เฉพาะของที่ไม่ต้องอ่านนาน**

---

## Phase 2 — Hero มีความลึกจริง

แก้ `components/home/home-hero.tsx`

ตอนนี้ทุกชิ้นทยอยลอยขึ้น (`fadeUpItem`) ซึ่งดีแล้ว เพิ่มมิติ z เข้าไป:

```
scene (perspective, rotateX/Y ตามเมาส์ max 5deg)
├── ป้าย "โปรเจกต์เพื่อการศึกษา"   translateZ(20px)
├── h1 บรรทัด 1                    translateZ(50px)
├── h1 บรรทัด 2 (text-aurora)      translateZ(70px)  ← ใกล้ตาที่สุด
├── คำอธิบาย                        translateZ(30px)
└── ปุ่ม                            translateZ(90px)
```

เอียงแค่ 5deg เพราะเป็นบล็อกกว้างเต็มจอ — 10deg เมื่อกวาดเมาส์ข้ามจอ
จะทำให้ตัวหนังสือไทยที่มีสระสามชั้นอ่านไม่ออกที่ขอบ

**เพิ่ม orb ลอย** (ทำแทน 3D จริงได้เนียนมาก): 2–3 วงกลม
`radial-gradient` เบลอ ขนาดต่างกัน `translateZ` ต่างกัน วางรอบ h1
เมื่อ container หมุน ตัว z มากจะขยับมากกว่าเอง — ได้ parallax ฟรีโดยไม่ต้องเขียน logic เพิ่ม
ใส่ `animation: aurora-drift` ที่มีอยู่แล้วเพื่อให้มันลอยช้าๆ ตลอด

---

## Phase 3 — Aurora ยกระดับเป็นฉากลึก

แก้ `components/layout/aurora-background.tsx`

ตอนนี้มีแค่ `useTransform(scrollY → y)` เติมสองอย่าง:

1. **scale ตาม scroll** — ก้อนที่ y เยอะ (ใกล้) ให้ scale ขึ้นด้วย
   `useTransform(scrollY, [0, 1400], [1, 1.25])` สำหรับ y2
   ของใกล้ตาต้องโตเร็วกว่าเวลาเข้าใกล้ นี่คือสิ่งที่แยก "parallax" ออกจาก "3D"
2. **mouse parallax** — listener **ตัวเดียว** ที่ layout เขียน `--px`/`--py` ลง `documentElement`
   แล้ว blob ทั้งสามอ่านค่าเดียวกันในสัดส่วนต่างกัน (8px / 20px / -12px)
   ตัวเดียวจบ ไม่ใช่สาม listener

**starfield → พื้นดาว**: เพิ่มชั้นที่สอง `transform: perspective(800px) rotateX(72deg)`
วางที่ครึ่งล่างจอ จะได้พื้นระนาบดาวทอดไปหาขอบฟ้าแบบเว็บ 3D ที่เห็นบ่อย
(ชั้นเดิมที่เป็นดาวบนฟ้าคงไว้)

**ระวัง `will-change`**: ตอนนี้อยู่ที่ `aurora-blob` แล้ว อย่าเพิ่มอีกหลายชั้น
แต่ละชั้นที่มี will-change คือ layer แยกใน GPU memory — บนมือถือ 3–4 ชั้นเต็มจอพอ

---

## Phase 4 — การเข้าจอและการเปลี่ยนหน้าเป็นแบบ 3D

### `Reveal3D` (เพิ่มใน `components/ui/reveal.tsx`)

ตอนนี้ `Reveal` คือ `opacity + y` เพิ่มตัวเลือกใหม่ที่การ์ด "พลิกขึ้นมาจากพื้น":

```ts
initial: { opacity: 0, rotateX: 14, y: 40, transformPerspective: 1000 }
whileInView: { opacity: 1, rotateX: 0, y: 0 }
```

`transformPerspective` เป็น prop ของ framer-motion โดยตรง — ไม่ต้องมี CSS perspective ที่พ่อ
ใช้กับกริดการ์ดเท่านั้น อย่าใช้กับหัวข้อ h2 (ตัวหนังสือหมุนแล้วอ่านยาก)

### `page-transition.tsx`

เปลี่ยนจาก fade ล้วนเป็น "ถอยเข้าไปในความลึกแล้วดันออกมา":
`scale: 0.97 → 1` คู่กับ `opacity` ให้ความรู้สึกว่าหน้าเป็นแผ่นซ้อนกันในพื้นที่ ไม่ใช่สไลด์

---

## Phase 5 — ทำข้อมูลให้เป็น 3D (จุดที่แอปนี้จะไม่เหมือนใคร)

นี่คือส่วนที่ทำให้ 3D ของ DreamViz "มีความหมาย" ไม่ใช่แค่เอฟเฟกต์

- **`stress-gauge.tsx`** → เกจมีความหนา: วาดวงเดิมซ้ำ 3 ชั้น `translateZ(-2px/-4px/-6px)`
  สีเข้มลงเรื่อยๆ แล้วเอียงทั้งชุด 12deg — ได้เกจแบบวัตถุจริงที่มีขอบ
- **`emotion-bars.tsx`** → แท่ง isometric: `::after` เป็นด้านข้างของแท่ง
  (`skewY(-45deg)` + สีเข้มกว่า 20%) แท่งที่ intensity สูงจะดูหนักขึ้นจริงๆ
- **`stress-trend.tsx`** → เส้นกราฟลอยเหนือพื้นระนาบที่เอียง มีเงาทอดลงพื้น (ข้อ 4: occlusion)

ทำ Phase 5 **ทีหลังสุด** เพราะสามไฟล์นี้คือ core ของแอป
ถ้าพังจะพังส่วนที่คนใช้จริง ไม่ใช่แค่หน้าโชว์

---

## Phase 6 — ตรวจก่อนถือว่าเสร็จ

| ตรวจ                                 | เกณฑ์ผ่าน                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `prefers-reduced-motion: reduce`     | ไม่มีอะไรเอียงเลย เนื้อหาครบ อ่านได้ปกติ                                       |
| ธีมสว่าง                             | glare ต้องแทบมองไม่เห็น เงาต้องเป็นสีม่วงจางไม่ใช่ดำ                           |
| มือถือจริง (ไม่ใช่ DevTools)         | ไม่มี tilt, scroll ไม่กระตุก, ไม่มี scroll แนวนอนโผล่                          |
| Safari / iOS                         | การ์ด glass ไม่กระพริบตอนหมุน — ถ้ากระพริบ ใส่ `isolation: isolate` ที่ตัวครอบ |
| DevTools → Rendering → Layer borders | layer ที่มี will-change ไม่ควรเกิน ~6 ชั้นพร้อมกัน                             |
| `bun test` + `bun run typecheck`     | ผ่านหมด — Phase 5 แตะ logic ที่มีเทสต์อยู่                                     |
| Lighthouse                           | LCP ไม่แย่ลงจากเดิมเกิน 0.2s                                                   |
| `overflow-x: hidden` ที่ body        | ยังกันได้อยู่ — 3D transform ล้นขอบง่ายกว่า 2D มาก                             |

---

## ลำดับที่แนะนำ (ทำทีละเฟส commit ทีละเฟส)

```
Phase 0  รากฐาน            ~30 นาที   ไม่เห็นอะไรเปลี่ยน แต่ห้ามข้าม
Phase 1  TiltCard          ~2 ชม.     ← ได้ผลลัพธ์ที่เห็นชัดที่สุดต่อแรงที่ลง
Phase 2  Hero              ~1.5 ชม.
Phase 3  Aurora            ~1.5 ชม.
Phase 4  Reveal3D          ~1 ชม.
Phase 5  Data 3D           ~3 ชม.     ทำต่อเมื่อ 1–4 นิ่งแล้ว
Phase 6  ตรวจ              ~1 ชม.
```

ถ้ามีเวลาแค่ครึ่งวัน: **Phase 0 + 1 + 2** ก็ได้ 70% ของความรู้สึก "เว็บ 3D" แล้ว
