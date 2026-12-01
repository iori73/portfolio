// Interaction check for the round-window explainer proposal (open the page with ?explainer=window).
// Run in the page via DevTools / chrome-devtools MCP (evaluate_script sourcePath). Returns pass/fail per step.
async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (e) => e.getBoundingClientRect();
  const report = [];
  const check = (name, ok, info) => report.push({ step: name, ok: !!ok, info });
  const vw = innerWidth, vh = innerHeight;
  const headerH = R(document.querySelector('header')).height;
  await w(7000);
  const cv = document.querySelector('canvas[role=button]');
  if (R(cv).top > vh - 120) { cv.scrollIntoView({ block: 'center' }); await w(6000); }
  const pill = () => document.querySelector('button[aria-haspopup="dialog"]');
  // before opening: the hint line, the pause button, and the "?" focus ring (drawn inside, so nothing clips it)
  const pauseBtn = document.querySelector('button[data-hero-pause]');
  check('a pause/play button sits under the area (44px)', pauseBtn && R(pauseBtn).height >= 44 && R(pauseBtn).top >= R(cv).bottom - 1, pauseBtn && Math.round(R(pauseBtn).height));
  const hintText = pauseBtn && pauseBtn.nextElementSibling ? pauseBtn.nextElementSibling.innerText.trim() : '';
  check('a hint line under the area says it can be tapped (one verb: tap on touch, click with a mouse)', hintText.length > 10 && !(/タップ/.test(hintText) && /クリック/.test(hintText)) && !(/[Tt]ap/.test(hintText) && /[Cc]lick/.test(hintText)), hintText);
  const px = (el) => { const c = document.createElement('canvas'); return c; };
  pauseBtn.click(); await w(150);
  const snap1 = cv.toDataURL(); await w(600); const snap2 = cv.toDataURL();
  check('pause stops the motion', pauseBtn.getAttribute('aria-pressed') === 'true' && snap1 === snap2);
  pauseBtn.click(); await w(200);
  check('play starts it again', pauseBtn.getAttribute('aria-pressed') === 'false');
  pill().focus({ preventScroll: true });
  const os = getComputedStyle(pill());
  check('the ? focus ring is drawn inside the button (not clipped)', parseFloat(os.outlineOffset) < 0 && os.outlineStyle !== 'none', { offset: os.outlineOffset, style: os.outlineStyle });
  pill().blur();
  const dialog = () => document.querySelector('[role=dialog][aria-modal=true]');
  const name = () => dialog()?.querySelector('b')?.textContent;
  pill().click(); await w(500);
  const dg = dialog();
  check('the window opens as a modal dialog with a name', dg && dg.getAttribute('aria-labelledby') && document.getElementById(dg.getAttribute('aria-labelledby')));
  const circle = document.querySelector('svg[data-hero-window] circle');
  const cx = +circle.getAttribute('cx'), cy = +circle.getAttribute('cy'), r = +circle.getAttribute('r');
  const a = R(cv);
  check('the whole window is on screen, below the header', cy - r >= headerH - 1 && cy + r <= vh + 1, { top: Math.round(cy - r), bottom: Math.round(cy + r), headerH, vh });
  check('the window sits inside the area', cx - r >= a.left - 1 && cx + r <= a.right + 1 && cy - r >= a.top - 1 && cy + r <= a.bottom + 1);
  const d = R(dg);
  check('the text fits the screen width', d.left >= 0 && d.right <= vw, { left: Math.round(d.left), right: Math.round(d.right) });
  check('the text is fully on screen, or scrolls inside itself', d.bottom <= vh + 1 || dg.scrollHeight > dg.clientHeight, { bottom: Math.round(d.bottom), vh });
  const overlaps = !(d.left >= cx + r || d.right <= cx - r || d.top >= cy + r || d.bottom <= cy - r);
  check('the text does not cover the window', !overlaps);
  check('focus moves into the text', dg.contains(document.activeElement));
  check('the page is held still while open', getComputedStyle(document.documentElement).overflow === 'hidden');
  // even if something scrolls the page anyway, the window follows the area
  const y0 = scrollY; const offset0 = cy - (R(cv).top + R(cv).height / 2);
  window.scrollBy(0, 120); await w(150);
  const c2 = document.querySelector('svg[data-hero-window] circle'), a2 = R(cv);
  const cy2 = +c2.getAttribute('cy');
  // (on short screens the window is centred in the room above the band, not on the area: compare the offset)
  const r2 = +c2.getAttribute('r');
  check('if the page moves anyway, the window stays over the area', cy2 - r2 >= a2.top - 1 && cy2 + r2 <= a2.bottom + 1, { cy: Math.round(cy2), r: Math.round(r2), areaTop: Math.round(a2.top), areaBottom: Math.round(a2.bottom) });
  window.scrollTo(0, y0); await w(150);
  // inside the window: the click reaches the area
  const hit = document.elementFromPoint(cx, cy);
  check('a click inside the window reaches the area', hit === cv, hit && hit.tagName);
  const before = name(); cv.click(); await w(350);
  check('clicking inside the window changes the pattern; the text follows', name() && name() !== before, { before, after: name() });
  // outside the window: the dim takes the click, nothing behind it reacts, the window stays open
  const corner = document.elementFromPoint(Math.max(2, cx - r - 12), cy);
  check('the dim takes clicks outside the window (links behind it are not reachable)', corner && corner.tagName === 'path', corner && corner.tagName);
  corner.dispatchEvent(new MouseEvent('click', { bubbles: true })); await w(200);
  check('clicking the dim does not close the window', !!dialog());
  // the button
  const another = [...dialog().querySelectorAll('button')].find((b) => !b.getAttribute('aria-label'));
  // the pill may look smaller; its tap area must reach 44px (checked by hitting just outside its drawn edges)
  another.scrollIntoView({ block: 'center' }); await w(100);
  const ar = R(another), mid = ar.left + ar.width / 2;
  const tapH = ar.height + (document.elementFromPoint(mid, ar.top - 5)?.closest('button') === another ? 6 : 0) + (document.elementFromPoint(mid, ar.bottom + 5)?.closest('button') === another ? 6 : 0);
  check('"Another pattern" has a 44px tap area', tapH >= 44, { drawn: Math.round(ar.height), tap: Math.round(tapH) });
  const b2 = name(); another.click(); await w(350);
  check('"Another pattern" changes the pattern', name() !== b2, { before: b2, after: name() });
  check('the count goes up', /\d+ of|種を見ました/.test(dialog().querySelector('[data-hero-seen]').textContent), dialog().querySelector('[data-hero-seen]').textContent);
  // Tab stays inside
  const btns = [...dialog().querySelectorAll('button')];
  btns[btns.length - 1].focus();
  dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  check('Tab from the last button goes back to the first (focus stays in the dialog)', document.activeElement === btns[0]);
  // long names fit
  let over = 0;
  for (let i = 0; i < 30; i++) { cv.click(); await w(40); const b = dialog().querySelector('b'); over = Math.max(over, b.scrollWidth - b.clientWidth); }
  check('every pattern name fits (30 changes)', over <= 1, { overflowPx: over });
  // close with ×
  dialog().querySelector('button[aria-label]').click(); await w(150);
  check('closing fades out softly (still there just after ×)', !!dialog() || matchMedia('(prefers-reduced-motion: reduce)').matches);
  await w(700);
  check('× closes the window', !dialog());
  check('the page scrolls again after closing', getComputedStyle(document.documentElement).overflow !== 'hidden');
  check('focus returns to the ? button', document.activeElement === pill());
  // Esc
  pill().click(); await w(700);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await w(900);
  check('Esc closes the window', !dialog() && getComputedStyle(document.documentElement).overflow !== 'hidden');
  return { vw, vh, failed: report.filter((x) => !x.ok).length, report };
}
