import type { HardwareInfo, Education, JobType } from "../../lib/types";

interface Props {
  value: HardwareInfo;
  onChange: (v: HardwareInfo) => void;
}

const EDUCATION_OPTIONS: { value: Education; label: string }[] = [
  { value: "highschool",     label: "高中" },
  { value: "junior_college", label: "大专" },
  { value: "bachelor",       label: "本科" },
  { value: "master",         label: "硕士" },
  { value: "doctor",         label: "博士" },
];

const JOB_OPTIONS: { value: JobType; label: string }[] = [
  { value: "government",         label: "体制内 / 公务员" },
  { value: "public_institution", label: "事业单位" },
  { value: "state_owned",        label: "国企" },
  { value: "bigtech",            label: "互联网大厂" },
  { value: "foreign",            label: "外企" },
  { value: "private",            label: "民营企业" },
  { value: "freelance",          label: "自由职业" },
  { value: "student",            label: "学生" },
  { value: "unemployed",         label: "暂休 / 待业" },
];

export default function StepHardware({ value, onChange }: Props) {
  const v = value;
  const set = (patch: Partial<HardwareInfo>) => onChange({ ...v, ...patch });

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-lg font-semibold text-ink-900 mb-1">硬件条件</h2>
        <p className="text-sm text-ink-500">综合分测算参考项之一，权重会按城市档位调整。</p>
      </section>

      {/* 学历 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label">学历</label>
        <div className="grid grid-cols-2 gap-2">
          {EDUCATION_OPTIONS.map((e) => (
            <label
              key={e.value}
              className={`field-radio justify-center text-sm ${
                v.education === e.value ? "field-radio-active" : ""
              }`}
            >
              <input
                type="radio"
                name="education"
                className="sr-only"
                checked={v.education === e.value}
                onChange={() => set({ education: e.value })}
              />
              {e.label}
            </label>
          ))}
        </div>
      </div>

      {/* 工作岗位 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label">工作岗位</label>
        <div className="grid grid-cols-2 gap-2">
          {JOB_OPTIONS.map((j) => (
            <label
              key={j.value}
              className={`field-radio justify-center text-sm ${
                v.job === j.value ? "field-radio-active" : ""
              }`}
            >
              <input
                type="radio"
                name="job"
                className="sr-only"
                checked={v.job === j.value}
                onChange={() => set({ job: j.value })}
              />
              {j.label}
            </label>
          ))}
        </div>
      </div>

      {/* 年收入 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label" htmlFor="income">年收入</label>
        <div className="flex items-center gap-2">
          <input
            id="income"
            className="field-input"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            placeholder="例如：15"
            value={v.annualIncome ?? ""}
            onChange={(e) =>
              set({
                annualIncome: e.target.value === "" ? null : Number(e.target.value),
              })
            }
          />
          <span className="text-ink-500 text-sm shrink-0">万元 / 年</span>
        </div>
        <p className="field-hint">税前总收入，包含奖金、副业等。</p>
      </div>

      {/* 外形自评 1-10 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label">
          外形自评 <span className="text-ink-300">（1-10）</span>
        </label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            className="flex-1 accent-brand-500"
            value={v.appearance ?? 5}
            onChange={(e) => set({ appearance: Number(e.target.value) })}
          />
          <div className="w-12 text-center text-lg font-semibold text-brand-600">
            {v.appearance ?? 5}
          </div>
        </div>
        <p className="field-hint">
          凭自己第一感觉打分就好；过高或过低系统会温和校正，避免影响综合分。
        </p>
      </div>
    </div>
  );
}
