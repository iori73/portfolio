'use client';
import { useLocale } from 'next-intl';

/*
 * Type system v2 (src/design/type-scale.js): every text-* style sets its own family,
 * weight, size, line-height and tracking, and switches to the Japanese pair through
 * :lang(ja). So these hooks no longer add font classes on the site. They stay so that
 * existing call sites compile; new code should not call them. The PDF tree uses
 * src/cv/fontClasses.ts directly and is unchanged.
 */

/** @deprecated the text-* style already carries the Japanese pair. Returns the EN class. */
export const useJPFontSize = () => {
  useLocale();
  const jpFontSize = (mobileBaseClass: string, desktopBaseClass: string) =>
    desktopBaseClass || mobileBaseClass;
  return { jpFontSize };
};

/** @deprecated the text-* style sets the family. Returns ''. */
export const useBodyFont = () => {
  const getBodyFontClass = () => '';
  const getBodyFontStyle = () => undefined;
  return { getBodyFontClass, getBodyFontStyle };
};

/** @deprecated the text-* style sets the family. Returns ''. */
export const useHeadingFont = () => {
  const getHeadingFontClass = () => '';
  const getHeadingFontStyle = () => undefined;
  return { getHeadingFontClass, getHeadingFontStyle };
};
