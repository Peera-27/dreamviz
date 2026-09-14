import type { ReactNode } from "react";
import { EmotionBars } from "@/components/dream/emotion-bars";
import { StressGauge } from "@/components/dream/stress-gauge";
import { SymbolList } from "@/components/dream/symbol-list";
import { JournalIcon } from "@/components/dream/journal-icon";
import { Badge } from "@/components/ui/badge";
import { MOOD_META } from "@/lib/dream/mood";
import { MOOD_LABELS, type DreamAnalysis } from "@/lib/schemas/dream";
export interface AnalysisResultProps {
  analysis: DreamAnalysis;
  actions?: ReactNode;
}
export function AnalysisResult({ analysis, actions }: AnalysisResultProps) {
  const mood = analysis.mood;
  return (
    <article className="dream-reading">
      <header className="dream-reading-header">
        <div>
          <p className="journal-eyebrow">A REFLECTION OF YOUR DREAM</p>
          <h2>อ่านเรื่องราวข้างในใจ</h2>
          {mood && (
            <Badge tone={MOOD_META[mood].tone}>
              อารมณ์โดยรวม · {MOOD_LABELS[mood]}
            </Badge>
          )}
        </div>
        <StressGauge level={analysis.stressLevel} />
      </header>
      <div className="dream-reading-body">
        <section className="dream-reading-summary">
          <h3>
            <JournalIcon name="moon" />
            ภาพสะท้อนจากความฝัน
          </h3>
          <p>{analysis.insight}</p>
        </section>
        {analysis.themes.length > 0 && (
          <section className="dream-reading-themes">
            <h3>เรื่องราวที่เชื่อมโยงกัน</h3>
            <ul>
              {analysis.themes.map((theme) => (
                <li key={theme}>
                  <Badge tone="accent">{theme}</Badge>
                </li>
              ))}
            </ul>
          </section>
        )}
        {(analysis.emotions.length > 0 || analysis.symbols.length > 0) && (
          <div className="dream-reading-details">
            {analysis.emotions.length > 0 && (
              <section>
                <h3>
                  <JournalIcon name="heart" />
                  ความรู้สึกที่พบ
                </h3>
                <EmotionBars emotions={analysis.emotions} />
              </section>
            )}
            {analysis.symbols.length > 0 && (
              <section>
                <h3>
                  <JournalIcon name="spark" />
                  สัญลักษณ์ในฝัน
                </h3>
                <SymbolList symbols={analysis.symbols} />
              </section>
            )}
          </div>
        )}
        {analysis.suggestion && (
          <section className="dream-reading-suggestion">
            <span className="dream-suggestion-icon">
              <JournalIcon name="leaf" />
            </span>
            <div>
              <h3>สิ่งเล็ก ๆ ที่ลองทำเพื่อตัวเอง</h3>
              <p>{analysis.suggestion}</p>
            </div>
          </section>
        )}
      </div>
      {actions && (
        <footer className="dream-reading-actions">
          <p>เก็บความฝันนี้ไว้ กลับมาอ่านได้เสมอ</p>
          <div>{actions}</div>
        </footer>
      )}
    </article>
  );
}
