// 草稿持久化：localStorage 单 key 存整个 DraftData
// 设计上：单 key 简化心智，跨步保存，刷新/重开浏览器能续填

import { EMPTY_DRAFT, type DraftData } from "./types";

const STORAGE_KEY = "lianshang: draft v1";

export function loadDraft(): DraftData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftData;
    // 轻量校验：四块 + currentStep 必须存在
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.basic ||
      !parsed.hardware ||
      !parsed.family ||
      !parsed.attachment ||
      typeof parsed.currentStep !== "number"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraft(data: DraftData): void {
  try {
    const payload: DraftData = { ...data, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage 满了 / 隐私模式禁用 → 静默失败，不打断用户
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

export function hasMeaningfulDraft(d: DraftData | null): boolean {
  if (!d) return false;
  if (d.updatedAt === 0) return false;
  // 任一字段非空 → 视为有草稿
  const b = d.basic;
  if (b.name || b.nickname || b.city || b.hukou || b.gender || b.birthYear) return true;
  if (d.hardware.education || d.hardware.job || d.hardware.annualIncome || d.hardware.appearance) return true;
  if (d.family.familyStatus || d.family.familyAsset || d.family.familyBackground) return true;
  if (Object.keys(d.attachment).length > 0) return true;
  return false;
}

export { EMPTY_DRAFT };
