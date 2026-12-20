// Measure every rendered text element's computed type style + contrast.
// usage: [BASE=http://localhost:3000] node scripts/design-audit/measure-rendered.mjs out.json
// then:  node scripts/design-audit/summarize-rendered.cjs out.json 30
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.BASE || 'https://iori-kawano.vercel.app').replace(/\/$/, '');
const PAGES = ['/', '/about', '/cv', '/work/ukiyoe', '/work/nakahatsu', '/work/figma-plugins', '/experiment', '/experiment/bilingual-books', '/blog'];
const LOCALES = ['en', 'jp'];
const VIEWPORTS = { pc: { width: 1440, height: 900 }, sp: { width: 390, height: 844 } };

const browser = await chromium.launch();
const out = [];
for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  for (const loc of LOCALES) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    await ctx.addCookies([{ name: 'NEXT_LOCALE', value: loc, url: BASE }]);
    const page = await ctx.newPage();
    for (const p of PAGES) {
      const url = `${BASE}/${loc}${p === '/' ? '' : p}`;
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
      } catch (e) {
        console.error('timeout', url);
      }
      // scroll to trigger lazy content
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(500);
      const rows = await page.evaluate(() => {
        const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a[3] ?? 1 }; };
        const bgOf = (el) => {
          const stack = [];
          for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } }
          let base = { r: 255, g: 255, b: 255 };
          for (const c of stack.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
          return base;
        };
        const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const res = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const seen = new Set();
        while (walker.nextNode()) {
          const t = walker.currentNode;
          const txt = t.textContent.trim();
          if (!txt) continue;
          const el = t.parentElement;
          if (!el || seen.has(el) || el.closest('svg,script,style,noscript,canvas')) continue;
          seen.add(el);
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
          const fg = parse(cs.color); const bg = bgOf(el);
          const fgb = fg ? { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) } : bg;
          const L1 = lum(fgb), L2 = lum(bg);
          const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          const fs = parseFloat(cs.fontSize);
          const lh = cs.lineHeight === 'normal' ? 'normal' : +(parseFloat(cs.lineHeight) / fs).toFixed(2);
          const ls = cs.letterSpacing === 'normal' ? 0 : +(parseFloat(cs.letterSpacing) / fs).toFixed(3);
          res.push({
            fs, lh, ls, fw: cs.fontWeight, ff: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
            tt: cs.textTransform === 'uppercase' ? 'UP' : '', color: cs.color, cr: +cr.toFixed(2),
            tag: el.tagName.toLowerCase(), chars: txt.length, sample: txt.slice(0, 40), cls: (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 160),
          });
        }
        return res;
      });
      for (const r of rows) out.push({ vp: vpName, loc, page: p, ...r });
      console.error(vpName, loc, p, rows.length);
    }
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(process.argv[2], JSON.stringify(out));
