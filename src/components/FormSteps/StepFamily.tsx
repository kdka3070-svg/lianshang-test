import type { FamilyInfo, FamilyStatus, FamilyAsset, FamilyBackground } from "../../lib/types";

interface Props {
  value: FamilyInfo;
  onChange: (v: FamilyInfo) => void;
}

const STATUS_OPTIONS: { value: FamilyStatus; label: string; hint: string }[] = [
  { value: "harmonious",    label: "和睦",  hint: "关系融洽" },
  { value: "normal",        label: "一般",  hint: "偶有摩擦" },
  { value: "divorced",      label: "离异",  hint: "父母已离异" },
  { value: "single_parent", label: "单亲",  hint: "一方抚养" },
  { value: "complex",       label: "复杂",  hint: "重组/其他" },
];

const ASSET_OPTIONS: { value: FamilyAsset; label: string }[] = [
  { value: "abundant",  label: "富裕（多套+无贷）" },
  { value: "multi_set", label: "多套（含一套以上无贷）" },
  { value: "one_set",   label: "一套" },
  { value: "rental",    label: "租房" },
  { value: "none",      label: "暂无房产" },
];

const BG_OPTIONS: { value: FamilyBackground; label: string }[] = [
  { value: "official",   label: "干部家庭" },
  { value: "government", label: "体制内" },
  { value: "academic",   label: "知识分子家庭" },
  { value: "business",   label: "经商家庭" },
  { value: "ordinary",   label: "普通家庭" },
];

interface RadioRowProps<T extends string> {
  title: string;
  options: { value: T; label: string; hint?: string }[];
  value: T | null;
  onChange: (v: T) => void;
}

function RadioRow<T extends string>({ title, options, value, onChange }: RadioRowProps<T>) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-4">
      <label className="field-label">{title}</label>
      <div className="space-y-2">
        {options.map((o) => {
          const active = value === o.value;
          return (
            <label
              key={o.value}
              className={`field-radio ${active ? "field-radio-active" : ""}`}
            >
              <input
                type="radio"
                name={title}
                className="sr-only"
                checked={active}
                onChange={() => onChange(o.value)}
              />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-ink-900">{o.label}</div>
                {o.hint && <div className="text-xs text-ink-500">{o.hint}</div>}
              </div>
              <div
                className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                  active ? "border-brand-500 bg-brand-500" : "border-brand-200"
                }`}
                aria-hidden
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default function StepFamily({ value, onChange }: Props) {
  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-lg font-semibold text-ink-900 mb-1">家庭条件</h2>
        <p className="text-sm text-ink-500">三四线城市会更看重家庭背景，一线更看个人硬件。</p>
      </section>

      <RadioRow
        title="原生家庭概况"
        options={STATUS_OPTIONS}
        value={value.familyStatus}
        onChange={(v) => onChange({ ...value, familyStatus: v })}
      />

      <RadioRow
        title="家庭可支配/可租赁资产"
        options={ASSET_OPTIONS}
        value={value.familyAsset}
        onChange={(v) => onChange({ ...value, familyAsset: v })}
      />

      <RadioRow
        title="家庭背景情况"
        options={BG_OPTIONS}
        value={value.familyBackground}
        onChange={(v) => onChange({ ...value, familyBackground: v })}
      />
    </div>
  );
}
