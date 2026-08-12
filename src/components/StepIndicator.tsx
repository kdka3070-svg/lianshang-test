interface Props {
  current: number;       // 0-based
  total: number;
  labels?: string[];
}

export default function StepIndicator({ current, total, labels }: Props) {
  return (
    <div className="px-4 pt-3 pb-2">
      <div className="max-w-2xl mx-auto flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`step-dot ${i <= current ? "step-dot-active" : ""}`}
            aria-label={`第 ${i + 1} 步`}
          />
        ))}
      </div>
      <div className="max-w-2xl mx-auto mt-2 flex items-center justify-between text-xs text-ink-500">
        <span>
          第 <span className="text-ink-700 font-semibold">{current + 1}</span> / {total} 步
        </span>
        {labels && labels[current] && (
          <span className="truncate ml-2">{labels[current]}</span>
        )}
      </div>
    </div>
  );
}
