#!/usr/bin/env node
/**
 * データ可視化の作品から、サイトに使う画像（一覧・詳細ページの場面、正方形のサムネ、OG）を撮り直す。
 * import-data-piece.mjs で新しい版に入れ替えたあとに使う。開発サーバーを立ててから:
 *
 *   BASE=http://localhost:3000 node scripts/capture-data-piece.mjs <slug>
 *
 * CHANNEL=chrome でインストール済みの Chrome を使う。
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

/** scenes: [画像の名前, 場面の id, その場面のどこまで進めるか]。canvas は絵だけを撮る要素 */
const PIECES = {
  'salmon-sea': {
    canvas: '#plates',
    scenes: [['dishes', 's-many', 0.3], ['lines', 'years', 0.9], ['unseen', 's-other', 0.35]],
  },
  'hundred-yen-run': {
    canvas: '#sea',
    scenes: [['shop', 's-shop', 0.5], ['packer', 's-packer', 0.5], ['all', 's-all', 0.6]],
  },
};

const slug = process.argv[2];
const piece = Object.hasOwn(PIECES, slug ?? '') ? PIECES[slug] : null;
if (!piece) {
  console.error(`usage: node scripts/capture-data-piece.mjs <${Object.keys(PIECES).join('|')}>`);
  process.exit(1);
}
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public');
const DIR = path.join(PUBLIC, 'experiment/data-visualization', slug);
const url = (lang) =>
  `${process.env.BASE || 'http://localhost:3000'}/experiment/data-visualization/${slug}/piece/index.html?lang=${lang}`;

const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
const open = async (lang, viewport, deviceScaleFactor) => {
  const page = await (await browser.newContext({ viewport, deviceScaleFactor })).newPage();
  // 壊れた作品を撮って上書きしないように、エラーが出たら止まる
  page.on('pageerror', (e) => {
    console.error(`${slug} (${lang}): ${e.message}`);
    process.exit(1);
  });
  await page.goto(url(lang), { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  return page;
};

/** PNG を、ブラウザの canvas で webp / jpeg にする。square を渡すと、中央を正方形に切り取って縮める */
const encoder = await (await browser.newContext()).newPage();
const save = async (png, file, { type = 'image/webp', quality = 0.82, square } = {}) => {
  const out = await encoder.evaluate(async ({ src, type, quality, square }) => {
    const img = await createImageBitmap(await (await fetch(src)).blob());
    const side = Math.min(img.width, img.height);
    const canvas = new OffscreenCanvas(square ?? img.width, square ?? img.height);
    const g = canvas.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (square) g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, square, square);
    else g.drawImage(img, 0, 0);
    const bytes = new Uint8Array(await (await canvas.convertToBlob({ type, quality })).arrayBuffer());
    let text = '';
    for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(text);
  }, { src: `data:image/png;base64,${png.toString('base64')}`, type, quality, square });
  await writeFile(file, Buffer.from(out, 'base64'));
};

const scenes = ['ja', 'en'].map(async (lang) => {
  const page = await open(lang, { width: 1200, height: 750 }, 1.5);
  const shoot = async (name) => save(await page.screenshot(), path.join(DIR, `${name}-${lang === 'ja' ? 'jp' : 'en'}.webp`));
  await shoot('hero');
  for (const [name, id, at] of piece.scenes) {
    await page.evaluate(([el, f]) => {
      const step = document.getElementById(el);
      const top = parseFloat(getComputedStyle(document.querySelector('.in')).top);
      window.scrollTo(0, step.getBoundingClientRect().top + window.scrollY - top + f * step.offsetHeight);
    }, [id, at]);
    await page.waitForTimeout(1500);
    await shoot(name);
  }
});
const og = (async () => {
  const page = await open('en', { width: 1200, height: 630 }, 1);
  await save(await page.screenshot(), path.join(PUBLIC, 'og', `${slug}.jpg`), { type: 'image/jpeg', quality: 0.86 });
})();
const thumb = (async () => {
  const page = await open('en', { width: 1100, height: 760 }, 2);
  await page.addStyleTag({ content: '#lang{display:none}' });
  await save(await page.locator(piece.canvas).screenshot(), path.join(DIR, 'thumb.webp'), { square: 800 });
})();
await Promise.all([...scenes, og, thumb]);
await browser.close();
console.log(`Captured ${slug}`);
