'use client';
/**
 * 仕事の案件のケーススタディ（交通・航空・エンタメ）。2026-12-09 に公開。
 *
 * 日本語の本文は、業務 PC で作った下書き（claude.ai の非公開 artifact、2026-12-07 版）の HTML を
 * 機械的に JSON の木にしたもの（src/data/clientCaseStudies/jp.json）を、そのまま描く。
 * 英語（en.json）は同じ木の文字列だけを訳したもの。
 * 文章は 1 文字も書き換えない。見た目だけを、このサイトの部品（WorkShell・WorkSidebar・
 * WorkMetaGrid）と、色・文字・角丸の決まり（design-system.md）に合わせる。
 */
import React from 'react';
import Image from 'next/image';
import BackToTopButton from '@/src/compositions/BackToTopButton';
import WorkShell from '@/src/components/work/WorkShell';
import WorkSidebar, { type SidebarItem } from '@/src/components/work/WorkSidebar';
import WorkMetaGrid from '@/src/components/work/WorkMetaGrid';
import { useLocale } from 'next-intl';
import { useBodyFont, useHeadingFont } from '@/src/hooks/useFonts';
import jpTree from '@/src/data/clientCaseStudies/jp.json';
import enTree from '@/src/data/clientCaseStudies/en.json';

type Node = { t: string; a?: Record<string, string>; c?: (Node | string)[] };

const cls = (n: Node) => (n.a?.class ?? '').split(/\s+/).filter(Boolean);
const has = (n: Node, c: string) => cls(n).includes(c);
const kids = (n: Node) => n.c ?? [];
const elems = (n: Node) => kids(n).filter((k): k is Node => typeof k !== 'string');
const text = (n: Node | string): string =>
  typeof n === 'string' ? n : kids(n).map(text).join('');

/** 判断の主体のタグ。サイトのタグ（角丸 pill、Space Grotesk の小さい文字）に合わせ、色は ink と surface だけで分ける */
function Tag({ kind, children }: { kind: string; children: React.ReactNode }) {
  const look =
    kind === 'self'
      ? 'bg-ink text-white'
      : kind === 'joint'
        ? 'border border-ink-secondary text-ink'
        : 'bg-surface-muted text-ink-tertiary';
  return (
    <span className={`inline-block whitespace-nowrap rounded-pill px-3 py-0.5 font-space-grotesk text-label leading-[1.4] ${look}`}>
      {children}
    </span>
  );
}

export default function ClientCaseStudiesPage() {
  const locale = useLocale();
  const root = (locale === 'jp' ? jpTree : enTree) as Node;
  const { getHeadingFontClass } = useHeadingFont();
  const { getBodyFontClass } = useBodyFont();
  const body = getBodyFontClass();
  const heading = getHeadingFontClass();

  const header = elems(root).find((n) => n.t === 'header')!;
  const cases = elems(root).filter((n) => n.t === 'article');

  // 側面メニュー: 案件ごとに、節（h3 の本文、small を除く）を小見出しに
  const sidebarItems: SidebarItem[] = cases.map((c) => {
    const head = elems(c).find((n) => has(n, 'case-head'))!;
    const h2 = elems(head).find((n) => n.t === 'h2')!;
    return {
      id: c.a!.id,
      label: text(h2),
      subs: elems(c)
        .filter((n) => n.t === 'section')
        .map((s) => {
          const h3 = elems(s).find((n) => n.t === 'h3')!;
          return { id: h3.a!.id, label: kids(h3).filter((k) => typeof k === 'string').join('').trim() };
        }),
    };
  });

  /** 子をまとめて描く */
  const all = (n: Node, ctx: string = '') => kids(n).map((k, i) => render(k, `${ctx}${i}`));

  function render(n: Node | string, key: string): React.ReactNode {
    if (typeof n === 'string') return n;
    const c = cls(n);
    const id = n.a?.id;

    switch (n.t) {
      case 'span':
        if (c.includes('tag')) return <Tag key={key} kind={c.find((x) => x !== 'tag') ?? 'team'}>{all(n, key)}</Tag>;
        if (c.includes('eyebrow'))
          return <span key={key} className="block font-space-grotesk text-label font-semibold uppercase tracking-[0.08em] text-ink-tertiary">{all(n, key)}</span>;
        if (c.includes('no'))
          return <span key={key} className="font-space-grotesk text-label font-semibold text-ink-tertiary">{all(n, key)}</span>;
        if (c.includes('field-label'))
          return <span key={key} className="mb-1 block font-space-grotesk text-label font-semibold text-ink-tertiary">{all(n, key)}</span>;
        return <span key={key}>{all(n, key)}</span>;
      case 'b':
        return <b key={key} className="mb-1 block font-medium text-ink">{all(n, key)}</b>;
      case 'h1':
        return <h1 key={key} className={`text-headline text-ink ${heading}`}>{all(n, key)}</h1>;
      case 'h2':
        return <h2 key={key} id={id} className={`scroll-mt-28 text-title-lg text-ink ${heading}`}>{all(n, key)}</h2>;
      case 'h3': {
        const label = kids(n).filter((k) => typeof k === 'string').join('').trim();
        const small = elems(n).find((k) => k.t === 'small');
        return (
          <h3 key={key} id={id} className={`scroll-mt-28 text-title text-ink ${heading}`}>
            {label}
            {small ? <span className="ml-3 align-middle font-space-grotesk text-label font-normal text-ink-tertiary">{text(small)}</span> : null}
          </h3>
        );
      }
      case 'h4':
        return <h4 key={key} className={`text-body-lg font-medium text-ink ${heading}`}>{all(n, key)}</h4>;
      case 'p':
        if (c.includes('note'))
          return <p key={key} className={`border-l-2 border-line-section pl-4 text-body-sm text-ink-tertiary ${body}`} style={undefined}>{all(n, key)}</p>;
        if (c.includes('quote'))
          return <p key={key} className={`rounded-r-media border-l-4 border-accent bg-surface-muted px-4 py-3 text-body text-ink ${body}`}>{all(n, key)}</p>;
        if (c.includes('lead'))
          return <p key={key} className={`text-body-lg tracking-[0.2px] text-ink-secondary ${body}`}>{all(n, key)}</p>;
        return <p key={key} className={`text-body-lg tracking-[0.2px] text-ink-secondary ${body}`}>{all(n, key)}</p>;
      case 'ul':
        return <ul key={key} className={`list-disc space-y-1.5 pl-5 text-body text-ink-secondary marker:text-ink-tertiary ${body}`}>{all(n, key)}</ul>;
      case 'li':
        return <li key={key}>{all(n, key)}</li>;
      case 'a':
        return (
          <a key={key} href={n.a?.href} className="rounded-pill border border-line-section px-4 py-1.5 text-body-sm text-ink transition-colors hover:bg-surface-muted">
            {all(n, key)}
          </a>
        );
      case 'nav':
        return <nav key={key} aria-label={n.a?.['aria-label']} className="flex flex-wrap gap-2">{all(n, key)}</nav>;
      case 'table':
        return <table key={key} className={`w-full border-collapse text-left text-body-sm ${body}`}>{all(n, key)}</table>;
      case 'thead':
        return <thead key={key} className="bg-surface-muted text-ink">{all(n, key)}</thead>;
      case 'tbody':
        return <tbody key={key}>{all(n, key)}</tbody>;
      case 'tr':
        return <tr key={key} className="border-t border-line-subtle first:border-t-0">{all(n, key)}</tr>;
      case 'th':
        return <th key={key} className="whitespace-nowrap px-4 py-2 font-medium">{all(n, key)}</th>;
      case 'td':
        return (
          <td
            key={key}
            className={`px-4 py-2 align-top text-ink-secondary ${c.includes('struck') ? 'text-ink-tertiary line-through' : ''} ${c.includes('id') ? 'whitespace-nowrap font-space-grotesk text-ink-tertiary' : ''}`}
          >
            {all(n, key)}
          </td>
        );
      case 'figure': {
        const img = elems(n).find((k) => k.t === 'img')!;
        const cap = elems(n).find((k) => k.t === 'figcaption');
        const w = Number(img.a!.width), h = Number(img.a!.height);
        const width = /min\(100%,(\d+)px\)/.exec(n.a?.style ?? '')?.[1];
        return (
          <figure key={key} className={width ? 'w-full' : 'w-full'} style={width ? { maxWidth: `${width}px` } : undefined}>
            <Image src={img.a!.src} alt={img.a!.alt} width={w} height={h} className="h-auto w-full rounded-media border border-line-section bg-surface-raised" />
            {cap ? <figcaption className={`mt-3 text-body-sm text-ink-tertiary ${body}`}>{all(cap, key)}</figcaption> : null}
          </figure>
        );
      }
      case 'dl':
        if (c.includes('meta')) {
          const items = elems(n).map((d) => ({
            label: text(elems(d).find((x) => x.t === 'dt')!),
            value: text(elems(d).find((x) => x.t === 'dd')!),
          }));
          return (
            <div key={key} className="mt-2">
              <WorkMetaGrid labelClassName="text-body" items={items} />
            </div>
          );
        }
        return <dl key={key} className="grid gap-x-6 gap-y-3 md:grid-cols-[7.5rem_minmax(0,1fr)]">{all(n, key)}</dl>;
      case 'dt':
        return <dt key={key} className="pt-1 font-space-grotesk text-label font-semibold text-ink-tertiary">{all(n, key)}</dt>;
      case 'dd':
        return <dd key={key} className={`flex min-w-0 flex-col gap-3 text-body text-ink-secondary ${body}`}>{all(n, key)}</dd>;
      case 'header':
        if (c.includes('top'))
          return <header key={key} className="flex flex-col gap-5 pb-4">{all(n, key)}</header>;
        // 判断の見出し行
        return <header key={key} className="flex flex-wrap items-baseline gap-x-3 gap-y-2">{all(n, key)}</header>;
      case 'article':
        return (
          <section key={key} id={id} className="mt-16 flex scroll-mt-28 flex-col gap-12 border-t border-line-section pt-12 md:mt-24">
            {all(n, key)}
          </section>
        );
      case 'section':
        return <div key={key} className="flex flex-col gap-5">{all(n, key)}</div>;
      case 'div': {
        if (c.includes('how')) return <div key={key} className="grid gap-3 md:grid-cols-2">{all(n, key)}</div>;
        if (c.includes('legend'))
          return <div key={key} aria-label={n.a?.['aria-label']} className={`flex flex-wrap items-center gap-2 text-body-sm text-ink-tertiary ${body}`}>{all(n, key)}</div>;
        if (c.includes('case-head')) return <div key={key} className="flex flex-col gap-4">{all(n, key)}</div>;
        if (c.includes('content')) return <div key={key} className="flex min-w-0 flex-col gap-5">{all(n, key)}</div>;
        if (c.includes('two')) return <div key={key} className="grid gap-4 md:grid-cols-2">{all(n, key)}</div>;
        if (c.includes('card'))
          return (
            <div key={key} className={`flex min-w-0 flex-col gap-3 rounded-card p-5 md:p-6 ${c.includes('self') ? 'border-2 border-ink' : 'border border-line-section'}`}>
              {all(n, key)}
            </div>
          );
        if (c.includes('decision'))
          return <div key={key} className="flex flex-col gap-4 rounded-card border border-line-section p-5 md:p-7">{all(n, key)}</div>;
        if (c.includes('tags')) return <div key={key} className="flex flex-wrap gap-1.5">{all(n, key)}</div>;
        if (c.includes('scroll')) return <div key={key} className="overflow-x-auto rounded-media border border-line-section">{all(n, key)}</div>;
        if (c.includes('gallery'))
          return <div key={key} className={`flex flex-wrap items-start gap-6 ${c.includes('wide') ? '' : ''}`}>{all(n, key)}</div>;
        if (c.includes('fails')) return <div key={key} className="flex flex-col gap-3">{all(n, key)}</div>;
        if (c.includes('fail'))
          return <div key={key} className="grid gap-x-8 gap-y-3 rounded-card border border-line-section p-5 md:grid-cols-2">{all(n, key)}</div>;
        // 導入の 2 つの説明（how の子）
        return <div key={key} className={`rounded-card border border-line-section p-5 text-body-sm text-ink-secondary ${body}`}>{all(n, key)}</div>;
      }
      default:
        return <React.Fragment key={key}>{all(n, key)}</React.Fragment>;
    }
  }

  return (
    <div className="mb-24 mt-[var(--site-header-height)] font-sans md:mb-16">
      <BackToTopButton />
      <WorkShell sidebar={<WorkSidebar items={sidebarItems} ariaLabel={locale === 'jp' ? 'このページの目次' : 'On this page'} />}>
        <div data-case-study className="pt-12 md:pt-16">
          {render(header, 'h')}
          {cases.map((c, i) => render(c, `c${i}`))}
        </div>
      </WorkShell>
    </div>
  );
}
