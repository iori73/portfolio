'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale } from 'next-intl';

export type SidebarItem = { id: string; label: string; subs?: { id: string; label: string }[] };

/**
 * 作品ページの側面メニュー（サイドバー）。全作品ページで同じ見た目・同じ動きにする（幅 224px、文字サイズ（見出し 18px・小見出し 15px）、強調、小見出しの出し方）。
 * - 項目の文言は、本文の見出しと同じ翻訳キーから出す（ページ側で `label` に渡す）。
 * - 開いている節（スクロール位置）の下にだけ、小見出し（subs）を出す。
 * - 各項目の `id` は、本文の節・見出しの `id` と同じにする（`scroll-mt-28` 以上を付ける）。
 * 置く場所は `WorkShell`（右の列）。単独では置かない。
 * - 1280px 未満（サイドバーが出ない画面）では、同じ項目を左下の小さな目次（MobileToc）で出す。今どの節か・全体のどこか（3 / 7 と
 *   読んだ分の線）が分かり、押すと全節の一覧が開いて飛べる（2026-12-19 河野さん: スマホだと目次が無く、いつまでスクロールすれば
 *   良いのか分からず疲れる。Notion などを参考に）。body に portal で出すので、WorkShell の hidden の aside の中に置いたままでよい。
 */
export default function WorkSidebar({ items, ariaLabel }: { items: SidebarItem[]; ariaLabel: string }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '');
  const [activeSub, setActiveSub] = useState('');

  useEffect(() => {
    const tops = items.map((it) => it.id);
    const subs = items.flatMap((it) => it.subs?.map((s) => s.id) ?? []);
    const onScroll = () => {
      let cur = tops[0] ?? '';
      for (const id of tops) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 260) cur = id;
      }
      let sub = '';
      for (const id of subs) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 260) sub = id;
      }
      setActiveId(cur);
      setActiveSub(sub);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
    {mounted && createPortal(<MobileToc items={items} activeId={activeId} activeSub={activeSub} go={go} ariaLabel={ariaLabel} />, document.body)}
    <nav aria-label={ariaLabel} className="sticky top-28">
      <ul className="flex flex-col gap-3">
        {items.map((it) => (
          <li key={it.id}>
            {/* 切り替わりをやわらかくする: 太さは固定（切り替わりで文字幅・折り返しが動かないように）、
                濃さと 3px の横移動を 300ms で変える。「動きを減らす」設定では動かさない。 */}
            <button
              type="button"
              onClick={() => go(it.id)}
              aria-current={activeId === it.id ? 'true' : undefined}
              className={`text-left text-body font-medium leading-snug text-ink transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${activeId === it.id ? 'translate-x-[3px] opacity-100' : 'opacity-50 hover:opacity-80'}`}
            >
              {it.label}
            </button>
            {/* 小見出しは、開いている節の下にだけ。grid の行の高さ 0fr→1fr で、すっと開閉する */}
            {it.subs?.length ? (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${activeId === it.id ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                inert={activeId !== it.id}
                aria-hidden={activeId !== it.id}
              >
                <div className="min-h-0 overflow-hidden">
                  <ul className="ml-1 mt-2 flex flex-col gap-2 border-l border-line-section pl-3">
                    {it.subs.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => go(s.id)}
                          aria-current={activeSub === s.id ? 'true' : undefined}
                          className={`text-left text-body-sm leading-snug text-ink transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${activeSub === s.id ? 'translate-x-[3px] opacity-100' : 'opacity-50 hover:opacity-80'}`}
                        >
                          {s.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
    </>
  );
}

/** 1280px 未満の目次: 左下の小さな札（今の節・何番目か・読んだ分の線）と、押すと開く全節の一覧。
 *  一覧は、項目を押す・× ・外側を押す・Esc で閉じる。「動きを減らす」では動かさない。 */
function MobileToc({ items, activeId, activeSub, go, ariaLabel }: {
  items: SidebarItem[]; activeId: string; activeSub: string; go: (id: string) => void; ariaLabel: string;
}) {
  const en = useLocale() === 'en';
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [progress, setProgress] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      // after the first screen, so it never sits on the hero
      setShown(window.scrollY > window.innerHeight * 0.6);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    panelRef.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const idx = Math.max(0, items.findIndex((it) => it.id === activeId));
  const current = items[idx];
  const pick = (id: string) => { setOpen(false); go(id); };

  return (
    <div className={`fixed bottom-4 left-4 z-40 max-w-[calc(100vw-6.5rem)] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none xl:hidden ${shown || open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}>
      {open && (
        <div ref={panelRef} id="work-toc-panel" role="dialog" aria-label={ariaLabel} className="mb-2 max-h-[60vh] w-[min(20rem,calc(100vw-6.5rem))] overflow-y-auto rounded-2xl border border-line-subtle bg-white p-4 shadow-lg">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-body-sm text-ink-secondary">{en ? `Contents · ${items.length} sections` : `目次 · ${items.length}節`}</p>
            <button type="button" onClick={() => { setOpen(false); buttonRef.current?.focus(); }} aria-label={en ? 'Close' : '閉じる'} className="-m-2 grid h-11 w-11 place-items-center text-ink-secondary">
              <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
          <ol className="flex flex-col">
            {items.map((it, i) => (
              <li key={it.id}>
                <button type="button" onClick={() => pick(it.id)} aria-current={it.id === activeId ? 'true' : undefined}
                  className={`flex min-h-11 w-full items-baseline gap-3 py-2 text-left text-body leading-snug text-ink ${it.id === activeId ? 'font-medium' : 'opacity-60'}`}>
                  <span className="w-5 shrink-0 text-body-sm tabular-nums text-ink-tertiary">{i + 1}</span>
                  <span className="min-w-0">{it.label}</span>
                </button>
                {it.id === activeId && it.subs?.length ? (
                  <ul className="mb-1 ml-8 flex flex-col border-l border-line-section pl-3">
                    {it.subs.map((s) => (
                      <li key={s.id}>
                        <button type="button" onClick={() => pick(s.id)} aria-current={activeSub === s.id ? 'true' : undefined}
                          className={`min-h-11 w-full py-2 text-left text-body-sm leading-snug text-ink ${activeSub === s.id ? 'font-medium' : 'opacity-60'}`}>{s.label}</button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      )}
      <button ref={buttonRef} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="work-toc-panel"
        className="relative flex min-h-11 max-w-full items-center gap-2 overflow-hidden rounded-full border border-line-subtle bg-white/95 py-2 pl-3 pr-4 text-left shadow-md backdrop-blur">
        <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-ink-secondary"><path d="M2 4h12M2 8h9M2 12h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <span className="shrink-0 text-body-sm tabular-nums text-ink-secondary">{idx + 1} / {items.length}</span>
        <span className="min-w-0 truncate text-body-sm font-medium text-ink">{current?.label}</span>
        {/* how far down the page: a thin line along the bottom of the pill */}
        <span aria-hidden className="absolute bottom-0 left-0 h-[2px] bg-ink/70" style={{ width: `${progress * 100}%` }} />
      </button>
    </div>
  );
}
