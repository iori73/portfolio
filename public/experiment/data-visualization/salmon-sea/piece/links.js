// 最後のページの絵。リンクの先にあるものを1つずつ、料理と同じ筆で描き、始まりと同じ食卓に置く。
// Pictures for the closing page: one thing behind each link, painted with the food's brushes and set on the table the piece opened on.
// 輪郭線なし、2〜4色。単位は「絵の幅の半分＝1.2」。 / No outlines, two to four tones. Half a picture's width is 1.2 units.
const LINKS = (() => {
  const S = { navy: '#1d4a80', deep: '#173b69', blue: '#3a76a6', pale: '#86b6d6', cream: '#fbf3e2', paper: '#f1e6cf', shade: '#dccdae', coral: '#ee7a50', roe: '#f2854f', roeD: '#d95a30', roeL: '#ffb78c', back: '#46606c', side: '#a9bcc0', belly: '#eef0ea', steel: '#b9c4c6', steelD: '#8b9a9f', wood: '#b98d5c', woodD: '#946a3f', yellow: '#f0bd4c' };
  const outline = new Path2D(SALMON.outline), rays = new Path2D(SALMON.rays);
  let K, g;
  // はさみで切ったような辺：角は少し丸く、辺はわずかにゆれる / hand-cut edges: soft corners, sides not quite straight
  const cut = (P, r = .05, j = .006) => { const Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(.3, r / n); for (const t of [k, k * 1.6, .5, 1 - k * 1.6, 1 - k]) Q.push([a[0] + (b[0] - a[0]) * t + K.R(-j, j), a[1] + (b[1] - a[1]) * t + K.R(-j, j)]); }); return K.curve(Q); };
  const box = (x, y, w, h, r, j) => cut([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, j);
  const coat = (p, c, l, d, B, n = 26, rot = -.15, a = .32) => { K.fill(p, c); K.inside(p, () => K.wash(B, [l, l, d], n, .5, .11, rot, a)); };
  const line = (P, w, c, a = 1) => K.vein(P, w, c, a);
  // 海面。この作品で調べた水温と同じ青 / the sea surface, in the blue that stands for the measured temperature
  const sea = (x0, x1, y, h) => { const { R, pick, many, dry, inside, vein } = K, n = 9, a = [], b = []; many(n, (i, k) => { a.push([x0 + .07 + (x1 - x0 - .14) * k, y + .018 * Math.sin(i * 1.9)]); b.push([x1 - .12 - (x1 - x0 - .26) * k, y + h * (1 + .06 * Math.sin(i * 2.3))]); });
    const p = K.curve([[x0, y + h * .45], ...a, [x1, y + h * .5], ...b]); K.fill(p, S.navy); inside(p, () => { many(34, () => dry(R(x0, x1), y + h * R(0, 1), R(.3, .7), h * .22, R(-.04, .04), pick(['#2a659f', '#2f6ca6', S.deep]), .5)); many(13, (i) => { const u = R(x0 + .1, x1 - .5), v = y + h * (.14 + .72 * ((i * .37) % 1)), l = R(.18, .42), f = R(0, 6); vein(Array.from({ length: 9 }, (_, k) => [u + l * k / 8, v + .012 * Math.sin(k * .8 + f)]), .018, pick(['#8fbcd9', '#a9cde2', '#6fa5cb']), .8); }); });
    many(8, (i, k) => dry(x0 + .03, y + h * (.15 + .7 * k), .22, h * .14, 0, S.navy, .7)); many(8, (i, k) => dry(x1 - .03, y + h * (.15 + .7 * k), .22, h * .14, 0, S.navy, .7)); };

  // 海にいるころのシロザケ。輪郭は1889年の図譜から / a chum salmon at sea; outline traced from an 1889 plate
  const fish = (len) => { const { R, pick, many, dry, fill, inside, oval } = K, p = new Path2D(), m = new DOMMatrix().scale(len / 2000).translate(-1000, 0), q = (x, y) => [(x - 1000) * len / 2000, y * len / 2000]; p.addPath(outline, m); fill(p, '#71858c');
    const body = K.curve([[0, 38], [30, -40], [180, -112], [420, -180], [690, -203], [1080, -178], [1400, -118], [1690, -76], [1765, -40], [1765, 40], [1690, 76], [1500, 92], [1270, 188], [1000, 242], [690, 240], [400, 196], [235, 150], [80, 92]].map(([x, y]) => q(x, y)));
    fill(body, S.side); inside(body, () => { const low = K.curve([[-20, 60], [300, 40], [700, 60], [1100, 50], [1500, 34], [1800, 30], [1800, 320], [700, 340], [-20, 260]].map(([x, y]) => q(x, y))), top = K.curve([[-40, -4], [200, -44], [520, -92], [900, -98], [1300, -66], [1800, -26], [1800, -320], [700, -340], [-40, -220]].map(([x, y]) => q(x, y))); fill(low, S.belly); fill(top, S.back);
      many(60, () => { const x = R(200, 1750), y = R(-120, -40) * (1 - Math.max(0, x - 900) / 1300); dry(...q(x, y), R(.18, .4), .05, .03, pick([S.back, '#5d7780', S.side]), .4); }); many(50, () => { const x = R(250, 1700); dry(...q(x, R(20, 110) * (1 - Math.max(0, x - 900) / 1300)), R(.15, .34), .05, 0, pick([S.side, S.belly, '#c7d3d3']), .45); });
      // うろこは列をずらし、尾へ向かって細かく / scales in offset rows, finer towards the tail
      for (let r = -3; r < 5; r++) for (let x = 440; x < 1640; x += 44) { if (K.rnd() < .35) continue; const z = 1 - Math.max(0, x - 800) / 1500, [a, b] = q(x + (r & 1) * 22, (r * 30 - 8) * z); K.at(a, b, 0, () => { g.strokeStyle = r < -1 ? '#7d959c' : '#8fa4a8'; g.globalAlpha = R(.25, .6); g.lineWidth = .006; g.beginPath(); g.arc(0, 0, .016 * z * len / 2, 1.9, 4.4); g.stroke(); }); } });
    const fin = new Path2D(); fin.addPath(rays, m); g.save(); g.strokeStyle = '#4c626b'; g.globalAlpha = .5; g.lineWidth = .008; g.stroke(fin); g.restore();
    line([[372, -66], [400, 8], [424, 68], [404, 116]].map(([x, y]) => q(x, y)), .022, '#5d747c'); line([[22, 2], [90, 34], [170, 82]].map(([x, y]) => q(x, y)), .014, '#5d747c'); const fp = K.curve([[420, 96], [520, 88], [632, 94], [560, 168], [460, 190]].map(([x, y]) => q(x, y))); fill(fp, '#8c9fa4');
    const e = q(146, -8); fill(oval(.033 * len / 2, .033 * len / 2, ...e), '#f0d9a0'); fill(oval(.021 * len / 2, .021 * len / 2, ...e), '#1b262c'); };

  const shade = (l) => { const p = new Path2D(); p.addPath(outline, new DOMMatrix().scale(l / 2000).translate(-1000, 0)); K.fill(p, '#0f2d54'); };   // 水の中の影 / a shape under water
  const D = {
    // 開いた本。左に鮭の図、右に文字の行 / an open book
    book() { const { R, many, fill, inside, edge } = K; K.at(-.08, .02, -.06, () => { fill(cut([[-1.06, -.5], [0, -.47], [1.06, -.5], [1.08, .56], [0, .6], [-1.08, .56]], .06), S.coral);
      for (const s of [-1, 1]) { const p = K.curve([[0, -.46], [s * .12, -.55], [s * .4, -.585], [s * .75, -.56], [s * .985, -.54], [s * 1, -.5], [s * 1.005, 0], [s * 1, .47], [s * .97, .5], [s * .72, .485], [s * .4, .46], [s * .12, .5], [0, .57]]); coat(p, s < 0 ? '#fbf4e4' : '#f7ecd6', '#fffaf0', '#eadcc0', [-1, -.6, 1, .6], 30, .02, .35); edge(p, s * -.02, -.02, '#e2d3b3', .7); inside(p, () => many(5, (i) => K.dry(s * (.02 + i * .014), 0, 1.3, .05, 1.57, '#cdbb96', .3))); }
      K.at(-.52, -.12, -.03, () => fish(.78)); many(3, (i) => line([[-.82, .18 + i * .09], [-.5, .175 + i * .09], [-.24 - (i === 2 ? .2 : 0), .185 + i * .09]], .02, '#a99a7c', .85));
      many(9, (i) => line([[.18, -.4 + i * .098], [.5, -.415 + i * .098], [.86 - (i === 4 || i === 8 ? .34 : R(0, .03)), -.4 + i * .098]], .02, '#a99a7c', .85));
      fill(cut([[.3, .44], [.37, .44], [.375, .76], [.335, .71], [.295, .76]], .015), S.navy); }); },
    // 海面に浮かぶ観測ブイ / a moored buoy
    buoy() { const { fill, inside, edge, oval, at, many } = K; at(-.12, .18, -.07, () => { for (const [a, b] of [[-.27, -.07], [.27, .07], [0, 0]]) line([[a, .02], [(a + b) / 2, -.3], [b, -.62]], .05, S.cream, 1); line([[-.2, -.16], [0, -.17], [.2, -.16]], .035, S.cream); line([[-.13, -.38], [.13, -.38]], .03, S.cream);
        fill(box(-.13, -.68, .26, .08, .02), S.steelD); line([[0, -.62], [0, -.8]], .03, '#5f7076'); fill(oval(.045, .05, 0, -.73), S.coral); line([[-.1, -.69], [-.1, -.83]], .018, '#5f7076'); for (const [x, y] of [[-.15, -.835], [-.05, -.835]]) fill(oval(.026, .022, x, y), '#5f7076'); at(.17, -.48, .35, () => { const p = box(-.1, -.09, .2, .18, .02); fill(p, S.deep); line([[-.09, 0], [.09, 0]], .01, S.pale); line([[0, -.08], [0, .08]], .01, S.pale); });
        const p = K.curve([[-.5, -.02], [-.4, -.07], [0, -.09], [.4, -.07], [.5, -.02], [.47, .16], [.34, .32], [0, .37], [-.34, .32], [-.47, .16]]); coat(p, S.yellow, '#f9d47c', '#d99b2c', [-.5, -.1, .5, .4], 26, .05, .4); edge(p, -.05, -.04, '#d99b2c', .8); inside(p, () => fill(box(-.6, .1, 1.2, .07, .02), S.cream, .95)); });
      sea(-1.14, 1.0, .33, .4); many(5, (i) => line([[-.66 + i * .22, .345 + .012 * Math.sin(i * 2)], [-.55 + i * .22, .33], [-.44 + i * .22, .347]], .028, '#cfe3ee', .9)); },
    // 液浸標本：びんの中の魚と札 / a fish kept in spirit, with its label
    jar() { const { fill, inside, edge, oval, at, many } = K; at(-.5, .02, 0, () => { const p = K.curve([[-.3, -.5], [-.44, -.42], [-.5, -.28], [-.505, .2], [-.49, .6], [-.42, .68], [0, .7], [.42, .68], [.49, .6], [.505, .2], [.5, -.28], [.44, -.42], [.3, -.5]]); fill(p, '#e6eeea'); inside(p, () => { fill(box(-.6, -.32, 1.2, 1.2, .02), '#f0e1b4'); K.wash([-.5, -.3, .5, .7], ['#f7edca', '#f7edca', '#e4cf95'], 30, .5, .12, 1.4, .4); });
        at(.02, .16, -1.42, () => fish(.86)); inside(p, () => { line([[-.42, -.3], [-.43, .1], [-.41, .5]], .035, '#fffdf4', .8); }); edge(p, -.025, 0, '#cdd8cf', .7); const l = cut([[-.34, -.68], [.34, -.68], [.345, -.47], [-.345, -.47]], .05); coat(l, S.deep, '#25588f', '#122f55', [-.4, -.7, .4, -.45], 10, 0, .4); });
      at(.5, .5, .1, () => { const t = cut([[-.3, -.17], [.34, -.17], [.34, .17], [-.3, .17], [-.4, 0]], .03); fill(t, S.cream); edge(t, -.012, -.02, S.shade, .8); fill(oval(.026, .026, -.29, 0), S.steelD); many(3, (i) => line([[-.2, -.085 + i * .085], [.05, -.09 + i * .085], [.26 - (i === 2 ? .16 : 0), -.085 + i * .085]], .018, '#a99a7c', .9)); }); line([[.22, .47], [.12, .38], [.06, .5]], .014, S.steelD); },
    chum() { K.at(.0, .02, -.05, () => fish(2.26)); },
    // 川岸から鮭を数える見張り台 / a tower on a river bank for counting salmon
    tower() { const { R, many, fill, edge, at } = K;
      const bank = K.curve([[-1.16, .46], [-.9, .33], [-.4, .29], [.1, .33], [.34, .46], [.2, .6], [-.3, .66], [-1, .62]]); coat(bank, '#8fa27c', '#a9b98f', '#71866a', [-1.2, .2, .5, .7], 30, .05, .4); sea(-1.02, 1.16, .44, .36);
      at(-.45, 0, 0, () => { for (const [a, b] of [[-.42, -.28], [.42, .28]]) line([[a, .42], [(a + b) / 2, .1], [b, -.22]], .06, S.wood); for (const [a, b] of [[-.25, -.17], [.26, .18]]) line([[a, .34], [(a + b) / 2, .05], [b, -.22]], .04, S.woodD); line([[-.36, .16], [0, .15], [.36, .16]], .04, S.wood); line([[-.35, .14], [0, -.03], [.28, -.18]], .028, S.woodD);
        line([[.58, .4], [.49, .08], [.4, -.24]], .026, S.woodD); line([[.71, .4], [.6, .08], [.5, -.24]], .026, S.woodD); many(6, (i) => line([[.575 - i * .03, .32 - i * .1], [.685 - i * .034, .32 - i * .1]], .02, S.woodD));
        const d = box(-.48, -.3, 1.02, .09, .025); coat(d, S.wood, '#cfa675', S.woodD, [-.5, -.3, .5, -.2], 8, 0, .4);
        fill(K.curve([[-.03, -.3], [-.06, -.48], [-.02, -.6], [.08, -.63], [.16, -.57], [.17, -.44], [.15, -.3]]), S.coral); at(.09, -.69, 0, () => { fill(K.blob(.064, .072, .03, 14), '#e3b48d'); fill(K.curve([[-.08, -.01], [-.065, -.08], [.0, -.105], [.07, -.08], [.08, -.025], [.14, 0], [.08, .0]]), S.deep); }); line([[.04, -.53], [.15, -.47], [.2, -.6]], .05, '#d95a30'); fill(box(.15, -.69, .1, .05, .015), '#22313a');
        for (const x of [-.45, -.15, .5]) line([[x, -.28], [x, -.49]], .026, S.wood); line([[-.46, -.48], [0, -.49], [.52, -.48]], .03, S.wood); });
      for (const [x, y, l, r] of [[-.35, .6, .36, .05], [.18, .68, .4, -.04], [.68, .58, .36, .04]]) at(x, y, r, () => shade(l)); },
    // 山から海へ続く川をさかのぼる鮭 / salmon going up a river, from the sea towards the hills
    river() { const { R, pick, many, dry, fill, inside, curve, edge, at } = K;
      const land = (P, c, l, d, rot) => coat(curve(P), c, l, d, [-1.2, -.9, 1.2, .8], 60, rot, .32);
      land([[-1.12, .1], [-1.02, -.25], [-.72, -.62], [-.52, -.74], [-.3, -.56], [-.06, -.36], [.18, -.58], [.34, -.64], [.56, -.42], [.9, -.1], [.94, .15], [0, .25]], '#8ba3a8', '#a3b7ba', '#748f96', .6);
      for (const [x, y] of [[-.53, -.68], [.33, -.59]]) fill(curve([[x - .13, y + .15], [x - .02, y - .05], [x + .03, y - .05], [x + .14, y + .12], [x + .06, y + .09], [x + .01, y + .16], [x - .05, y + .09]]), S.cream);
      land([[-1.16, .5], [-1.14, .05], [-.8, -.16], [-.3, -.1], [.1, -.2], [.6, -.1], [.98, .1], [1.0, .4], [.5, .6], [-.5, .66]], '#8fa27c', '#a9b98f', '#71866a', .1);
      const c = [[-.08, -.17, .014], [.08, -.1, .024], [-.02, -.01, .036], [-.3, .07, .05], [-.34, .19, .07], [-.06, .28, .09], [.16, .4, .13], [.1, .56, .2]], a = [], b = []; c.forEach(([x, y, e], i) => { const p = c[Math.max(0, i - 1)], q = c[Math.min(c.length - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy); a.push([x - dy / n * e, y + dx / n * e]); b.push([x + dy / n * e, y - dx / n * e]); });
      const r = curve(a.concat(b.reverse())); fill(r, S.navy); inside(r, () => many(40, () => dry(R(-.45, .35), R(-.15, .6), .2, .05, R(-.1, .5), pick(['#2a659f', '#2f6ca6', S.deep]), .45)));
      for (const [x, y, z] of [[-.98, .18, .8], [-.8, .1, 1], [-.62, .2, .85], [.46, .1, .95], [.64, .16, 1.1], [.82, .2, .8]]) at(x, y, 0, () => { fill(box(-.018, .08, .036, .1, .004), S.woodD); for (const [t, w] of [[-.01, .12], [-.12, .095], [-.22, .065]]) fill(cut([[0, t - .15], [w, t + .1], [-w, t + .1]], .025), pick(['#56715f', '#4d6757'])); }, z);
      sea(-1.16, 1.14, .46, .3); many(16, () => dry(R(-.05, .3), R(.44, .54), .24, .05, .05, pick([S.navy, '#2a659f']), .8));
      for (const [x, y, l, q] of [[-.14, .24, .22, .5], [.16, .42, .28, .55], [.5, .6, .36, .22], [-.5, .66, .38, .04], [.02, .68, .34, .1]]) at(x, y, q, () => shade(l)); },
    // 鮭の長さを測って書きとめる / measuring a salmon and writing it down
    measure() { const { R, many, fill, edge, at } = K; at(-.06, -.2, -.03, () => { const p = box(-1.06, -.42, 2.12, .78, .06); coat(p, S.wood, '#cfa675', S.woodD, [-1.1, -.45, 1.1, .4], 34, .01, .4); edge(p, -.02, -.03, S.woodD, .6); const q = box(-1.0, .17, 2.0, .13, .02); fill(q, S.cream); many(33, (i) => line([[-.96 + i * .06, .175], [-.96 + i * .06, .2], [-.96 + i * .06, i % 5 ? .225 : .265]], .011, '#4d5f68', .9)); at(.0, -.13, 0, () => fish(1.9)); });
      at(-.42, .5, .05, () => { const p = box(-.48, -.25, .94, .52, .03); coat(p, '#fdf8ec', '#fffaf0', S.shade, [-.5, -.3, .5, .3], 16, .02, .3); edge(p, -.014, -.02, '#cdbb96', .8); fill(box(-.48, -.25, .1, .52, .02), S.deep); many(4, (i) => { line([[-.3, -.14 + i * .1], [-.15, -.145 + i * .1], [.02, -.14 + i * .1]], .018, '#a99a7c', .9); line([[.12, -.14 + i * .1], [.2, -.145 + i * .1], [.34 - i % 2 * .05, -.14 + i * .1]], .018, '#a99a7c', .9); }); });
      at(.42, .5, 1.25, () => { const p = cut([[-.035, -.4], [.035, -.4], [.035, .28], [0, .4], [-.035, .28]], .015); fill(p, S.coral); K.inside(p, () => { fill(box(-.1, -.45, .2, .1, .01), S.cream); fill(box(-.1, .28, .2, .2, .01), '#e9c9a0'); }); fill(K.oval(.012, .024, 0, .37), '#22313a'); }); },
  };
  // 絵の大きさに合わせて描く / painted to the size it is shown at
  function paint(cv) {
    const w = cv.clientWidth, h = cv.clientHeight, key = cv.dataset.pic; if (!w || !h) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (cv.width === W && cv.height === H && cv.done) return;
    const top = -.86, bot = .82, u = Math.min(H / (bot - top), W / 2.44), o = document.createElement('canvas'); o.width = W; o.height = H; g = o.getContext('2d', { willReadFrequently: true }); g.translate(1.19 * u, (H - (bot + top) * u) / 2); g.scale(u, u); g.lineCap = g.lineJoin = 'round';
    DISHES.borrow(g, 23, (k) => { K = k; D[key](); }); const f = DISHES.finish(o, u, .8); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(f, 0, 0); cv.done = true;
  }
  return { paint };
})();
