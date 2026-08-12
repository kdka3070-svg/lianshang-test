// 页面底部固定免责文字（强制出现在所有对外页面）
// 文案来自 docs/compliance.md §2.1
export default function DisclaimerBar() {
  return (
    <div className="disclaimer-bar" role="contentinfo">
      本测评结果仅作趣味参考，不构成婚恋绝对评判标准。请理性看待，量力而行。
    </div>
  );
}
