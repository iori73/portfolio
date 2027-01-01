// 川から沖までの断面。要因を、鮭の一生の中で働くとされる場所に置く。青を塗るのは調べた水温だけ。
// A cut from river to open sea. Each suspected cause sits where it is said to act. Only what was measured, surface temperature, gets blue.
// 縮尺は実際と違う。絵の大きさは要因の強さを表さない。 / Not to scale, and size says nothing about how strong a cause is.
// 筆は料理の絵（dishes.js）と同じもの。輪郭線なし、2〜4色、かすれと紙の目。 / The brushes are those of the food (dishes.js): no outlines, two to four tones, dry bristle and paper tooth.
const LIFE = (() => {
  const T = { far: '#e4d7b8', near: '#d9c9a3', bed: '#cfbd94', water: '#f4ecd8', ripple: '#e8dcc2', thing: '#9a8660', dark: '#75633f', fish: '#ad986e', light: '#d8c9a2', pale: '#f3e9d2' };
  const PAD = 12, outline = new Path2D(SALMON.outline);
  function build(w, h, d) {
    const u = Math.min(w, h * 1.05) / 100, U = Math.max(150, w * .36), W = w / U, H = h / U, q = u / U, sea = .43;   // U：筆の太さの基準 / the unit the brushes are sized by
    const layer = (seed, f) => { const o = document.createElement('canvas'); o.width = Math.ceil((w + PAD * 2) * d); o.height = Math.ceil((h + PAD * 2) * d); const g = o.getContext('2d', { willReadFrequently: true }); g.scale(d, d); g.translate(PAD, PAD); g.scale(U, U); g.lineCap = g.lineJoin = 'round'; DISHES.borrow(g, seed, (K) => f(g, K)); return DISHES.finish(o, 300 * d, .9); };
    const P = (Q) => Q.map(([x, y]) => [x * W, y * H]), down = (K, Q) => { const p = new Path2D(K.curve(P(Q), false)); p.lineTo(Q.at(-1)[0] * W, 1.2 * H); p.lineTo(-.2 * W, 1.2 * H); p.closePath(); return p; };
    const BED = [[-.1, .43], [.3, .435], [.35, .5], [.45, .56], [.56, .59], [.62, .72], [.67, .9], [.8, .965], [1.1, .985]];

    const base = () => layer(7, (g, K) => {
      const { R, pick, many, dry, fill, inside, vein, blob, at, edge } = K;
      // 塗っていない海 / water left unpainted
      const sheet = new Path2D(); sheet.rect(.3 * W, sea * H, .8 * W, .7 * H); fill(sheet, T.water);
      inside(sheet, () => { many(70, () => dry(R(.34, 1.02) * W, R(sea, .98) * H, R(.3, .7), R(.06, .14), R(-.05, .05), pick(['#fbf6ea', T.ripple, T.ripple]), .32, R(-.06, .06))); many(20, () => { const x = R(.45, 1) * W, y = R(sea + .11, .93) * H, l = R(.16, .34), f = R(0, 6); vein(Array.from({ length: 9 }, (_, i) => [x + l * i / 8, y + .006 * Math.sin(i * .8 + f)]), .008, T.ripple, .9); }); });
      // 山 / mountains
      const far = down(K, [[-.1, .3], [-.02, .22], [.055, .135], [.1, .17], [.15, .235], [.2, .2], [.25, .265], [.32, .37], [.4, .46]]); fill(far, T.far);
      inside(far, () => { many(44, () => { const x = R(-.02, .36); dry(x * W, R(.15, .45) * H, R(.14, .34), R(.05, .1), x < .055 || (x > .15 && x < .2) ? -.75 : .7, pick([T.near, '#efe5cb', '#eee3c8', T.near]), .34); }); });
      const bed = down(K, BED), land = K.curve(P([[-.1, .4], [0, .35], [.07, .3], [.13, .335], [.2, .36], [.27, .39], [.345, sea + .004], [.37, .5], [.2, .58], [.02, .66], [-.1, .68]])); fill(bed, T.bed); fill(land, T.near);
      inside(bed, () => { many(120, () => { const x = R(-.05, 1.05), y = R(.46, 1.02); dry(x * W, y * H, R(.22, .55), R(.06, .15), x > .55 && x < .7 ? 1 : R(.02, .32), pick([T.near, T.near, '#c3b086', '#dccdaa']), .3); });
        many(130, () => { const a = R(0, 1); at(R(-.02, 1) * W, R(.6, 1) * H, R(0, 3), () => fill(blob(R(.006, .014), R(.004, .009), .4, 7), pick(['#bba67a', '#e3d6b5']), .7)); }); });
      edge(bed, -.012, .016, '#e0d2af', .8);
      inside(land, () => many(60, () => dry(R(-.05, .36) * W, R(.31, .62) * H, R(.18, .4), R(.05, .11), R(.15, .5), pick(['#e5d8b7', '#cdbb90', T.far]), .34)));
      // 川。山あいは細く、河口で広がる / the river, narrow in the hills, wide at the mouth
      const c = [[.105, .195, .003], [.12, .235, .005], [.095, .275, .007], [.13, .315, .01], [.19, .345, .013], [.2, .375, .016], [.27, .4, .018], [.36, .434, .012]], L = [], Q = []; c.forEach(([x, y, e]) => { L.push([x - e * .5, y + e * .8]); Q.push([x + e * .5, y - e * .8]); }); const river = K.curve(P(L.concat(Q.reverse()))); fill(river, T.water); inside(river, () => many(16, () => dry(R(.1, .34) * W, R(.25, .43) * H, .14, .03, .3, pick(['#fffaf0', T.ripple]), .6)));
      // 木 / trees
      for (const [x, y, s] of [[.03, .305, 1], [.052, .292, 1.25], [.135, .405, 1.15], [.16, .42, .9], [-.005, .33, 1.2], [.02, .37, 1.3], [.055, .36, 1.1]]) at(x * W, y * H, 0, () => { const z = q * 1.9 * s; vein([[0, 0], [0, z * .6], [0, z * 1.5]], z * .28, T.thing, .9); const p = K.curve([[0, -z * 1.7], [z * .55, -z * .7], [z * .72, z * .35], [0, z * .7], [-z * .72, z * .35], [-z * .55, -z * .7]]); fill(p, '#bfae82'); inside(p, () => many(7, () => dry(R(-.5, .5) * z, R(-1.2, .5) * z, z * .9, z * .3, 1.2, pick(['#a8956a', '#d2c397']), .6))); });
      // 海底の石とアマモ / stones and eelgrass
      for (const [x, y, s] of [[.47, .572, 1], [.5, .583, .7], [.72, .935, 1.1], [.765, .952, .7], [.94, .975, 1.2]]) at(x * W, y * H, 0, () => { const z = q * 2.2 * s, p = blob(z, z * .6, .14, 11); fill(p, '#b5a176'); inside(p, () => many(6, () => dry(R(-.6, .6) * z, R(-.5, .1) * z, z, z * .3, -.1, '#cfbf96', .6))); });
      for (const [x, y] of [[.405, .532], [.425, .545], [.535, .588]]) many(6, (i) => { const b = R(-.5, .5), l = q * R(4, 6.5), x0 = x * W + (i - 2.5) * q * .55; vein([[x0, y * H], [x0 + b * l * .15, y * H - l * .4], [x0 + b * l * .45, y * H - l * .75], [x0 + b * l, y * H - l]], q * .6, pick(['#b39f72', '#c4b287', '#a08d62']), .95); });
    });

    // 塗った海面。青はここだけ。この作品の調べたもの / the painted surface: the only blue, the one thing this piece measured
    const x0 = .56, paint = () => layer(11, (g, K) => {
      const { R, pick, many, dry, fill, inside, vein } = K, top = sea * H, t = .088 * H, x = x0 * W, end = 1.08 * W, n = 9, top1 = [], low = [];
      many(n, (i, k) => top1.push([x + .09 + (end - x - .09) * k, top + t * (.02 + .045 * Math.sin(i * 1.9 + .6))])); many(n, (i, k) => low.push([end - (end - x - .2) * k, top + t * (1 + .07 * Math.sin(i * 2.3) + .04 * Math.sin(i * 5.1))]));
      const p = K.curve([[x + .03, top + t * .34], [x + .055, top + t * .12], ...top1, ...low, [x + .15, top + t * .97], [x + .1, top + t * .8], [x + .05, top + t * .6]]);
      fill(p, C.north);
      inside(p, () => { const rows = (m, cols, a, lo, hi) => many(m, () => dry(R(x, end), top + t * R(lo, hi), R(.22, .5), t * R(.16, .34), R(-.035, .035), pick(cols), a, R(-.12, .12)));
        rows(34, ['#2a659f', '#2f6ca6'], .5, .0, .75); rows(20, ['#174577', '#1a4a80'], .5, .55, 1.05); rows(20, ['#3f80b4', '#4a8bbd'], .42, .06, .6);
        // さざ波 / ripples
        many(17, (i) => { const a = R(x + .12, end - .2), y = top + t * (.12 + .72 * ((i * .37) % 1)), l = R(.14, .42), f = R(0, 6); vein(Array.from({ length: 11 }, (_, k) => [a + l * k / 10, y + t * .022 * Math.sin(k * .7 + f) + t * .01 * Math.sin(k * 1.7)]), t * R(.03, .06), pick(['#8fbcd9', '#a9cde2', '#6fa5cb']), R(.5, .85), .3); }); });
      // 筆を下ろしたところのかすれ / the dry start of the stroke
      const fine = (a, b, l, v, rot, c, al) => K.at(a, b, rot, () => dry(0, 0, l / .38, v / .38, 0, c, al), .38);   // 細い毛先 / finer bristles
      many(9, (i, k) => fine(x + .1 - .05 * Math.sin(Math.PI * (.15 + k * .8)) + R(-.02, .02), top + t * (.14 + .68 * k), R(.14, .24), t * .2, R(-.05, .05), pick([C.north, C.north, '#2a659f']), .9));
      many(10, () => fine(R(x + .25, end), top + t * R(.97, 1.06), R(.14, .3), t * .1, R(-.02, .02), C.north, .6));
    });

    const fry = (g, K, x, y, len, rot, c = T.thing) => K.at(x, y, rot, () => { const { fill, inside, curve, oval, vein } = K;   // 稚魚：丸い頭、大きな目、体の横の斑 / fry: round head, big eye, bars along the side
      fill(curve([[.26, .0], [.52, -.15], [.54, .15]].map(([a, b]) => [-a - .02, b])), c); fill(curve([[.06, -.12], [-.03, -.24], [-.1, -.1]]), c); const p = curve([[.5, .01], [.42, -.1], [.2, -.155], [-.08, -.125], [-.34, -.045], [-.36, .04], [-.1, .115], [.18, .135], [.42, .09]]); fill(p, c);
      inside(p, () => { fill(curve([[.5, .05], [.2, .035], [-.1, .03], [-.4, .01], [-.4, .2], [.1, .25], [.5, .2]]), T.light); for (let i = 0; i < 5; i++) vein([[.2 - i * .11, -.1], [.195 - i * .11, -.03], [.2 - i * .11, .03]], .045, T.dark, .55); }); fill(oval(.05, .05, .35, -.025), T.pale); fill(oval(.03, .03, .355, -.025), '#4b3f28'); }, len);

    // ふ化場と、川へ放した稚魚 / a hatchery and the fry it releases
    const hatch = () => layer(5, (g, K) => { const { R, many, dry, fill, inside, curve, pick } = K;
      K.at(.205 * W, .325 * H, 0, () => { const box = (a, b, c, e, j = .12) => curve([[a + j, b], [(a + c) / 2, b - .05], [c - j, b], [c, b + j], [c + .03, (b + e) / 2], [c, e - j], [c - j, e], [(a + c) / 2, e + .04], [a + j, e], [a, e - j], [a - .03, (b + e) / 2], [a, b + j]]);
        const yard = curve([[-5, 2.6], [0, 1.1], [7, .9], [13, 1.3], [17.5, 4.2], [12, 5], [4, 4.2], [-2, 3.6]]); fill(yard, '#cbbb90'); inside(yard, () => many(12, () => dry(R(-4, 17), R(1, 5), 5, 1, .15, pick(['#d9caa1', '#bba97c']), .5))); const wall = box(.8, -4.3, 12.8, 2), roof = curve([[-.2, -3.9], [1, -5.4], [2.3, -6.7], [6.8, -6.85], [11.3, -6.7], [12.6, -5.4], [13.8, -3.9], [10, -3.7], [6.8, -3.75], [3, -3.7]]); fill(wall, '#c7b688'); inside(wall, () => many(12, () => dry(R(1, 12), R(-4, 2), 4, 1.1, R(-.1, .1), pick(['#d9caa1', '#b5a275']), .5))); fill(roof, T.thing); inside(roof, () => many(14, () => dry(R(0, 13), R(-6.6, -4), 3.4, .9, -.05, pick(['#ae9a72', '#857249']), .5))); many(4, (i) => { const p = box(2 + i * 2.75, -2.7, 3.6 + i * 2.75, -1, .2); fill(p, T.pale); }); }, q * .6);
      for (const [a, b, r] of [[.198, .371, .6], [.231, .387, .3], [.27, .399, .25], [.313, .417, .3]]) fry(g, K, a * W, b * H, q * 3, r);
    });
    // 沿岸で育つ稚魚 / fry growing along the coast
    const coast = () => layer(23, (g, K) => { const { R } = K, at = []; for (let i = 0; i < 500 && at.length < 17; i++) { const x = R(.39, .54), y = R(sea + .022, sea + .03 + (x - .34) * .48); if (at.every(([a, b]) => Math.abs(a - x) * w > u * 4.4 || Math.abs(b - y) * h > u * 2.1)) at.push([x, y]); }
      at.forEach(([x, y], i) => fry(g, K, x * W, y * H, q * R(3.6, 4.5), .12 + R(-.16, .16), i % 3 ? T.thing : '#ab9770')); });
    // 沖のシロザケと餌の小さな生きもの / a chum in the open sea and the small animals it eats
    const food = () => layer(31, (g, K) => { const { R, pick, many, dry, fill, inside, vein, curve, oval } = K;
      const len = Math.min(.27 * W, q * 28);
      K.at(.855 * W, .665 * H, .04, () => { const S = (x, y) => [x / 2000 - .5, y / 2000], body = new Path2D(); body.addPath(outline, new DOMMatrix().translate(-.5, 0).scale(1 / 2000)); fill(body, T.fish);
        inside(body, () => { const k = (n, x, y, l, v, c, a, r = 0) => many(n, () => dry(...S(R(...x), R(...y)), l, v, r, pick(c), a));
          // 背は濃く、腹は淡く。境は筆でなじませる / dark back, pale belly, the two worked together with the brush
          const belly = curve([S(0, 120), S(300, 60), S(700, 75), S(1200, 62), S(1650, 25), S(1700, 300), S(900, 420), S(0, 330)]); fill(belly, T.light, .9); k(26, [150, 1650], [30, 110], .16, .03, [T.light, T.fish], .6); k(40, [60, 1700], [-210, -70], .2, .035, [T.thing, T.dark, T.thing], .42, .02); k(18, [200, 1500], [90, 190], .18, .03, ['#eee2c4', '#e5d8b6'], .55);
          // ひれと尾の筋 / rays in tail and fins
          many(11, (i, z) => vein([S(1760, -20 + 40 * z), S(1880, -95 + 190 * z), S(2010, -200 + 400 * z)], .005, T.dark, .4));
          // うろこは光の当たるところだけ / scales only where the light finds them
          g.lineCap = 'round'; many(120, () => { const x = R(420, 1620), y = R(-110, 70); g.globalAlpha = R(.25, .6); g.strokeStyle = pick([T.pale, T.light, T.dark]); g.lineWidth = .0022; g.beginPath(); g.arc(...S(x, y), .0085, -1.1, 1.1); g.stroke(); }); g.globalAlpha = 1;
          // えらぶた、口 / gill cover, mouth
          vein([S(345, -135), S(395, -60), S(400, 30), S(350, 125)], .012, T.dark, .55); vein([S(330, -120), S(378, -55), S(382, 25), S(335, 112)], .007, T.pale, .8); vein([S(0, 38), S(90, 50), S(175, 75)], .006, T.dark, .7); fill(curve([S(430, 75), S(520, 90), S(620, 165), S(560, 175), S(450, 125)]), T.thing, .85); });
        fill(oval(.0135, .0135, ...S(...SALMON.eye)), T.pale); fill(oval(.008, .008, ...S(...SALMON.eye)), '#4b3f28'); }, len);
      // オキアミ：節のある曲がった体、黒い目、短い足 / krill: a bent, jointed body, a dark eye, short legs
      const at = []; for (let i = 0; i < 900 && at.length < 13; i++) { const a = R(0, 6.3), k = Math.sqrt(K.rnd()), x = .668 * W + Math.cos(a) * k * q * 5.8, y = .655 * H + Math.sin(a) * k * q * 7; if (at.every(([m, n]) => Math.hypot(m - x, n - y) > q * 2.9)) at.push([x, y]); }
      for (const [x, y] of at) K.at(x, y, R(-.5, .5), () => { const p = curve([[1.15, -.12], [.75, -.42], [.1, -.5], [-.5, -.28], [-1, .22], [-1.3, .62], [-.95, .5], [-.5, .2], [.1, .12], [.7, .16]]); many(5, (i) => vein([[.6 - i * .26, .05], [.5 - i * .26, .3], [.58 - i * .26, .5]], .075, T.thing, .9)); vein([[1, -.2], [1.5, -.38], [2, -.25]], .05, T.thing, .9); vein([[1, -.12], [1.45, -.1], [1.85, .1]], .045, T.thing, .8);
        fill(p, T.thing); inside(p, () => { many(5, (i) => vein([[.42 - i * .3, -.6], [.34 - i * .3, -.15], [.4 - i * .3, .3]], .06, T.light, .85)); vein([[.95, -.3], [.3, -.38], [-.4, -.22]], .07, T.light, .5); }); fill(oval(.1, .1, .93, -.17), '#4b3f28'); }, q * R(.95, 1.15)); });

    const make = { base, paint, hatch, coast, food }, made = {};
    return { x0, get: (k) => (made[k] ||= make[k]()), next: () => { const k = Object.keys(make).find((z) => !made[z]); if (k) made[k] = make[k](); return !!k; } };   // 1層ずつ、手のあいた時に描く / one layer at a time, in idle moments
  }
  return { build, PAD };
})();
