import { Link } from "react-router-dom";

interface Props {
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export default function BrandHeader({ showBack, onBack, rightSlot }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-brand-50/90 backdrop-blur border-b border-brand-100/60">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回"
              className="-ml-2 w-9 h-9 flex items-center justify-center rounded-full active:bg-brand-100"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          ) : (
            <Link to="/" aria-label="返回首页" className="-ml-2 w-9 h-9 flex items-center justify-center rounded-full active:bg-brand-100">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-300 to-brand-500 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
                  <path d="M16 24.5c-.5-.4-6-4.4-8.2-7.4-1.7-2.3-1.5-5.4.4-7.2 1.7-1.7 4.5-1.7 6.2 0l1.6 1.7 1.6-1.7c1.7-1.7 4.5-1.7 6.2 0 1.9 1.8 2.1 4.9.4 7.2C22 20.1 16.5 24.1 16 24.5z" fill="#fff"/>
                </svg>
              </span>
            </Link>
          )}
          <div className="leading-tight min-w-0">
            <div className="font-display text-base font-semibold text-ink-900 truncate">恋商测评</div>
            <div className="text-[10px] text-ink-500 truncate">看懂你的婚恋画像 · 趣味参考</div>
          </div>
        </div>
        <div className="flex items-center gap-2">{rightSlot}</div>
      </div>
    </header>
  );
}
