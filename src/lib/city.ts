// 城市分级工具函数
// M1 仅用于"基础占位"的城市识别，M3 接入真实权重模型
// 数据来源：scoring-model.md §3.1

import type { CityTier } from "./types";

const TIER1 = new Set(["北京", "上海", "广州", "深圳"]);
const TIER1_NEW = new Set([
  "成都", "杭州", "武汉", "重庆", "苏州", "南京", "西安",
  "长沙", "青岛", "东莞", "宁波", "合肥", "佛山",
]);
const TIER2 = new Set([
  "福州", "厦门", "济南", "无锡", "贵阳", "昆明", "南宁",
  "泉州", "温州", "石家庄", "哈尔滨", "沈阳", "长春", "太原",
  "南昌", "郑州", "兰州", "乌鲁木齐", "唐山", "邯郸", "保定",
  "秦皇岛", "包头", "鞍山", "抚顺", "本溪", "丹东", "锦州",
  "潍坊", "烟台", "淄博", "泰安", "威海", "临沂", "德州",
  "聊城", "菏泽", "济宁", "盐城", "扬州", "南通", "镇江",
  "常州", "徐州", "连云港", "淮安", "宿迁", "台州", "嘉兴",
  "金华", "绍兴", "湖州", "衢州", "舟山", "丽水", "芜湖",
  "蚌埠", "淮南", "马鞍山", "淮北", "铜陵", "安庆", "黄山",
  "滁州", "阜阳", "宿州", "六安", "亳州", "池州", "宣城",
]);

export function classifyCity(cityName: string): CityTier {
  const c = (cityName || "").trim();
  if (!c) return "unknown";
  if (TIER1.has(c)) return "tier1";
  if (TIER1_NEW.has(c)) return "tier1_new";
  if (TIER2.has(c)) return "tier2";
  return "tier3_4";
}

export function tierLabel(t: CityTier): string {
  switch (t) {
    case "tier1":     return "一线";
    case "tier1_new": return "新一线";
    case "tier2":     return "二线";
    case "tier3_4":   return "三四线";
    default:          return "未识别";
  }
}
