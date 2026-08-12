// 报告页（M1 阶段）
// - 综合得分 + 百分位（来自 lib/scoring.ts，M1 简化算法）
// - 依恋类型 + 维度分
// - 4 段结构化报告：优势 / 短板 / 适配 / 预期
// - 付费深度报告入口占位（M1 仅占位，不接支付）
// - 底部固定免责 + 右下角水印

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import DisclaimerBar from "../components/DisclaimerBar";
import { loadDraft, clearDraft, saveDraft } from "../lib/draft";
import { generateReport } from "../lib/scoring";
import type { DraftData, ReportSummary } from "../lib/types";

const ATTACH_DESC: Record<string, { tag: string; oneLine: string }> = {
  secure: {
    tag: "情绪稳定",
    oneLine: "能信任也能独立，关系里给到对方确定感。",
  },
  anxious: {
    tag: "渴望靠近",
    oneLine: "对关系投入度高，更需要稳定的反馈。",
  },
  avoidant: {
    tag: "保持距离",
    oneLine: "重视独立空间，习惯自己消化情绪。",
  },
  disorganized: {
    tag: "反复拉扯",
    oneLine: "想靠近又想逃，是有深度也最有修复空间的类型。",
  },
};

export default function Report() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    // 演示种子：?demo=anxious|secure|avoidant|disorganized
    // 用于截图 / 演示 / 审查；不写 localStorage（不污染真实草稿）
    const seed = searchParams.get("demo") as
      | "anxious" | "secure" | "avoidant" | "disorganized" | null;
    if (seed && ["anxious", "secure", "avoidant", "disorganized"].includes(seed)) {
      const mock = makeMockDraft(seed);
      setReport(generateReport(mock));
      return;
    }

    const draft = loadDraft();
    if (!draft || Object.keys(draft.attachment).length === 0) {
      setMissing(true);
      return;
    }
    setReport(generateReport(draft));
  }, [searchParams]);

  // 草稿更新同步：避免演示态外的内容污染——如果进入 /report 时草稿有内容，保存当前报告快照
  useEffect(() => () => { /* no-op cleanup */ }, []);

  const attachDesc = useMemo(
    () => (report ? ATTACH_DESC[report.attachment] : null),
    [report]
  );

  const onRestart = () => {
    if (window.confirm("清空当前报告，重新开始测评？")) {
      clearDraft();
      navigate("/");
    }
  };

  if (missing) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader showBack onBack={() => navigate("/")} />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-12 pb-32 text-center">
          <div className="text-5xl mb-3">🌱</div>
          <h2 className="text-lg font-semibold text-ink-900 mb-2">还没有可生成的报告</h2>
          <p className="text-sm text-ink-500 mb-6">先完成测评，才能看到你的婚恋画像。</p>
          <button type="button" onClick={() => navigate("/form")} className="btn-primary">
            开始测评 →
          </button>
        </main>
        <DisclaimerBar />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader showBack onBack={() => navigate("/")} />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-12 pb-32 text-center">
          <p className="text-sm text-ink-500">生成中...</p>
        </main>
        <DisclaimerBar />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-50">
      <BrandHeader
        showBack
        onBack={() => navigate("/")}
        rightSlot={
          <button
            type="button"
            onClick={onRestart}
            className="text-xs text-ink-500 underline underline-offset-2 px-2"
          >
            重新测评
          </button>
        }
      />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-4 pb-32 space-y-4">
        {/* 顶部报告卡：姓名 / 城市 / 关键数字 */}
        <section className="rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 text-white p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs opacity-90">
            <span>「{report.displayName}」的婚恋画像</span>
            <span>· 趣味参考</span>
          </div>
          <div className="mt-3 flex items-end gap-4">
            <div>
              <div className="text-xs opacity-80">综合得分</div>
              <div className="text-5xl font-bold leading-none">
                {report.overallScore}
                <span className="text-lg font-medium opacity-80"> / 100</span>
              </div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-xs opacity-80">{report.cityLabel} · 超过同城</div>
              <div className="text-3xl font-semibold leading-none">{report.percentile}%</div>
              <div className="text-[11px] opacity-80 mt-1">
                {report.genderLabel} · {report.age > 0 ? `${report.age} 岁` : "年龄未知"}
              </div>
            </div>
          </div>
        </section>

        {/* 依恋类型卡 */}
        <section className="rounded-3xl bg-white p-5 border border-brand-100 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-ink-500">主测 · 依恋类型</div>
              <div className="text-2xl font-semibold text-ink-900 mt-0.5">
                {report.attachmentLabel}
              </div>
            </div>
            {attachDesc && (
              <span className="rounded-full bg-brand-100 text-brand-700 text-xs px-2.5 py-1">
                {attachDesc.tag}
              </span>
            )}
          </div>
          {attachDesc && (
            <p className="mt-3 text-sm text-ink-700 leading-relaxed">{attachDesc.oneLine}</p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-brand-50 py-2.5">
              <div className="text-[11px] text-ink-500">焦虑维度</div>
              <div className="text-base font-semibold text-ink-900">
                {report.attachmentAnxious.toFixed(2)}
              </div>
            </div>
            <div className="rounded-2xl bg-brand-50 py-2.5">
              <div className="text-[11px] text-ink-500">回避维度</div>
              <div className="text-base font-semibold text-ink-900">
                {report.attachmentAvoidant.toFixed(2)}
              </div>
            </div>
          </div>
        </section>

        {/* 4 段结构化报告 */}
        <ReportBlock title="📌 优势盘点" items={report.advantages} tone="good" />
        <ReportBlock title="⚠️ 短板提醒" items={report.risks} tone="warn" />

        <section className="rounded-3xl bg-white p-5 border border-brand-100 shadow-card space-y-4">
          <h3 className="text-base font-semibold text-ink-900">💞 适配建议</h3>
          <div>
            <div className="text-xs text-ink-500 mb-2">更舒适的伴侣类型</div>
            <ul className="space-y-1.5">
              {report.partnerFit.good.map((s, i) => (
                <li key={i} className="text-sm text-ink-900 flex gap-2">
                  <span className="text-brand-500 shrink-0">✓</span>
                  <span className="flex-1">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs text-ink-500 mb-2">可能不太适配的类型</div>
            <ul className="space-y-1.5">
              {report.partnerFit.notGood.map((s, i) => (
                <li key={i} className="text-sm text-ink-700 flex gap-2">
                  <span className="text-ink-300 shrink-0">·</span>
                  <span className="flex-1">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 border border-brand-100 shadow-card">
          <h3 className="text-base font-semibold text-ink-900 mb-2">🎯 择偶预期合理区间</h3>
          <p className="text-sm text-ink-700 leading-relaxed">{report.expectationRange}</p>
        </section>

        {/* 付费深度报告入口占位（M1 阶段不接支付） */}
        <section className="paywall-card">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs opacity-90">解锁 · 深度解读版</div>
              <div className="text-lg font-semibold mt-1">婚恋教练 1v1 解读 + 完整报告</div>
            </div>
            <span className="rounded-full bg-white/20 text-white text-[11px] px-2 py-0.5">
              M2 上线
            </span>
          </div>
          <p className="mt-2 text-sm opacity-90 leading-relaxed">
            含 12 页详细画像、择偶优先级排序、沟通风格建议；后续上线敬请期待。
          </p>
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-2xl bg-white/95 text-brand-600 font-semibold py-2.5 text-sm disabled:opacity-80"
            title="M2 阶段上线"
          >
            即将开放
          </button>
        </section>

        {/* 操作按钮 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/form")}
            className="btn-ghost"
          >
            重新测评
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn-primary"
          >
            返回首页
          </button>
        </div>

        <p className="text-center text-[11px] text-ink-500">
          本工具不强制云端存储，关闭页面数据即清空。
        </p>
      </main>

      {/* 右下角水印/品牌位（仅占位） */}
      <div className="watermark fixed bottom-10 right-3 z-20">恋商测评 · lianshang</div>

      <DisclaimerBar />
    </div>
  );
}

interface ReportBlockProps {
  title: string;
  items: string[];
  tone: "good" | "warn";
}

function ReportBlock({ title, items, tone }: ReportBlockProps) {
  const dotColor = tone === "good" ? "text-brand-500" : "text-amber-500";
  return (
    <section className="rounded-3xl bg-white p-5 border border-brand-100 shadow-card">
      <h3 className="text-base font-semibold text-ink-900 mb-3">{title}</h3>
      <ul className="space-y-2">
        {items.map((s, i) => (
          <li key={i} className="text-sm text-ink-700 flex gap-2 leading-relaxed">
            <span className={`${dotColor} shrink-0`}>{tone === "good" ? "✓" : "!"}</span>
            <span className="flex-1">{s}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 演示种子：用于截图 / 审查 / 演示
// 不写 localStorage，避免污染真实草稿
function makeMockDraft(type: "anxious" | "secure" | "avoidant" | "disorganized"): DraftData {
  const base: DraftData = {
    basic: {
      name: "小桃", anonymous: true, nickname: "小桃",
      birthYear: 1997, birthMonth: 6, gender: "female",
      city: "成都", hukou: "四川省成都市",
    },
    hardware: {
      education: "bachelor", job: "bigtech",
      annualIncome: 18, appearance: 7,
    },
    family: {
      familyStatus: "harmonious", familyAsset: "one_set", familyBackground: "ordinary",
    },
    currentStep: 3, updatedAt: 0,
    attachment: {},
  };
  switch (type) {
    case "anxious":
      base.attachment = { q1: 5, q2: 5, q3: 4, q4: 5, q5: 2, q6: 2, q7: 2, q8: 2 };
      break;
    case "secure":
      base.attachment = { q1: 2, q2: 2, q3: 2, q4: 2, q5: 2, q6: 2, q7: 5, q8: 5 };
      break;
    case "avoidant":
      base.attachment = { q1: 1, q2: 1, q3: 1, q4: 1, q5: 5, q6: 4, q7: 2, q8: 2 };
      break;
    case "disorganized":
      base.attachment = { q1: 4, q2: 4, q3: 4, q4: 4, q5: 4, q6: 4, q7: 2, q8: 2 };
      break;
  }
  return base;
}

// 防止 linter 报 unused
void saveDraft; void clearDraft;
