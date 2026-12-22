import { TONE } from '../lib/colors';

// 왼쪽 세로 메뉴(학년·학기 고르기). 넓은 화면에서는 세로로, 휴대폰에서는 가로로 나란히 보여요.
// items: [{ value, label, emoji?, tone: 'pink' | 'sky' ..., count? }]
export default function SideMenu({ title, items, value, onChange, size = 'lg' }) {
  const big = size === 'lg';
  return (
    <div>
      {title && <p className="mb-2 font-jua text-sm text-ink/80">{title}</p>}
      <div
        role="tablist"
        aria-label={title}
        aria-orientation="vertical"
        className={`grid gap-2 lg:grid-cols-1 lg:gap-2.5 ${items.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}
      >
        {items.map((it) => {
          const on = it.value === value;
          const tone = TONE[it.tone] || TONE.sky;
          return (
            <button
              key={it.value}
              role="tab"
              aria-selected={on}
              onClick={() => onChange(it.value)}
              className={`relative flex items-center justify-center gap-1.5 rounded-2xl border-2 border-ink px-2 font-jua transition-all lg:justify-start lg:px-4 ${
                big ? 'py-2.5 text-lg lg:py-3 lg:text-xl' : 'py-2 text-base lg:py-2.5 lg:text-lg'
              } ${on ? `${tone.bg} -translate-y-0.5 shadow-pop lg:translate-x-1 lg:translate-y-0` : 'bg-white/80 text-ink/70 shadow-pop-sm hover:bg-white hover:text-ink'}`}
            >
              {it.emoji && (
                <span className={`transition-transform ${big ? 'text-2xl' : 'text-xl'} ${on ? 'scale-110' : 'grayscale-[40%]'}`} aria-hidden>
                  {it.emoji}
                </span>
              )}
              <span>{it.label}</span>
              {it.count > 0 && (
                <span className={`ml-auto hidden rounded-full border-2 border-ink px-2 text-xs lg:inline ${on ? 'bg-white' : 'bg-cream'}`}>{it.count}</span>
              )}
              {on && (
                <span
                  className={`absolute -right-[9px] top-1/2 hidden h-4 w-4 -translate-y-1/2 rotate-45 border-r-2 border-t-2 border-ink lg:block ${tone.bg}`}
                  aria-hidden
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
