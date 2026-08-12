import type { BasicInfo, Gender } from "../../lib/types";

interface Props {
  value: BasicInfo;
  onChange: (v: BasicInfo) => void;
}

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "female", label: "女生" },
  { value: "male",   label: "男生" },
  { value: "other",  label: "不便透露" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS  = Array.from({ length: 60 }, (_, i) => CURRENT_YEAR - 18 - i);
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function StepBasic({ value, onChange }: Props) {
  const v = value;
  const set = (patch: Partial<BasicInfo>) => onChange({ ...v, ...patch });

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-lg font-semibold text-ink-900 mb-1">先认识一下你</h2>
        <p className="text-sm text-ink-500">基础信息仅用于本次测算，关闭页面即清空。</p>
      </section>

      {/* 姓名 + 匿名开关 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <label className="field-label" htmlFor="name">姓名 / 昵称</label>
            <input
              id="name"
              className="field-input"
              type="text"
              maxLength={20}
              placeholder={v.anonymous ? "想被怎么称呼？" : "你的真实姓名"}
              value={v.anonymous ? v.nickname : v.name}
              onChange={(e) =>
                v.anonymous
                  ? set({ nickname: e.target.value })
                  : set({ name: e.target.value })
              }
            />
            <p className="field-hint">姓名仅用于报告展示，不会被上传或保存。</p>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            className="w-4 h-4 accent-brand-500"
            checked={v.anonymous}
            onChange={(e) => set({ anonymous: e.target.checked })}
          />
          <span className="text-sm text-ink-700">开启匿名模式（用昵称/代号展示）</span>
        </label>
      </div>

      {/* 出生年月 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label">出生年月</label>
        <div className="grid grid-cols-2 gap-3">
          <select
            className="field-select"
            value={v.birthYear ?? ""}
            onChange={(e) =>
              set({ birthYear: e.target.value === "" ? null : Number(e.target.value) })
            }
          >
            <option value="">选择年份</option>
            {YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>{y} 年</option>
            ))}
          </select>
          <select
            className="field-select"
            value={v.birthMonth ?? ""}
            onChange={(e) =>
              set({ birthMonth: e.target.value === "" ? null : Number(e.target.value) })
            }
          >
            <option value="">选择月份</option>
            {MONTH_OPTIONS.map((m) => (
              <option key={m} value={m}>{m} 月</option>
            ))}
          </select>
        </div>
      </div>

      {/* 性别 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label">性别</label>
        <div className="grid grid-cols-3 gap-2">
          {GENDER_OPTIONS.map((g) => (
            <label
              key={g.value}
              className={`field-radio justify-center text-sm ${
                v.gender === g.value ? "field-radio-active" : ""
              }`}
            >
              <input
                type="radio"
                name="gender"
                className="sr-only"
                checked={v.gender === g.value}
                onChange={() => set({ gender: g.value })}
              />
              {g.label}
            </label>
          ))}
        </div>
      </div>

      {/* 常驻城市 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label" htmlFor="city">常驻城市</label>
        <input
          id="city"
          className="field-input"
          type="text"
          maxLength={20}
          placeholder="例如：上海、成都、佛山"
          value={v.city}
          onChange={(e) => set({ city: e.target.value })}
        />
        <p className="field-hint">用于同城百分位对比。城市档位识别在 M3 阶段会更精准。</p>
      </div>

      {/* 户籍 */}
      <div className="rounded-2xl border border-brand-100 bg-white p-4">
        <label className="field-label" htmlFor="hukou">户籍所在地</label>
        <input
          id="hukou"
          className="field-input"
          type="text"
          maxLength={40}
          placeholder="例如：浙江省杭州市"
          value={v.hukou}
          onChange={(e) => set({ hukou: e.target.value })}
        />
      </div>
    </div>
  );
}
