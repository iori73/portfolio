'use client';

// PROTOTYPE (not for main): the hero simulation drawn in several ways, side by side, with the reasoning and references.
import { useEffect, useRef, useState } from 'react';
import { mountHeroPatterns } from '@/src/components/home/heroPatterns/engine';
import { VARIANTS, type Variant } from '@/src/components/home/heroPatterns/protoRenderers';

function Tile({ v, n }: { v: Variant; n: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const eng = useRef<{ next: () => void; destroy: () => void } | null>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    eng.current = mountHeroPatterns(ref.current, { initial: 'asanoha', renderer: v.renderer, stepsPerFrame: v.stepsPerFrame });
    return () => eng.current?.destroy();
  }, [v, run]);
  return (
    <section className="grid gap-4 border-t border-line-section pt-10">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-fira-mono text-[14px] text-ink-tertiary">{String(n).padStart(2, '0')}</span>
        <h2 className="text-title">{v.title}</h2>
        <span className="text-[15px] text-ink-secondary">{v.en}</span>
      </div>
      <canvas
        key={run}
        ref={ref}
        onClick={() => eng.current?.next()}
        className="block aspect-[16/6.5] w-full cursor-pointer rounded-media"
        aria-label={`${v.title}: click for another pattern`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setRun((r) => r + 1)} className="rounded-pill border border-line-section px-3 py-1 text-[14px] hover:bg-surface-muted">最初から再生</button>
        <span className="font-fira-mono text-[13px] text-ink-tertiary">クリックで別の文様</span>
      </div>
      <p className="max-w-[720px] text-[16px] leading-[1.8] text-ink">{v.body}</p>
      {v.refs.length > 0 && (
        <ul className="grid gap-1 text-[14px]">
          {v.refs.map((r) => (
            <li key={r.url}>
              参考: <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">{r.label}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function HeroVariantsPage() {
  return (
    <main className="mx-auto grid max-w-[1104px] gap-12 px-6 pb-32 pt-32">
      <header className="grid gap-4">
        <p className="font-fira-mono text-[13px] text-ink-tertiary">PROTOTYPE · 2026-12-14 · main には入れない</p>
        <h1 className="text-title-lg">ヒーローの粒子 — 描き方のバリエーション</h1>
        <p className="max-w-[760px] text-[16px] leading-[1.8] text-ink-secondary">
          どれも同じ粘菌のシミュレーション（粒子が広がり、網になり、日本の文様に落ち着く）を、描き方だけ変えたもの。
          動き・タイミング・文様は今と同じで、「一目で美しい」と感じるかどうかを、見た目だけで比べられるようにした。
          点の塊（集合体恐怖の懸念、12-01）を避けるため、多くは点ではなく線・面・光で描いている。
        </p>
      </header>
      {VARIANTS.map((v, i) => <Tile key={v.id} v={v} n={i} />)}
    </main>
  );
}
