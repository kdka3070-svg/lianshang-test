// 字段类型定义
// 整个测评表单的"数据契约"，跨里程碑（草稿 / 报告 / 后续付费深度报告）都基于此结构

export type Gender = "female" | "male" | "other";

export type CityTier = "tier1" | "tier1_new" | "tier2" | "tier3_4" | "unknown";

export type Education =
  | "highschool"
  | "junior_college"
  | "bachelor"
  | "master"
  | "doctor";

export type JobType =
  | "government"      // 体制内
  | "bigtech"         // 大厂
  | "state_owned"     // 国企
  | "foreign"         // 外企
  | "public_institution" // 事业单位
  | "private"         // 民营企业
  | "freelance"       // 自由职业
  | "student"         // 学生
  | "unemployed";     // 待业 / 暂休

export type FamilyStatus =
  | "harmonious"  // 和睦
  | "normal"      // 一般
  | "divorced"    // 离异
  | "single_parent" // 单亲
  | "complex";    // 复杂

export type FamilyAsset =
  | "none"        // 无
  | "rental"      // 租房
  | "one_set"     // 一套
  | "multi_set"   // 多套
  | "abundant";   // 富裕

export type FamilyBackground =
  | "ordinary"     // 普通
  | "government"   // 体制内
  | "business"     // 经商
  | "academic"     // 知识分子
  | "official";    // 干部

// 基础信息
export interface BasicInfo {
  name: string;          // 真实姓名
  anonymous: boolean;    // 是否匿名（true 时报告用昵称/代号）
  nickname: string;      // 匿名时显示的代号（用户可自定义）
  birthYear: number | null;  // 出生年份（简化：只取年）
  birthMonth: number | null; // 出生月份
  gender: Gender | null;
  city: string;          // 常驻城市
  hukou: string;         // 户籍所在地
}

// 硬件条件
export interface HardwareInfo {
  education: Education | null;
  job: JobType | null;
  annualIncome: number | null;  // 万元/年
  appearance: number | null;    // 外形自评 1-10
}

// 家庭条件
export interface FamilyInfo {
  familyStatus: FamilyStatus | null;
  familyAsset: FamilyAsset | null;
  familyBackground: FamilyBackground | null;
}

// 依恋类型测试答案：每题 1-5（非常不符合 → 非常符合）
export type AttachmentAnswers = Record<string, number>;

// 完整草稿
export interface DraftData {
  basic: BasicInfo;
  hardware: HardwareInfo;
  family: FamilyInfo;
  attachment: AttachmentAnswers;
  currentStep: number; // 0-3
  updatedAt: number;   // 时间戳
}

export const EMPTY_DRAFT: DraftData = {
  basic: {
    name: "",
    anonymous: false,
    nickname: "",
    birthYear: null,
    birthMonth: null,
    gender: null,
    city: "",
    hukou: "",
  },
  hardware: {
    education: null,
    job: null,
    annualIncome: null,
    appearance: null,
  },
  family: {
    familyStatus: null,
    familyAsset: null,
    familyBackground: null,
  },
  attachment: {},
  currentStep: 0,
  updatedAt: 0,
};

// 报告输出
export type AttachmentType = "secure" | "anxious" | "avoidant" | "disorganized";

export interface ReportSummary {
  overallScore: number;        // 综合分 0-100
  percentile: number;          // 百分位 0-100（超过同城同性别 X%）
  cityTier: CityTier;          // 用于报告里引用
  cityLabel: string;           // 用于报告里显示
  attachment: AttachmentType;
  attachmentLabel: string;     // 中文标签
  attachmentAnxious: number;   // 焦虑维度均分
  attachmentAvoidant: number;  // 回避维度均分
  displayName: string;         // 报告里展示的名字（考虑匿名）
  age: number;                 // 用于报告里展示
  genderLabel: string;
  // 4 段结构化报告
  advantages: string[];
  risks: string[];
  partnerFit: { good: string[]; notGood: string[] };
  expectationRange: string;
}
