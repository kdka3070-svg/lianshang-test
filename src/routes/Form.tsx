import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import DisclaimerBar from "../components/DisclaimerBar";
import StepIndicator from "../components/StepIndicator";
import StepBasic from "../components/FormSteps/StepBasic";
import StepHardware from "../components/FormSteps/StepHardware";
import StepFamily from "../components/FormSteps/StepFamily";
import StepAttachment from "../components/FormSteps/StepAttachment";
import { EMPTY_DRAFT, clearDraft, loadDraft, saveDraft } from "../lib/draft";
import type { DraftData } from "../lib/types";
import { QUESTIONS } from "../lib/questions";

const STEP_LABELS = ["基础信息", "硬件条件", "家庭条件", "依恋小测"];

export default function Form() {
  const navigate = useNavigate();

  // 草稿初始化：从 localStorage 读取
  // 注：?resume=1 当前只是"语义保留"，行为上等同正常进入。
  // 未来若需要"强制从无草稿状态开始"再加区分。
  const [draft, setDraft] = useState<DraftData>(() => loadDraft() ?? EMPTY_DRAFT);

  // 草稿变更 → 立即写 localStorage（去抖 200ms）
  const saveTimer = useRef<number | null>(null);
  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(draft), 200);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [draft]);

  // 路由变化 → 离开时也存一次
  useEffect(() => () => { saveDraft(draft); }, [draft]);

  const currentStep = draft.currentStep;

  // 校验当前步
  const isStepValid = useMemo(() => {
    if (currentStep === 0) {
      const b = draft.basic;
      if (!b.birthYear || !b.birthMonth || !b.gender || !b.city.trim() || !b.hukou.trim()) return false;
      if (b.anonymous ? !b.nickname.trim() : !b.name.trim()) return false;
      return true;
    }
    if (currentStep === 1) {
      const h = draft.hardware;
      return !!h.education && !!h.job && h.annualIncome != null && h.annualIncome >= 0 && h.appearance != null;
    }
    if (currentStep === 2) {
      const f = draft.family;
      return !!f.familyStatus && !!f.familyAsset && !!f.familyBackground;
    }
    if (currentStep === 3) {
      return QUESTIONS.every((q) => draft.attachment[q.id] != null);
    }
    return false;
  }, [currentStep, draft]);

  const goNext = () => {
    if (!isStepValid) return;
    if (currentStep < 3) {
      setDraft({ ...draft, currentStep: currentStep + 1 });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // 提交：清空草稿后跳报告页（报告页不依赖草稿，而是从草稿算一次报告）
      saveDraft(draft);
      navigate("/report");
    }
  };

  const goPrev = () => {
    if (currentStep === 0) {
      navigate("/");
    } else {
      setDraft({ ...draft, currentStep: currentStep - 1 });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onReset = () => {
    if (window.confirm("确定要清空全部已填内容，重新开始吗？")) {
      clearDraft();
      setDraft(EMPTY_DRAFT);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <BrandHeader showBack onBack={goPrev} />

      <StepIndicator
        current={currentStep}
        total={4}
        labels={STEP_LABELS}
      />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-2 pb-32">
        {currentStep === 0 && (
          <StepBasic
            value={draft.basic}
            onChange={(basic) => setDraft({ ...draft, basic })}
          />
        )}
        {currentStep === 1 && (
          <StepHardware
            value={draft.hardware}
            onChange={(hardware) => setDraft({ ...draft, hardware })}
          />
        )}
        {currentStep === 2 && (
          <StepFamily
            value={draft.family}
            onChange={(family) => setDraft({ ...draft, family })}
          />
        )}
        {currentStep === 3 && (
          <StepAttachment
            value={draft.attachment}
            onChange={(attachment) => setDraft({ ...draft, attachment })}
          />
        )}
      </main>

      {/* 底部操作栏（固定，含主按钮 + 进度提示 + 重置） */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-brand-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          {currentStep === 0 ? (
            <button
              type="button"
              onClick={onReset}
              className="text-xs text-ink-500 underline underline-offset-2 px-2"
            >
              清空重填
            </button>
          ) : (
            <button type="button" onClick={goPrev} className="btn-ghost px-4 py-2 text-sm">
              上一步
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={goNext}
            disabled={!isStepValid}
            className="btn-primary px-6 py-2.5 text-sm"
          >
            {currentStep === 3 ? "生成报告 →" : "下一步 →"}
          </button>
        </div>
        {/* 进度文案（紧贴操作栏上方） */}
        {!isStepValid && (
          <div className="max-w-2xl mx-auto px-4 pb-2 text-[11px] text-ink-500">
            请先完成当前步骤的必填项，再继续。
          </div>
        )}
      </div>

      <DisclaimerBar />
    </div>
  );
}
