// 依恋类型测试题库
// M1 阶段：8 道题（覆盖亲密关系建立 / 冲突处理 / 依恋表达 / 关系结束的反应）
// M3 阶段会扩展到 10-12 道并由专业团队审校题目效度
// 评分：1=非常不符合 / 2=不符合 / 3=中立 / 4=符合 / 5=非常符合

import type { AttachmentAnswers, AttachmentType } from "./types";

export interface Question {
  id: string;
  text: string;
  dimension: "anxious" | "avoidant"; // 该题测哪个维度
  // 反向计分：题目表述"不害怕分离"实际是低回避，需要反向
  reverse: boolean;
}

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    text: "我担心伴侣不够爱我，甚至会突然离开我。",
    dimension: "anxious",
    reverse: false,
  },
  {
    id: "q2",
    text: "当伴侣不在身边时，我会反复想他/她在做什么。",
    dimension: "anxious",
    reverse: false,
  },
  {
    id: "q3",
    text: "我经常需要对方的反复确认，才能放下心来。",
    dimension: "anxious",
    reverse: false,
  },
  {
    id: "q4",
    text: "伴侣没有秒回我消息，我会觉得被冷落。",
    dimension: "anxious",
    reverse: false,
  },
  {
    id: "q5",
    text: "和伴侣太亲近会让我感到不自在。",
    dimension: "avoidant",
    reverse: false,
  },
  {
    id: "q6",
    text: "遇到困难时，我倾向于自己解决，不愿麻烦对方。",
    dimension: "avoidant",
    reverse: false,
  },
  {
    id: "q7",
    text: "我能坦然向伴侣表达自己的脆弱和不安。",
    dimension: "anxious",
    reverse: true, // 高分 = 低焦虑
  },
  {
    id: "q8",
    text: "亲密的肢体接触（拥抱/牵手）会让我感到安心。",
    dimension: "avoidant",
    reverse: true, // 高分 = 低回避
  },
];

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

// 计算两维度均分（已处理反向计分）
export function calcDimensions(answers: AttachmentAnswers): {
  anxious: number;
  avoidant: number;
} {
  const sum = { anxious: 0, avoidant: 0 };
  const count = { anxious: 0, avoidant: 0 };
  for (const q of QUESTIONS) {
    const raw = answers[q.id];
    if (raw == null) continue;
    // 反向题：5 → 1, 4 → 2, 3 → 3, 2 → 4, 1 → 5
    const score = q.reverse ? 6 - raw : raw;
    sum[q.dimension] += score;
    count[q.dimension] += 1;
  }
  return {
    anxious:  count.anxious  > 0 ? sum.anxious  / count.anxious  : 3,
    avoidant: count.avoidant > 0 ? sum.avoidant / count.avoidant : 3,
  };
}

// 维度均分 → 类型（阈值 3.5）
export function classifyAttachment(anxious: number, avoidant: number): AttachmentType {
  const highAnxious  = anxious  >= 3.5;
  const highAvoidant = avoidant >= 3.5;
  if (highAnxious && highAvoidant) return "disorganized";
  if (highAnxious)  return "anxious";
  if (highAvoidant) return "avoidant";
  return "secure";
}
