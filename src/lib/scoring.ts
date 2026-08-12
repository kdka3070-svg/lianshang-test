// 评分与报告生成（M1 占位实现）
// ⚠️ M1 范围：报告结构齐全、文案温和合规、数值算法简化。
// M3 阶段会替换为完整的分城市权重模型（见 docs/scoring-model.md）。

import type {
  DraftData, ReportSummary, AttachmentType,
  Education, JobType, FamilyStatus, FamilyAsset, FamilyBackground,
} from "./types";
import { calcDimensions, classifyAttachment } from "./questions";
import { classifyCity, tierLabel } from "./city";

// === 1. 单项 0-100 评分（M1 简化版） ===

function scoreEducation(e: Education | null): number {
  switch (e) {
    case "highschool":     return 40;
    case "junior_college": return 55;
    case "bachelor":       return 70;
    case "master":         return 85;
    case "doctor":         return 95;
    default:               return 50;
  }
}

function scoreJob(j: JobType | null): number {
  switch (j) {
    case "government":         return 85;
    case "public_institution": return 80;
    case "state_owned":        return 78;
    case "bigtech":            return 80;
    case "foreign":            return 75;
    case "private":            return 65;
    case "freelance":          return 60;
    case "student":            return 55;
    case "unemployed":         return 35;
    default:                   return 50;
  }
}

// 年收入：按城市分级线性映射（M1 简化，不区分性别年龄）
// cityUnknown 标记城市识别是否成功，M3 接入真实权重时使用
function scoreIncome(annualWan: number | null, cityUnknown: boolean): number {
  if (annualWan == null) return 50;
  // 城市未识别时给个轻微扣减（占位语义）
  const cityFactor = cityUnknown ? 0.95 : 1.0;
  // 锚点：5 万 → 30，10 万 → 50，20 万 → 70，50 万 → 90，100 万 → 100
  let raw: number;
  if (annualWan <= 5)  raw = 30 + (annualWan / 5) * 20;
  else if (annualWan <= 10) raw = 50 + ((annualWan - 5) / 5) * 20;
  else if (annualWan <= 20) raw = 70 + ((annualWan - 10) / 10) * 15;
  else if (annualWan <= 50) raw = 85 + ((annualWan - 20) / 30) * 5;
  else raw = Math.min(100, 90 + Math.log10(annualWan / 50) * 8);
  return Math.round(raw * cityFactor);
}

// 外形自评 1-10：带温和偏差修正（< 4 拉向中，> 8 拉回 8）
function scoreAppearance(a: number | null): number {
  if (a == null) return 50;
  const x = a;
  const corrected = x < 4 ? 4 + (x - 1) * 0.5 : x > 8 ? 8 - (x - 8) * 0.3 : x;
  return Math.round(corrected * 10); // 1-10 → 10-100
}

function scoreFamilyStatus(s: FamilyStatus | null): number {
  switch (s) {
    case "harmonious":    return 85;
    case "normal":        return 70;
    case "divorced":      return 55;
    case "single_parent": return 55;
    case "complex":       return 40;
    default:              return 60;
  }
}

function scoreFamilyAsset(a: FamilyAsset | null): number {
  switch (a) {
    case "abundant":  return 95;
    case "multi_set": return 80;
    case "one_set":   return 65;
    case "rental":    return 50;
    case "none":      return 35;
    default:          return 55;
  }
}

function scoreFamilyBackground(b: FamilyBackground | null): number {
  switch (b) {
    case "official":  return 90;
    case "government":return 85;
    case "academic":  return 80;
    case "business":  return 75;
    case "ordinary":  return 60;
    default:          return 60;
  }
}

// === 2. 加权汇总（M1 简化为新一线权重，后续 M3 按城市档位展开）===

interface Weights {
  edu: number; job: number; income: number; appearance: number;
  familyStatus: number; asset: number; background: number;
}

const WEIGHTS_NEW_TIER1: Weights = {
  edu: 0.18, job: 0.22, income: 0.25, appearance: 0.15,
  familyStatus: 0.20, asset: 0.45, background: 0.35,
};
// 注意：家庭三项的"asset/background/familyStatus"是子权重，会再归一化

function calcOverallScore(d: DraftData): number {
  const cityTier = classifyCity(d.basic.city);
  // 简化为：新一线权重（M3 会按 tier 切换）
  const w = WEIGHTS_NEW_TIER1;

  const sEdu   = scoreEducation(d.hardware.education);
  const sJob   = scoreJob(d.hardware.job);
  const sInc   = scoreIncome(d.hardware.annualIncome, cityTier === "unknown");
  const sApp   = scoreAppearance(d.hardware.appearance);
  const sFS    = scoreFamilyStatus(d.family.familyStatus);
  const sFA    = scoreFamilyAsset(d.family.familyAsset);
  const sFB    = scoreFamilyBackground(d.family.familyBackground);

  // 家庭块内部先归一化
  const famTotal = sFS * w.familyStatus + sFA * w.asset + sFB * w.background;
  // 家庭三项的"原始权重和" = 0.20 + 0.45 + 0.35 = 1.0（已归一化）

  // 硬件四项归一化
  const hwTotal = sEdu * w.edu + sJob * w.job + sInc * w.income + sApp * w.appearance;
  // 0.18 + 0.22 + 0.25 + 0.15 = 0.80
  // 家庭块占 0.20
  // 所以加权 = hwTotal / 0.80 * 0.80 + famTotal * 0.20 = hwTotal + famTotal * 0.20

  const score = hwTotal + famTotal * 0.20;

  return Math.max(0, Math.min(100, Math.round(score)));
}

// === 3. 百分位（M1 用稳定分布伪表）===

// 简化为：以均分 60、标准差 12 的正态分布模拟 1000 人抽样，输出超越概率
function pseudoPercentile(score: number): number {
  const mean = 60;
  const std = 12;
  const z = (score - mean) / std;
  // 用近似 erf 算 CDF
  const erf = (x: number) => {
    // Abramowitz & Stegun 7.1.26
    const a1 =  0.254829592, a2 = -0.284496736, a3 =  1.421413741;
    const a4 = -1.453152027, a5 =  1.061405429, p  =  0.3275911;
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + p * ax);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
    return sign * y;
  };
  const cdf = 0.5 * (1 + erf(z / Math.SQRT2));
  return Math.round(cdf * 100);
}

// === 4. 报告文案模板（合规版） ===
// 原则：温和、避免物化、避免量化择偶清单、不夸大、不焦虑

const ATTACH_LABEL: Record<AttachmentType, string> = {
  secure:       "安全型",
  anxious:      "焦虑型",
  avoidant:     "回避型",
  disorganized: "混乱型",
};

const ADVANTAGES: Record<AttachmentType, string[]> = {
  secure: [
    "情绪稳定，能在关系里给到对方确定感。",
    "信任感较强，不容易陷入反复猜疑的内耗。",
    "亲密关系里能进能退，既能依赖也能独立。",
    "面对分歧时更倾向沟通而不是冷处理或情绪化。",
  ],
  anxious: [
    "对关系的投入度很高，真心愿意付出。",
    "敏锐，能快速察觉对方情绪变化。",
    "愿意主动表达和确认，不会藏着掖着。",
    "重视承诺，一旦认定会非常认真对待。",
  ],
  avoidant: [
    "情绪自我调节能力强，不容易把压力转嫁对方。",
    "独立感强，有自己的节奏和空间。",
    "面对冲突能保持理性，不被情绪牵着走。",
    "尊重边界，不会过度侵入对方的生活。",
  ],
  disorganized: [
    "感情浓度高，关系里既有激情也有深度。",
    "对人性有更复杂、立体的感知。",
    "经历反复拉扯后，往往具备较强的自我觉察。",
    "在信任感建立后，会是很有温度的伴侣。",
  ],
};

const RISKS: Record<AttachmentType, string[]> = {
  secure: [
    "可能因为太「稳」，在关系初期被误判为「不够上心」。",
    "偶尔会忽略自己的需求，长期压抑成惯性。",
    "对情绪起伏大的人容易失去耐心。",
  ],
  anxious: [
    "容易把对方的「忙」解读为「不在乎」，反复确认会增加对方压力。",
    "情绪起伏可能让你在关系里显得「忽冷忽热」。",
    "过度依赖对方反馈，会让自己处于被动位置。",
  ],
  avoidant: [
    "对方靠近太快时，本能想拉开距离，容易被误解为「冷漠」。",
    "不擅长表达情感，会让伴侣觉得「猜不透」。",
    "遇到问题倾向自己消化，长期可能让关系疏远。",
  ],
  disorganized: [
    "在「想靠近」和「想逃走」之间反复切换，会让对方困惑。",
    "情绪触发时容易说出 / 做出事后后悔的决定。",
    "亲密程度越高，焦虑感可能反而越强。",
  ],
};

const FIT_GOOD: Record<AttachmentType, string[]> = {
  secure: [
    "情绪稳定、表达直接的伴侣",
    "愿意给彼此独立空间的人",
    "对长期关系有清晰规划的人",
  ],
  anxious: [
    "回复及时、表达明确的人",
    "能用具体行动回应你的不安",
    "情绪稳定、不忽冷忽热",
  ],
  avoidant: [
    "尊重边界、不强求黏腻的人",
    "有自己的兴趣和节奏",
    "能用理性沟通代替情绪化",
  ],
  disorganized: [
    "能稳定承接你情绪起伏的人",
    "愿意陪你慢慢建立信任",
    "情绪稳定且不轻易被吓退",
  ],
};

const FIT_NOT_GOOD: Record<AttachmentType, string[]> = {
  secure: [
    "希望对方时刻表达热情的伴侣",
    "情绪化、缺乏沟通习惯的人",
  ],
  anxious: [
    "经常玩消失、忽冷忽热的人",
    "不擅长用语言表达的人",
  ],
  avoidant: [
    "希望时刻黏在一起的伴侣",
    "需要频繁被确认感情的人",
  ],
  disorganized: [
    "情绪波动大、容易被你带跑的人",
    "关系中追求快速推进的人",
  ],
};

const EXPECTATION: (pct: number, type: AttachmentType) => string = (pct, type) => {
  let band: string;
  if (pct < 30)      band = "更建议关注「成长性」而非「现状硬指标」";
  else if (pct < 70) band = "匹配同段位、或略高 10% 段位的人群，整体体验会比较舒适";
  else               band = "可以同段位匹配、或略低 10% 段位（更稳）";

  const typeHint: Record<AttachmentType, string> = {
    secure:       "安全型在关系里相对游刃有余，建议把筛选重点放在价值观和生活节奏。",
    anxious:      "焦虑型更容易被「反差感」吸引，反而忽略了稳定本身的价值——这点值得留意。",
    avoidant:     "回避型容易把「心动」误判为「不舒适」，多给自己一点时间观察。",
    disorganized: "混乱型建议优先把自我情绪管理放在择偶标准前面，关系会顺很多。",
  };
  return `${band}。${typeHint[type]}`;
};

// === 5. 总入口 ===

export function generateReport(d: DraftData): ReportSummary {
  const overall = calcOverallScore(d);
  const pct = pseudoPercentile(overall);
  const cityTier = classifyCity(d.basic.city);
  const { anxious, avoidant } = calcDimensions(d.attachment);
  const att = classifyAttachment(anxious, avoidant);

  const age = d.basic.birthYear
    ? new Date().getFullYear() - d.basic.birthYear
    : 0;

  const displayName = d.basic.anonymous
    ? (d.basic.nickname.trim() || "匿名同学")
    : (d.basic.name.trim() || "同学");

  const genderLabel =
    d.basic.gender === "female" ? "女生" :
    d.basic.gender === "male"   ? "男生" : "同学";

  return {
    overallScore: overall,
    percentile: pct,
    cityTier,
    cityLabel: tierLabel(cityTier),
    attachment: att,
    attachmentLabel: ATTACH_LABEL[att],
    attachmentAnxious: Number(anxious.toFixed(2)),
    attachmentAvoidant: Number(avoidant.toFixed(2)),
    displayName,
    age,
    genderLabel,
    advantages: ADVANTAGES[att],
    risks: RISKS[att],
    partnerFit: {
      good: FIT_GOOD[att],
      notGood: FIT_NOT_GOOD[att],
    },
    expectationRange: EXPECTATION(pct, att),
  };
}
