// 料理が鮭へ戻る場面の試作。スクロール位置 p(0〜1) だけで決まる / Study: dishes run back toward a fish. A pure function of p
// 形と形のあいだの点は補間しない。同じ切り身が並び直し、重なって体になる / No point is interpolated between shapes: the same slices are rearranged until they stack into a body
const REWIND = (() => {
  const N = 24, FLY = .15, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, part = (p, a, b) => clamp((p - a) / (b - a));
  // ---- 区切り。ここを変えると配分が変わる / the beats ----
  const B = { raw: [.0, .14], gather: [.14, .44], close: [.38, .47], skin: [.45, .55], frost: [.53, .62], back: [.56, .7], pen: [.69, .82], lose: [.83, .97], ring: [.88, 1] };
  const STILLS = [0, .14, .49, .68, .82, 1];   // 動きを減らす設定では、この6枚を順に見せる / with reduced motion, only these six stills
  const girth = (t) => (1 + .07 * Math.sin(Math.min(1, t * 1.9) * Math.PI)) * (1 - .7 * t ** 2.1);
  let K = null;
  function build(w, h, d) {
    const u = Math.min(w / 5.1, h / 4.9), V = [2.35 * u, -2.75 * u], O = [-1.12 * u, 1.18 * u], X = DISHES.BOX, raw = DISHES.image('raw', Math.min(420, u * d * 1.08));
    const sheet = (f, r = d) => { const o = document.createElement('canvas'); o.width = Math.ceil(5.4 * u * r); o.height = Math.ceil(5 * u * r); const g = o.getContext('2d', { willReadFrequently: true }); g.scale(r, r); g.translate(2.7 * u, 2.5 * u); f(g); return o; };
    const one = (g, x, y, s, fl) => g.drawImage(raw, 0, 0, raw.width, raw.height, x + X[0] * s, fl ? y - X[1] * s : y + X[1] * s, (X[2] - X[0]) * s, (fl ? -1 : 1) * (X[3] - X[1]) * s);
    const flip = (g, x, y, s, k) => { g.save(); g.translate(x, y); g.scale(s, s * k); g.drawImage(raw, X[0], X[1], X[2] - X[0], X[3] - X[1]); g.restore(); };
    // つながった体。同じ切り身を細かく重ねただけ / the joined body: the same slice, stacked finely
    const body = sheet((g) => {
      DISHES.borrow(g, 9, ({ R, many, pick, dry, curve, fill, inside, vein }) => { const e = [O[0] + V[0] * .97, O[1] + V[1] * .97], a = [V[0] / u * .2, V[1] / u * .2]; g.save(); g.translate(e[0], e[1] + u * .08); g.scale(u, u);
        const P = ([x, l]) => [x + a[0] * l, a[1] * l], tail = curve([[-.24, -.3], [-.34, .35], [-.66, 1.12], [-.7, 1.3], [-.3, 1.13], [.05, .98], [.42, 1.1], [.78, 1.24], [.74, 1.06], [.4, .35], [.28, -.3]].map(P)); fill(tail, '#6c7c80'); inside(tail, () => { many(60, () => { const x = R(-.6, .7); dry(...P([x, R(.1, 1.1)]), .3, .05, Math.atan2(a[1], a[0] + x * .25), pick(['#4b5b61', '#8d9c9d', '#a9b5b2', '#55666b']), .5); }); many(13, (i, k) => vein([P([mix(-.14, .16, k), .2]), P([mix(-.36, .42, k), .7]), P([mix(-.66, .74, k), 1.2])], .014, '#b9c3bf', .5)); }); g.restore(); });
      for (let i = 170; i >= 0; i--) { const t = i / 170, s = u * girth(t); one(g, O[0] + V[0] * t, O[1] + V[1] * t + s * .5, s, true); one(g, O[0] + V[0] * t, O[1] + V[1] * t, s, false); } });
    const cold = sheet((g) => { g.drawImage(body, -2.7 * u, -2.5 * u, 5.4 * u, 5 * u); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .46; g.fillStyle = '#eaf1f2'; g.fillRect(-3 * u, -3 * u, 6 * u, 6 * u); g.globalAlpha = 1; g.save(); g.scale(u, u); DISHES.borrow(g, 4, ({ R, many, dry, pick }) => many(330, () => dry(R(-2.3, 2.5), R(-2.4, 2.3), R(.15, .5), R(.05, .13), R(-1.1, -.6), pick(['#ffffff', '#f1f7f8', '#d8e5e8']), .42))); g.restore(); });
    // 真上から見た影。ぼかしは縮めて戻すだけなので、どのブラウザでも動く / a shadow from above; blur by shrinking and enlarging, so every browser can do it
    const S = 220, spindle = (() => { const o = document.createElement('canvas'); o.width = S * 2; o.height = S; const g = o.getContext('2d'); g.translate(S, S / 2); g.scale(S * .8, S * .8); DISHES.borrow(g, 3, ({ curve, fill, inside, many, dry, R }) => { const p = curve([[.98, .0], [.8, -.1], [.45, -.17], [.0, -.16], [-.45, -.08], [-.72, -.03], [-.98, -.035], [-.98, .035], [-.72, .03], [-.45, .08], [0, .16], [.45, .17], [.8, .1]]); fill(p, '#3f5558'); inside(p, () => many(16, () => dry(R(-.7, .7), R(-.03, .03), .5, .05, 0, '#2f4347', .5))); }); return o; })();
    const soft = [26, 15, 9, 6].map((m) => { const a = document.createElement('canvas'); a.width = m * 4; a.height = m * 2; const c = a.getContext('2d'); c.imageSmoothingQuality = 'high'; let s = spindle; for (let z = 220; z > m * 2; z /= 2) { const t = document.createElement('canvas'); t.width = z; t.height = z / 2; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, t.width, t.height); s = t; } c.drawImage(s, m * .5, m * .25, m * 3, m * 1.5); const b = document.createElement('canvas'); b.width = S * 2; b.height = S; const e = b.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(a, 0, 0, b.width, b.height); return b; });
    // 生簀のふち / the rim of the pen
    const RP = Math.min(w, h) * .405, rim = (() => { const o = document.createElement('canvas'); o.width = w * d; o.height = h * d; const g = o.getContext('2d', { willReadFrequently: true }); g.scale(d, d); g.translate(w / 2, h / 2); g.scale(RP, RP); DISHES.borrow(g, 21, ({ R, many, pick, dry, at, vein }) => {
      for (const [r, v, cols, n] of [[1, .05, ['#5d7274', '#4d6265', '#71868a'], 150], [1.075, .03, ['#7d9092', '#8fa1a2'], 130]]) many(n, (i) => { const a = i / n * 6.2832; at(Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2, () => dry(0, 0, .15, v, 0, pick(cols), .85, .5)); });
      many(40, (i) => { const a = i / 40 * 6.2832; at(Math.cos(a) * 1.037, Math.sin(a) * 1.037, a, () => vein([[-.045, 0], [0, .002], [.045, 0]], .016, '#4d6265', .9)); }); }); return DISHES.finish(o, 300 * d, .9); })();
    // 塗り替えの型紙。幅広の筆を5回、左から右へ。毛の筋ごとに先の進み方がちがう / repaint stencils: five strokes of a broad brush, left to right, each bristle a little ahead or behind
    const MW = 200, MH = 144, STEPS = 28, order = [2, 0, 3, 1, 4], lag = Array.from({ length: MH }, (_, y) => .05 * Math.sin(y * 1.9) + .05 * Math.sin(y * 4.7 + 1) + .04 * Math.sin(y * .63 + 2)), when = new Float32Array(MW * MH);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const yy = clamp(y + (x / MW - .5) * 14 + 3 * Math.sin(x * .05), 0, MH - 1), b = Math.min(4, Math.floor(yy / MH * 5)); when[y * MW + x] = .5 * x / MW + .42 * order[b] / 4 + lag[y] + .04; }
    const stencil = Array.from({ length: STEPS + 1 }, (_, n) => { const o = document.createElement('canvas'); o.width = MW; o.height = MH; const g = o.getContext('2d'), I = g.createImageData(MW, MH), t = n / STEPS * 1.22 - .1; for (let i = 0; i < when.length; i++) I.data[i * 4 + 3] = 255 * clamp((t - when[i]) / .05 + .5); g.putImageData(I, 0, 0); return o; });
    const pad = [0, 1].map(() => { const o = document.createElement('canvas'); o.width = Math.ceil(2.4 * u * d * .62); o.height = Math.ceil(1.72 * u * d * .62); return o; });
    // kだけ塗り替えた絵。fromは筆の通ったところから消え、toはそこに現れる / k of the way repainted: 'from' leaves where the brush has passed, 'to' appears there
    const kept = new Map(), small = (im) => { if (!im) return im; let o = kept.get(im); if (!o) { o = document.createElement('canvas'); o.width = pad[0].width; o.height = pad[0].height; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, o.width, o.height); kept.set(im, o); } return o; };   // 毎回縮め直さない / shrink each picture once
    const repaint = (from, to, k) => { from = small(from); to = small(to); const [a, b] = pad, A = a.getContext('2d'), B = b.getContext('2d'), m = small(stencil[Math.round(clamp(k) * STEPS)]), full = (c, im, op) => { c.globalCompositeOperation = op; c.drawImage(im, 0, 0, a.width, a.height); }; A.globalCompositeOperation = 'copy'; A.drawImage(from, 0, 0, a.width, a.height); full(A, m, 'destination-out'); if (to) { B.globalCompositeOperation = 'copy'; B.drawImage(to, 0, 0, b.width, b.height); full(B, m, 'destination-in'); full(A, b, 'lighter'); } return a; };
    return { w, h, d, u, V, O, flip, raw, repaint, body, cold, soft, RP, rim, ice: DISHES.ground(w, h, '#e3eae6', { a: .7, seedy: 2 }), water: DISHES.ground(w, h, '#a9c0bb', { a: 1.1, seedy: 4 }), paper: DISHES.ground(w, h, '#efe5cf', { a: .5, seedy: 5 }) };
  }
  // 席。近い順に48枚。まんなかの1枚が最後に着いて、頭のあった切り口になる / seats, nearest first; the very first slice arrives last and becomes the cut where the head was
  const SEATS = []; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) SEATS.push([i, j]); SEATS.sort((a, b) => Math.hypot(a[0], a[1] * .8) - Math.hypot(b[0], b[1] * .8) || a[1] - b[1] || a[0] - b[0]);
  // いくらは切り身から作られないので、並び直しに加わらない。尾に近い席のものから尾へ / roe never was a slice, so it takes no part; seats nearest the tail go to the tail
  let ROLE = null;
  function roles(deal) { const part = SEATS.map((s, n) => [s, n]).filter(([[i, j]]) => deal.get(`${i},${j}`)[0] !== 'ikura').slice(0, N * 2), to = new Map([[part[0][1], 0]]); const rest = part.slice(1).map(([s, n]) => [n, s[0] * .75 - s[1] * .62, s[0] * .62 + s[1] * .75]).sort((a, b) => a[1] - b[1]); to.set(rest[0][0], 1);
    // 6枚ずつ、体の左上にいるものを上の半身、右下にいるものを下の半身へ / in sixes: those above the body's line go to the upper side, those below it to the lower
    for (let k = 1; k < rest.length; k += 6) { const six = rest.slice(k, k + 6), c = six.length / 2, up = [...six].sort((a, b) => a[2] - b[2]).slice(0, c); [up, six.filter((v) => !up.includes(v))].forEach((side, low) => side.sort((a, b) => a[1] - b[1]).forEach(([n], j) => to.set(n, k + 1 + j * 2 + low))); } return to; }
  function draw(g, w, h, d, p, art, deal, T, font, ink, tilt, still) {
    if (!K || K.w !== w || K.h !== h) K = build(w, h, d); if (still) p = STILLS.filter((s) => s <= p + .04).at(-1) ?? 0;
    const { u, V, O, RP } = K, cx = w / 2, cy = h / 2, r = art.r, px = 2.3 * r, py = 1.64 * r, X = DISHES.BOX, q = (b) => part(p, ...B[b]), full = (im, a) => { if (a > 0) { g.globalAlpha = a; g.drawImage(im, 0, 0, w, h); g.globalAlpha = 1; } };
    g.drawImage(art.ground, 0, 0, w, h); full(K.ice, ease(q('frost')) * .9); full(K.water, ease(part(q('pen'), .35, 1)));
    const gone = ease(q('skin')), z = 1 / mix(1, 1 / .2, ease(q('back')));
    if (gone < 1) {
      // 席に残る料理。切り身に戻るものは戻り、いくらのように切り身でないものは消える / dishes turn back into slices; roe and other things that were never a slice leave
      const back = (n) => part(q('raw'), n / 81 * .5, n / 81 * .5 + .5);
      const P = SEATS.map(([i, j], n) => ({ i, j, n, x: cx + i * px, y: cy + r * .06 + j * py, a: i || j ? tilt * Math.sin(i * 12.9 + j * 78.2) : 0, key: deal.get(`${i},${j}`)[0] }));
      const off = (s) => s.x < -px * .6 || s.x > w + px * .6 || s.y < -py * .6 || s.y > h + py * .6, put = (im, s) => { g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.drawImage(im, X[0] * r, X[1] * r, (X[2] - X[0]) * r, (X[3] - X[1]) * r); g.restore(); };
      ROLE ||= roles(deal); const gap = (1 - ease(q('close'))) * .42 * u, G = q('gather');
      // まっすぐ飛ばず、頭の側へ回りこんで、体の軸に沿って重なる。だから、できた体の前を横切らない / not straight: each swings round to the head side and slides on along the body's axis, so none crosses what is already stacked
      const bow = (a, b, v, e, c) => (1 - e) * (1 - e) * a + 2 * e * (1 - e) * (b - v * c) + e * e * b, moved = []; for (const s of P) { const m = ROLE.get(s.n); if (m === undefined) { const k = part(q('raw'), .25 + s.n / 81 * .35, .65 + s.n / 81 * .35), im = art.lo[s.key]; if (k < 1 && im && !off(s)) put(k > 0 ? K.repaint(im, null, k) : im, s); continue; }
        // 一度に動くのは数枚だけ。尾から順に、上と下が交互に着く。大きくなるのは着く間ぎわ / only a few move at once, tail first, upper and lower in turn; they grow just before landing
        const low = m % 2 === 1, i = m >> 1, t = i / (N - 1), st = (N * 2 - 1 - m) / (N * 2 - 1) * (1 - FLY), e = ease(part(G, st, st + FLY)), z1 = u * girth(t), tx = cx + O[0] + V[0] * t, ty = cy + O[1] + V[1] * t + (low ? z1 * .5 + gap : 0), c = m ? .2 : .75; moved.push({ ...s, low, i, e, s: mix(r, z1, e * e), X: bow(s.x, tx, V[0], e, c), Y: bow(s.y, ty, V[1], e, c) + (m ? 2 * e * (1 - e) * (low ? .35 : -.35) * u : 0), A: s.a * (1 - e), F: low ? mix(1, -1, ease(part(e, .3, .56))) : 1 }); }
      const paint = (s) => { const k = back(s.n), im = art.lo[s.key]; if (k < 1 && s.key !== 'raw') { if (im && !off(s)) put(k > 0 ? K.repaint(im, K.raw, k) : im, s); return; } g.save(); g.translate(s.X, s.Y); g.rotate(s.A); K.flip(g, 0, 0, s.s, Math.abs(s.F) < .16 ? .16 : s.F); g.restore(); };
      // 奥から手前へ：待っている切り身、下の半身、上の半身 / back to front: those still waiting, the lower side, the upper side
      const on = (s) => s.e > .55; moved.filter((s) => !s.e).forEach(paint); moved.filter((s) => s.e && !on(s)).forEach(paint); for (const low of [true, false]) moved.filter((s) => on(s) && s.low === low).sort((a, b) => b.i - a.i).forEach(paint);
    }
    // つながった体、凍った体、遠ざかると何匹も / the joined body, frozen, then one of many
    const sh = ease(part(q('pen'), .45, 1)), melt = ease(part(q('pen'), 0, .5)), fz = ease(q('frost')), swim = 1, lose = q('lose');
    if (gone > 0) {
      const Gx = 4.7, Gy = 4.3, L = []; for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) L.push([i + (j % 2 ? .5 : 0), j]); L.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      L.forEach(([i, j], n) => { const x0 = cx + i * Gx * u * z, y0 = cy + j * Gy * u * z, W = 5.4 * u * z, H = 5 * u * z; if (n && z > .96) return;
        if (melt < 1 && x0 > -W && x0 < w + W && y0 > -H && y0 < h + H) { g.globalAlpha = gone * (1 - melt); if (fz < 1) g.drawImage(K.body, x0 - W / 2, y0 - H / 2, W, H); g.globalAlpha = (n ? 1 : fz) * (1 - melt); g.drawImage(K.cold, x0 - W / 2, y0 - H / 2, W, H); g.globalAlpha = 1; }
        if (sh > 0 && n < 16) {   // 影は生簀の中を回る。終わりに近いほど輪郭がなくなる / shadows circle the pen and lose their edges
          const ring = n < 7 ? .44 : .76, of = n < 7 ? n / 7 : (n - 7) / 9, a = of * 6.2832 + .35 + (p - .7) * 4.2 + .12 * Math.sin(n * 7.3), rr = RP * (ring + .05 * Math.sin(n * 5.1)), x1 = cx + Math.cos(a) * rr, y1 = cy + Math.sin(a) * rr, turn = a + Math.PI / 2 + .1 * Math.sin(n * 3.7), from = Math.atan2(-V[1], -V[0]), dA = ((turn - from + 9.4248) % 6.2832) - 3.1416, l = mix(3.3 * u * z, RP * .4, swim);
          const late = part(lose, (n * 7 % 19) / 19 * .45, (n * 7 % 19) / 19 * .45 + .55), lv = clamp(mix(.9, 3, late * 1.1), 0, 3), i0 = Math.floor(lv), f = lv - i0, al = sh * .62 * (1 - ease(part(late, .35, 1)));
          g.save(); g.translate(mix(x0, x1, swim), mix(y0, y1, swim)); g.rotate(from + dA * swim); const sc = l * (1 + late * .35); for (const [k, m] of [[i0, 1 - f], [i0 + 1, f]]) if (m > .01 && K.soft[k]) { g.globalAlpha = al * m; g.drawImage(K.soft[k], -sc * .62, -sc * .31, sc * 1.24, sc * .62); } g.restore(); g.globalAlpha = 1; } });
    }
    const ra = ease(part(q('pen'), .35, 1)) * (1 - ease(q('ring'))); if (ra > 0) { g.save(); g.globalAlpha = ra; g.drawImage(K.rim, 0, 0, w, h); g.restore(); }
    full(K.paper, ease(part(p, .86, 1)) * 1);
    // 名前。最後の絵には付かない / names; the last picture has none
    const tag = (s, a0, a1, b0, b1, y = h - 34) => { const a = ease(part(p, a0, a1)) * (1 - ease(part(p, b0, b1))); if (!a) return; g.globalAlpha = a; g.font = `14px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(s).width + 24; g.fillStyle = '#efe5cf'; g.beginPath(); g.roundRect(cx - tw / 2, y - 14, tw, 28, 14); g.fill(); g.fillStyle = ink; g.fillText(s, cx, y + 1); g.globalAlpha = 1; };
    tag(T('三枚におろす前', 'Before filleting'), .46, .5, .55, .58); tag(T('頭と内臓を取って冷凍した銀鮭', 'Frozen coho, head and guts removed'), .62, .66, .7, .73); tag(T('海の生簀', 'A sea pen'), .78, .81, .85, .88);
  }
  return { draw, prepare: (w, h, d) => { if (!K || K.w !== w || K.h !== h) K = build(w, h, d); }, reset: () => { K = null; } };
})();
