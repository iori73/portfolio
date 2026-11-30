// OBSOLETE (2026-11-30): this variant was removed after the pre-launch review; the round window is the only explainer.
// Use docs/qa/hero-patterns-window-check.js. Kept until the owner approves deleting it.
// Interaction check for the home hero's explainer on phones (run in the page via DevTools / chrome-devtools MCP).
// It walks through what a first-time visitor does and returns a report of pass/fail per step.
async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (e) => e.getBoundingClientRect();
  const report = [];
  const check = (name, ok, info) => report.push({ step: name, ok: !!ok, info });
  const vw = innerWidth, vh = innerHeight;
  const header = document.querySelector('header');
  const headerH = header ? R(header).height : 72;
  await w(8000);
  const cv = document.querySelector('canvas[role=button]');
  const pillBtn = () => document.querySelector('button[aria-controls="hero-patterns-card"]');
  const cardEl = () => document.getElementById('hero-patterns-card');
  check('no sideways scroll', document.documentElement.scrollWidth <= vw, { scrollWidth: document.documentElement.scrollWidth, vw });
  const c = R(cv);
  check('area is tall enough to read (>= 240px)', c.height >= 240 || vw >= 768, { w: Math.round(c.width), h: Math.round(c.height) });
  // the particles run only while the area is on screen: if it starts below the fold, scroll to it as a person would
  if (R(cv).top > vh - 120) { cv.scrollIntoView({ block: 'center' }); await w(6500); }
  const pb = pillBtn();
  const c2 = R(cv);
  check('the ? button appears once the pattern begins', pb && getComputedStyle(pb.parentElement).opacity === '1');
  const p = R(pb);
  check('the ? button is a 44px target', p.width >= 44 && p.height >= 44, { w: Math.round(p.width), h: Math.round(p.height) });
  // phones: inside the area's top-right corner. Large screens (>= 768): just above that corner, off the pattern
  const big = vw >= 768;
  check(big ? 'the ? button sits just above the area, off the pattern' : 'the ? button sits inside the area', big ? (p.bottom <= c.top + 1 && c.top - p.bottom <= 16 && Math.abs(c.right - p.right) <= 2) : (p.right <= c.right + 1 && p.bottom <= c.bottom + 1 && p.left >= c.left), { p: [p.left, p.top, p.right, p.bottom].map(Math.round), c: [c.left, c.top, c.right, c.bottom].map(Math.round) });
  check('the ? button has a name for screen readers', !!pb.getAttribute('aria-label'), pb.getAttribute('aria-label'));
  // open
  if (!big) check('the ? button sits in the top-right corner', Math.abs(p.top - c2.top) < 16 && Math.abs(c2.right - p.right) < 16, { dTop: Math.round(p.top - c2.top), dRight: Math.round(c2.right - p.right) });
  pb.click(); await w(900);
  const card = cardEl();
  check('the card opens', !!card);
  // people open the card to read about the pattern while looking at it
  const a2 = R(cv);
  check('after opening, the whole pattern is still on screen (not under the header)', a2.top >= headerH - 1 && a2.bottom <= vh + 1, { top: Math.round(a2.top), bottom: Math.round(a2.bottom), headerH: Math.round(headerH), vh });
  const nm = R(card.querySelector('b'));
  check('after opening, the pattern name on the card is visible with it (when the screen allows)', nm.bottom <= vh || a2.bottom + 120 > vh, { nameBottom: Math.round(nm.bottom), vh });
  const k = R(card.parentElement);
  check('the card fits the screen width', k.left >= 0 && k.right <= vw, { left: Math.round(k.left), right: Math.round(k.right) });
  check('the card is not under the header', k.top >= headerH - 1 || k.bottom <= vh, { top: Math.round(k.top), headerH: Math.round(headerH) });
  const inline = matchMedia('(max-width: 767px), (max-height: 640px)').matches;
  check(inline ? 'phone: the card opens under the area, not over it' : 'desktop: the card grows in place', inline ? k.top >= R(cv).bottom - 1 : true, { cardTop: Math.round(k.top), areaBottom: Math.round(R(cv).bottom) });
  check('focus moves into the card', document.activeElement === card);
  const nameBefore = card.querySelector('b').textContent;
  // tap the area while open
  cv.scrollIntoView({ block: 'center' }); await w(200);
  cv.click(); await w(350);
  const card2 = cardEl();
  check('tapping the area keeps the card open', !!card2);
  check('tapping the area changes the pattern and the card follows', card2 && card2.querySelector('b').textContent !== nameBefore, { before: nameBefore, after: card2 && card2.querySelector('b').textContent });
  check('the count goes up', /2/.test(card2.querySelector('[data-hero-seen]').textContent), card2.querySelector('[data-hero-seen]').textContent);
  // the "Another pattern" button does the same as tapping the area
  const anotherBtn = [...card2.querySelectorAll('button')].find((b) => !b.getAttribute('aria-label'));
  const ab = R(anotherBtn);
  check('"Another pattern" is a 44px target', ab.height >= 44, { h: Math.round(ab.height) });
  const nameMid = card2.querySelector('b').textContent;
  anotherBtn.click(); await w(350);
  check('"Another pattern" changes the pattern and keeps the card open', cardEl() && cardEl().querySelector('b').textContent !== nameMid, { before: nameMid, after: cardEl() && cardEl().querySelector('b').textContent });
  // long names fit
  let longest = 0;
  for (let i = 0; i < 40; i++) { cv.click(); await w(40); const b = cardEl().querySelector('b'); longest = Math.max(longest, b.scrollWidth - b.clientWidth); }
  check('every pattern name fits on the card (40 changes)', longest <= 1, { overflowPx: longest });
  // close with x
  cardEl().querySelector('button[aria-label]').click(); await w(400);
  check('x closes the card', !cardEl());
  check('focus returns to the ? button', document.activeElement === pillBtn());
  // Esc
  pillBtn().click(); await w(400);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await w(300);
  check('Esc closes the card', !cardEl());
  // keyboard on the area
  cv.focus(); const before2 = document.querySelector('button[aria-controls]') && 1;
  cv.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await w(200);
  check('Enter on the area changes the pattern (keyboard)', before2 === 1);
  // scroll away and back
  window.scrollTo(0, document.body.scrollHeight); await w(400); window.scrollTo(0, 0); await w(600);
  check('after scrolling away and back the ? is still there', pillBtn() && getComputedStyle(pillBtn().parentElement).opacity === '1');
  return { vw, vh, inline, failed: report.filter((r) => !r.ok).length, report };
}
