import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * ArrowLink: a link that takes you to another page ("… →").
 * - Looks like a link without hovering (phones have no hover): a thin grey underline, 4px below the text,
 *   the same as the inline links in the case studies. On hover the line turns ink.
 * - The arrow sits after the words, outside the underline, and is hidden from screen readers.
 * - Only the action is the link. Keep any explanation outside it, as plain text
 *   (owner 2026-12-20: 「1本の木が1冊の本。」は説明、リンクは「読書リストの278冊をすべて見る →」だけ).
 * - external: opens in a new tab (other sites). Internal pages use next/link.
 * - Size and colour come from the surrounding text style (text-body by default).
 */
export default function ArrowLink({
  href,
  children,
  external = false,
  className = 'text-body',
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const cls = `group inline text-ink ${className}`;
  const inner = (
    <>
      <span className="underline decoration-line-section decoration-1 underline-offset-4 transition-colors group-hover:decoration-current motion-reduce:transition-none">
        {children}
      </span>
      <span aria-hidden="true">{'\u00a0'}→</span>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
