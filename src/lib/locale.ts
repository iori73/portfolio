/**
 * URL のロケールセグメントと、HTML に出す BCP 47 言語タグの対応。
 *
 * URL 側は歴史的に `/jp/...` を使っており、外部リンクやブックマークが既にあるので
 * 変えない。一方 `jp` は ISO 3166 の**国**コードであって言語コードではないため、
 * `<html lang>` や `hreflang` にそのまま出すと、スクリーンリーダーが日本語として
 * 読み上げず、検索エンジンの言語判定も外れる。
 *
 * そこで「URL セグメントは jp のまま、言語タグだけ ja に写す」形にしてある。
 * URL ごと /ja に寄せる案は 301 が必要になるので、今回は採らない。
 */
export const LOCALE_TO_LANG: Record<string, string> = {
  en: 'en',
  jp: 'ja',
};

export const toLangTag = (locale: string): string => LOCALE_TO_LANG[locale] ?? locale;

/**
 * Text with no CJK characters is English wherever it appears (a name, "Timeline",
 * "Figma"). Put the result on the element as `lang` so it keeps the EN text style on
 * JP pages; the type system pairs JP styles by :lang(ja) (src/design/type-scale.js).
 * Returns undefined for text that holds any CJK, so it stays in the page language.
 */
export const latinLang = (text: unknown): 'en' | undefined =>
  typeof text === 'string' && /[A-Za-z]/.test(text) && !/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(text)
    ? 'en'
    : undefined;
