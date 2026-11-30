// OBSOLETE (2026-11-30): this variant was removed after the pre-launch review; the round window is the only explainer.
// Use docs/qa/hero-patterns-window-check.js. Kept until the owner approves deleting it.
// Interaction check for the product-page sheet proposal (open the page with ?explainer=apple).
// Run in the page via DevTools / chrome-devtools MCP (evaluate_script sourcePath). Returns pass/fail per step.
async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (e) => e.getBoundingClientRect();
  const report = [];
  const check = (name, ok, info) => report.push({ step: name, ok: !!ok, info });
  const vw = innerWidth, vh = innerHeight;
  await w(7000);
  const cv = document.querySelector('canvas[role=button]');
  if (R(cv).top > vh - 120) { cv.scrollIntoView({ block: 'center' }); await w(6000); }
  const pill = () => document.querySelector('button[aria-controls="hero-patterns-card"]');
  const sheet = () => document.querySelector('[role=dialog][aria-modal=true]');
  pill().click(); await w(600);
  const sh = sheet();
  check('the sheet opens as a modal dialog named by its heading', sh && document.getElementById(sh.getAttribute('aria-labelledby')));
  check('the sheet covers the screen', sh && R(sh).width >= vw - 1 && R(sh).height >= vh - 1);
  check('focus moves into the sheet', sh.contains(document.activeElement) || document.activeElement === sh);
  check('the page behind is held still', getComputedStyle(document.documentElement).overflow === 'hidden');
  check('no sideways scroll inside the sheet', sh.scrollWidth <= vw, { scrollWidth: sh.scrollWidth, vw });
  const h = document.getElementById(sh.getAttribute('aria-labelledby'));
  check('the headline fits the width', h.scrollWidth <= h.clientWidth + 1, { sw: h.scrollWidth, cw: h.clientWidth });
  const scv = sh.querySelector('canvas[role=button]');
  check('the live pattern is on screen when the sheet opens', R(scv).top < vh && R(scv).bottom > 0 && R(scv).height >= 240, { top: Math.round(R(scv).top), h: Math.round(R(scv).height) });
  const close = sh.querySelector('button[aria-label]');
  check('the close button is a 44px target and stays at the top while scrolling', R(close).height >= 44 && R(close).width >= 44);
  sh.scrollTo(0, 99999); await w(300);
  check('after scrolling to the end, close is still on screen', R(close).top >= 0 && R(close).bottom <= vh);
  const nameEl = () => sheet().querySelector('[aria-live] p:nth-of-type(2)');
  const n0 = nameEl().textContent;
  const another = [...sheet().querySelectorAll('button')].find((b) => !b.getAttribute('aria-label'));
  check('"Another pattern" is a 44px target', R(another).height >= 44, { h: Math.round(R(another).height) });
  another.click(); await w(300);
  check('"Another pattern" changes the pattern by name', nameEl().textContent !== n0, { before: n0, after: nameEl().textContent });
  check('the count goes up', /2/.test(sheet().querySelector('[data-hero-seen]').textContent), sheet().querySelector('[data-hero-seen]').textContent);
  sh.scrollTo(0, 0); await w(300);
  const n1 = nameEl().textContent; scv.click(); await w(300);
  check('clicking the live pattern changes it too', nameEl().textContent !== n1, { before: n1, after: nameEl().textContent });
  // every name and description fits
  let over = 0;
  for (let i = 0; i < 30; i++) { another.click(); await w(40); const el = nameEl(); over = Math.max(over, el.scrollWidth - el.clientWidth); }
  check('every pattern name fits (30 changes)', over <= 1, { overflowPx: over });
  // the numbers became visible as they were reached
  sh.scrollTo(0, 99999); await w(900);
  // (only what is on screen: a jump past a section leaves it waiting until it is scrolled to)
  const hidden = [...sh.querySelectorAll('[data-reveal]')].filter((el) => { const r = R(el); return r.bottom > 60 && r.top < vh; }).filter((el) => getComputedStyle(el).opacity !== '1');
  check('the sections on screen have risen into view', hidden.length === 0, { stillHidden: hidden.length });
  // Tab loop
  const items = [...sheet().querySelectorAll('button, canvas[tabindex="0"]')];
  items[items.length - 1].focus();
  sheet().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  check('Tab from the last control goes back to the first (focus stays in the sheet)', document.activeElement === items[0]);
  // close
  close.click(); await w(300);
  check('× closes the sheet', !sheet());
  check('the page scrolls again', getComputedStyle(document.documentElement).overflow !== 'hidden');
  check('focus returns to the ? button', document.activeElement === pill());
  pill().click(); await w(500);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await w(300);
  check('Esc closes the sheet', !sheet() && getComputedStyle(document.documentElement).overflow !== 'hidden');
  return { vw, vh, failed: report.filter((x) => !x.ok).length, report };
}
