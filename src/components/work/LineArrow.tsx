/**
 * 作品ページの図で使う矢印。実線の細い線と開いた矢じり（点線・破線の矢印は使わない）。
 * 前後の図（BeforeAfterPair）や、構造図（上から下への矢印）など、図の矢印は全部これに統一する。
 * 画像に矢印を焼き込まない（コードで描くので、読み上げ・拡大・色の変更に強い）。
 *
 * 下向きは、右向きを rotate で回さず、縦長の SVG（24×56）で描く。回すと箱は 24px のまま絵だけ 56px になり、
 * 上下に 16px ずつはみ出して前後の写真・見出しに触れて見えた（2026-12-04 スマホの FB）。
 */
export default function LineArrow({ direction = 'right', className = '' }: { direction?: 'right' | 'down'; className?: string }) {
  const down = direction === 'down';
  return (
    <svg
      aria-hidden="true"
      viewBox={down ? '0 0 24 56' : '0 0 56 24'}
      width={down ? 24 : 56}
      height={down ? 56 : 24}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 text-ink-tertiary ${className}`}
    >
      {down ? (
        <>
          <path d="M12 3V52" />
          <path d="M5 44L12 52L19 44" />
        </>
      ) : (
        <>
          <path d="M3 12H52" />
          <path d="M44 5L52 12L44 19" />
        </>
      )}
    </svg>
  );
}
