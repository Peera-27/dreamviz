"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId, useState } from "react";
import { formatDayMonth } from "@/lib/dream/format";
import type { DailyStress } from "@/lib/dream/stats";
import { STRESS_TONE_LABEL, stressTone } from "@/lib/dream/stress";
import { EASE_OUT, SPRING_SOFT } from "@/lib/motion";

/**
 * แนวโน้มความเครียดรายวัน — ซีรีส์เดียว จึงไม่ต้องมี legend หัวข้อบอกอยู่แล้วว่าเส้นนี้คืออะไร
 *
 * dailyStressSeries() คืน average เป็น null ในวันที่ไม่มีบันทึก
 * เส้นจึงต้อง "ขาด" ตรงนั้นจริงๆ ไม่ใช่ลากผ่านหรือหล่นไปแตะศูนย์
 * ซึ่งจะอ่านผิดเป็น "วันนั้นไม่เครียดเลย" ทั้งที่แปลว่าไม่ได้บันทึก
 */

const W = 320;
const H = 132;
const PAD = { top: 12, right: 14, bottom: 26, left: 26 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const MAX = 10;

const TONE_VAR = {
  calm: "var(--color-calm)",
  caution: "var(--color-caution)",
  alert: "var(--color-alert)",
} as const;

function xAt(index: number, count: number): number {
  if (count <= 1) return PAD.left + PLOT_W / 2;
  return PAD.left + (index / (count - 1)) * PLOT_W;
}

function yAt(value: number): number {
  return PAD.top + (1 - value / MAX) * PLOT_H;
}

/** ตัดซีรีส์เป็นช่วงๆ ที่มีข้อมูลติดกัน เพื่อวาดเส้นทีละช่วงแทนที่จะเป็นเส้นเดียวลากทะลุช่องว่าง */
function toRuns(series: DailyStress[]): { index: number; value: number }[][] {
  const runs: { index: number; value: number }[][] = [];
  let current: { index: number; value: number }[] = [];

  series.forEach((point, index) => {
    if (point.average === null) {
      if (current.length > 0) runs.push(current);
      current = [];
      return;
    }
    current.push({ index, value: point.average });
  });
  if (current.length > 0) runs.push(current);

  return runs;
}

export function StressTrend({ series }: { series: DailyStress[] }) {
  const gradientId = useId();
  const [hovered, setHovered] = useState<number | null>(null);
  const reduced = useReducedMotion();

  const points = series.filter((p) => p.average !== null);
  if (points.length === 0) return null;

  const runs = toRuns(series);
  const count = series.length;
  const last = points[points.length - 1];
  const lastIndex = series.lastIndexOf(last);

  const hoveredPoint = hovered === null ? null : series[hovered];

  return (
    <figure className="m-0">
      <figcaption className="mb-3">
        <h3 className="text-ink text-sm font-semibold">
          แนวโน้มความเครียด {count} วันล่าสุด
        </h3>
        <p className="text-ink-subtle mt-0.5 text-sm">
          วันที่ไม่มีบันทึกจะเว้นเส้นไว้
        </p>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`กราฟแนวโน้มความเครียดย้อนหลัง ${count} วัน ค่าล่าสุด ${last.average} จาก 10 รายละเอียดทั้งหมดอยู่ในตารางด้านล่าง`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-accent)"
                stopOpacity="0.28"
              />
              <stop
                offset="100%"
                stopColor="var(--color-accent)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {/* เส้นกริดเป็นเส้นทึบบางๆ จางกว่าพื้นหนึ่งขั้น ไม่ใช้เส้นประเพราะเส้นประสื่อว่าเป็นเกณฑ์ */}
          {[0, 5, 10].map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                y1={yAt(tick)}
                x2={W - PAD.right}
                y2={yAt(tick)}
                stroke="var(--color-glass-line)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={PAD.left - 7}
                y={yAt(tick) + 3}
                textAnchor="end"
                className="fill-[var(--color-ink-subtle)] text-[8px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* พื้นที่ใต้เส้นวาดเฉพาะช่วงที่ยาวพอ ช่วงจุดเดียวไม่มีพื้นที่ให้เติม */}
          {runs
            .filter((run) => run.length > 1)
            .map((run, i) => (
              <motion.path
                key={`area-${i}`}
                d={
                  `M ${xAt(run[0].index, count)} ${yAt(0)} ` +
                  run
                    .map((p) => `L ${xAt(p.index, count)} ${yAt(p.value)}`)
                    .join(" ") +
                  ` L ${xAt(run[run.length - 1].index, count)} ${yAt(0)} Z`
                }
                fill={`url(#${gradientId})`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              />
            ))}

          {/**
           * เส้นค่อยๆ ลากตัวเองจากซ้ายไปขวา ตามลำดับเวลาของข้อมูลจริง
           * pathLength ของ framer-motion ทำให้ไม่ต้องคำนวณความยาวเส้นเอง
           * (ปกติต้องเรียก getTotalLength() บน DOM node ซึ่งใช้ตอน SSR ไม่ได้)
           */}
          {runs
            .filter((run) => run.length > 1)
            .map((run, i) => (
              <motion.path
                key={`line-${i}`}
                d={run
                  .map(
                    (p, j) =>
                      `${j === 0 ? "M" : "L"} ${xAt(p.index, count)} ${yAt(p.value)}`,
                  )
                  .join(" ")}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: EASE_OUT }}
              />
            ))}

          {/* จุดข้อมูลใส่วงแหวนสีพื้นหลัง 2px เพื่อไม่ให้จุดที่อยู่ชิดกันกลืนเป็นก้อนเดียว */}
          {series.map((point, index) =>
            point.average === null ? null : (
              <motion.circle
                key={point.date}
                cx={xAt(index, count)}
                cy={yAt(point.average)}
                fill={TONE_VAR[stressTone(point.average)]}
                stroke="var(--color-canvas)"
                strokeWidth="2"
                /* จุดโผล่ตามหลังเส้นที่ลากผ่านไปแล้ว จึงหน่วงตามตำแหน่งบนแกนเวลา */
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1, r: hovered === index ? 5.5 : 4 }}
                transition={{
                  scale: {
                    ...SPRING_SOFT,
                    delay: 0.25 + (index / count) * 0.9,
                  },
                  r: { duration: 0.18 },
                }}
              />
            ),
          )}

          {/* ป้ายค่าล่าสุดจุดเดียว ไม่ติดตัวเลขทุกจุดเพราะจะรกจนไม่มีใครอ่าน */}
          <text
            x={xAt(lastIndex, count)}
            y={yAt(last.average!) - 11}
            textAnchor={lastIndex > count - 3 ? "end" : "middle"}
            className="fill-[var(--color-ink)] text-[9px] font-semibold"
          >
            {last.average}
          </text>

          <text
            x={PAD.left}
            y={H - 8}
            className="fill-[var(--color-ink-subtle)] text-[8px]"
          >
            {formatDayMonth(series[0].date)}
          </text>
          <text
            x={W - PAD.right}
            y={H - 8}
            textAnchor="end"
            className="fill-[var(--color-ink-subtle)] text-[8px]"
          >
            {formatDayMonth(series[count - 1].date)}
          </text>

          {/**
           * แถบรับเมาส์คลุมเต็มความสูงของกราฟ จะได้ไม่ต้องเล็งให้โดนจุดขนาด 8px
           * และ pointer-events ของ SVG ที่เหลือถูกปิดไว้ ไม่ให้มาแย่งอีเวนต์
           */}
          {series.map((point, index) => {
            const step = PLOT_W / Math.max(count - 1, 1);
            return (
              <rect
                key={`hit-${point.date}`}
                x={xAt(index, count) - step / 2}
                y={PAD.top}
                width={step}
                height={PLOT_H}
                fill="transparent"
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>

        {hoveredPoint && (
          <div
            aria-hidden
            className="glass-strong text-ink pointer-events-none absolute top-0 rounded-xl px-3 py-2 text-sm"
            style={{
              left: `${(xAt(hovered!, count) / W) * 100}%`,
              transform: "translateX(-50%)",
            }}
          >
            <p className="text-ink-subtle">
              {formatDayMonth(hoveredPoint.date)}
            </p>
            {hoveredPoint.average === null ? (
              <p className="mt-0.5 font-medium">ไม่มีบันทึก</p>
            ) : (
              <p className="mt-0.5 font-semibold tabular-nums">
                {hoveredPoint.average}/10 ·{" "}
                {STRESS_TONE_LABEL[stressTone(hoveredPoint.average)]}
              </p>
            )}
          </div>
        )}
      </div>

      {/**
       * คู่ขนานแบบตาราง — ค่าทุกตัวต้องอ่านได้โดยไม่ต้องใช้เมาส์และไม่ต้องแยกสี
       * ปิดไว้เป็นค่าเริ่มต้นเพื่อไม่ให้แย่งพื้นที่ แต่เปิดได้ด้วยคีย์บอร์ด
       */}
      <details className="mt-3">
        <summary className="text-ink-subtle hover:text-ink-muted min-h-9 cursor-pointer py-2 text-sm transition-colors">
          ดูเป็นตาราง
        </summary>
        <div className="custom-scrollbar mt-2 max-h-48 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              ค่าเฉลี่ยความเครียดรายวัน {count} วันล่าสุด
            </caption>
            <thead className="text-ink-subtle">
              <tr>
                <th scope="col" className="py-1 font-medium">
                  วันที่
                </th>
                <th scope="col" className="py-1 font-medium">
                  เฉลี่ย
                </th>
                <th scope="col" className="py-1 font-medium">
                  บันทึก
                </th>
              </tr>
            </thead>
            <tbody className="text-ink-muted">
              {series.map((point) => (
                <tr key={point.date} className="border-glass-line border-t">
                  <td className="py-1">{formatDayMonth(point.date)}</td>
                  <td className="py-1 tabular-nums">{point.average ?? "—"}</td>
                  <td className="py-1 tabular-nums">{point.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
