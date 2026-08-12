import { Link, useNavigate } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import DisclaimerBar from "../components/DisclaimerBar";
import { hasMeaningfulDraft, loadDraft, clearDraft } from "../lib/draft";

export default function Home() {
  const navigate = useNavigate();
  const draft = loadDraft();
  const hasDraft = hasMeaningfulDraft(draft);

  return (
    <div className="min-h-screen flex flex-col">
      <BrandHeader />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-8 pb-32">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-xs mb-4">
            主测依恋类型 · 副产物综合分
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink-900 leading-tight">
            恋商测评
          </h1>
          <p className="mt-2 text-base sm:text-lg text-ink-500 leading-relaxed">
            4 步生成你的婚恋画像<br/>
            基于公开数据的<span className="text-brand-600">趣味参考</span>，不是判决书
          </p>
        </section>

        {/* 报告样例卡（视觉钩子） */}
        <section className="mt-8 rounded-3xl bg-gradient-to-br from-brand-100 to-brand-200 p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs text-brand-700 mb-2">
            <span>示例报告（脱敏）</span>
            <span>· 同城同性别</span>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <div className="text-xs text-ink-500">综合得分</div>
              <div className="text-4xl font-bold text-ink-900">78</div>
            </div>
            <div>
              <div className="text-xs text-ink-500">超过同城</div>
              <div className="text-2xl font-semibold text-brand-700">72%</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-xs text-ink-500">依恋类型</div>
              <div className="text-lg font-semibold text-ink-900">安全型</div>
            </div>
          </div>
        </section>

        {/* 卖点 */}
        <section className="mt-8 grid grid-cols-3 gap-3">
          {[
            { icon: "🔒", title: "本地保存", desc: "数据不强制云端" },
            { icon: "🕐", title: "3 分钟", desc: "填完即出报告" },
            { icon: "📱", title: "手机友好", desc: "截图即可分享" },
          ].map((s) => (
            <div key={s.title} className="rounded-2xl bg-white p-3 text-center border border-brand-100">
              <div className="text-2xl">{s.icon}</div>
              <div className="text-sm font-semibold text-ink-900 mt-1">{s.title}</div>
              <div className="text-[11px] text-ink-500">{s.desc}</div>
            </div>
          ))}
        </section>

        {/* CTA */}
        <section className="mt-8 space-y-3">
          {hasDraft ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/form?resume=1")}
                className="btn-primary w-full"
              >
                继续上次测评 →
              </button>
              <button
                type="button"
                onClick={() => {
                  clearDraft();
                  navigate("/form");
                }}
                className="btn-ghost w-full"
              >
                重新开始
              </button>
            </>
          ) : (
            <Link to="/form" className="btn-primary w-full">
              开始测评 →
            </Link>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-ink-500">
          本工具不强制云端存储，关闭页面数据即清空。
        </p>
      </main>

      <DisclaimerBar />
    </div>
  );
}
