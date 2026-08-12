import { QUESTIONS } from "../../lib/questions";
import type { AttachmentAnswers } from "../../lib/types";

interface Props {
  value: AttachmentAnswers;
  onChange: (v: AttachmentAnswers) => void;
}

const OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "非常不符合" },
  { value: 2, label: "不符合" },
  { value: 3, label: "中立" },
  { value: 4, label: "符合" },
  { value: 5, label: "非常符合" },
];

export default function StepAttachment({ value, onChange }: Props) {
  const answered = QUESTIONS.filter((q) => value[q.id] != null).length;
  const progressPct = Math.round((answered / QUESTIONS.length) * 100);

  return (
    <div className="space-y-4">
      <section>
        <h2 className="text-lg font-semibold text-ink-900 mb-1">依恋类型小测</h2>
        <p className="text-sm text-ink-500">
          共 {QUESTIONS.length} 题，凭第一感觉作答，没有对错。
        </p>
      </section>

      <div className="rounded-2xl bg-white border border-brand-100 p-3 sticky top-14 z-10 backdrop-blur">
        <div className="flex items-center justify-between text-xs text-ink-500 mb-1.5">
          <span>已完成 {answered} / {QUESTIONS.length}</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-1.5 bg-brand-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {QUESTIONS.map((q, i) => {
          const cur = value[q.id];
          return (
            <div key={q.id} className="rounded-2xl border border-brand-100 bg-white p-4">
              <div className="flex gap-2 mb-3">
                <span className="shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-xs font-semibold flex items-center justify-center">
                  {i + 1}
                </span>
                <p className="text-sm text-ink-900 leading-relaxed flex-1">{q.text}</p>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {OPTIONS.map((o) => {
                  const active = cur === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => onChange({ ...value, [q.id]: o.value })}
                      className={`py-2 px-1 rounded-lg text-[11px] leading-tight text-center transition border ${
                        active
                          ? "bg-brand-500 text-white border-brand-500"
                          : "bg-white text-ink-700 border-brand-100 active:bg-brand-50"
                      }`}
                    >
                      {o.value}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] text-ink-300 mt-1.5 px-0.5">
                <span>非常不符合</span>
                <span>非常符合</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
