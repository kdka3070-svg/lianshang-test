// 隐私说明页（M1 阶段极简版）
// - 不强收集 / 不云端 / 关闭即清
// - 来源：docs/compliance.md §1.2 / §2.2

import { useNavigate } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import DisclaimerBar from "../components/DisclaimerBar";

export default function Privacy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <BrandHeader showBack onBack={() => navigate(-1)} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-4 pb-32 space-y-4">
        <section>
          <h1 className="text-2xl font-bold text-ink-900">隐私说明</h1>
          <p className="text-sm text-ink-500 mt-1">
            本工具的核心原则：能不收集就不收集、能本地就本地。
          </p>
        </section>

        <Card title="1. 数据存在哪？">
          所有填写内容仅保存在你当前浏览器的 localStorage 中，<b>不会上传到任何服务器</b>。
          关闭浏览器或清空浏览器数据后，信息即丢失。
        </Card>

        <Card title="2. 是否实名 / 强收集？">
          否。本工具不要求真实姓名（可勾选匿名模式），不收集手机号、身份证号、地理位置等敏感字段。
        </Card>

        <Card title="3. 报告中显示什么？">
          报告中仅展示你填写的信息（可隐藏真实姓名），以及由你的输入计算出的画像结果。
          没有任何第三方数据回传。
        </Card>

        <Card title="4. 第三方资源">
          本工具不嵌入任何第三方统计 / 广告 / 跟踪脚本。
        </Card>

        <Card title="5. 后续可能的变化">
          未来如上线付费深度报告，可能需要你主动提供联系方式以便交付。该变更会同步在此页面更新。
        </Card>

        <p className="text-center text-[11px] text-ink-500 pt-2">
          有疑问可通过店铺客服联系运营。
        </p>
      </main>
      <DisclaimerBar />
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 border border-brand-100">
      <h2 className="text-sm font-semibold text-ink-900 mb-1.5">{title}</h2>
      <p className="text-sm text-ink-700 leading-relaxed">{children}</p>
    </section>
  );
}
