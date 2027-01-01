// 店から海までの川と、岸の場所。すべて真上から見て、料理と同じ筆で描く / The river from shop to sea and the places on its banks, all seen from straight above
// 長さの単位は「絵の幅＝1000」。s は上流へ向かう距離。川の幅は泳いでいる鮭の数に比例する / Units: picture width = 1000; s runs upstream. The river is as wide as the number of fish still in it
const WORLD = (() => {
  const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const LW = 5.6, U = 150, TOP = 7040, BASE = -760, SHORE = 5650;
  // ---- お金が残る場所。n は匹数、m は入り江の口、side は岸 / where the money stays ----
  const STOPS = [
    { key: 'shop', n: 27, side: 1, m: 700, cols: 6, art: [752, 632, .87] }, { key: 'broker', n: 9, side: -1, m: 1900, cols: 3, art: [198, 502, .9] }, { key: 'auction', n: 4, side: 1, m: 2900, cols: 2, art: [724, 416, .9] },
    { key: 'packer', n: 12, side: -1, m: 3850, cols: 4, art: [222, 484, .92] }, { key: 'port', n: 2, side: 1, m: 4850, cols: 2, art: [728, 348, .9] }];
  // 川の中心。入り江のある岸をあけるように、ゆるく曲がる / the river bends to leave room on the bank that has an inlet
  const MID = [[-900, 500], [200, 500], [830, 362], [1500, 362], [1960, 655], [2480, 655], [2960, 362], [3400, 362], [3900, 665], [4380, 665], [4900, 385], [5250, 385], [5680, 500], [7800, 500]];
  const M = (s) => { let i = 1; while (i < MID.length - 1 && MID[i][0] < s) i++; const [a, b] = MID[i - 1], [c, d] = MID[i]; return mix(b, d, ease((s - a) / (c - a))); }, dM = (s) => (M(s + 4) - M(s - 4)) / 8;
  // 岸に近いすじから順に離れる。i は左から何番目のすじか / fish leave from the lanes nearest the bank
  let lo = 0, hi = 100; for (const t of STOPS) { t.from = t.side > 0 ? hi - t.n : lo; if (t.side > 0) hi -= t.n; else lo += t.n; } const REST = [lo, hi];
  const laneX = (l, s) => M(s) + (l - 50) * LW * Math.hypot(1, dM(s));
  const open = (s) => 900 * ease((s - SHORE) / 330) ** 1.5;   // 海に出ると岸が左右へ開く / the banks fall away at the sea
  const edgeL = (s) => laneX(STOPS.reduce((a, t) => a + (t.side < 0 ? t.n * ease((s - t.m + 50) / 110) : 0), 0) - 2.2, s) - open(s), edgeR = (s) => laneX(100 - STOPS.reduce((a, t) => a + (t.side > 0 ? t.n * ease((s - t.m + 50) / 110) : 0), 0) + 2.2, s) + open(s);
  // 入り江と、その中の席 / each inlet and its seats
  for (const t of STOPS) { const g = t.side, e = g > 0 ? edgeR(t.m + 120) : edgeL(t.m + 120), rows = Math.ceil(t.n / t.cols), dx = 41, dy = 79, wide = Math.max(3, t.cols); t.e = e; t.W = wide * dx + 44; t.H = rows * dy + 70;
    t.pool = [[-40, -110], [30, -84], [t.W * .55, -52], [t.W + 18, 6], [t.W + 40, t.H * .42], [t.W + 26, t.H * .8], [t.W * .7, t.H + 20], [t.W * .32, t.H + 16], [44, t.H * .84], [34, t.H * .46], [30, 92], [4, 46], [-40, 30]].map(([x, s], i) => [e + g * (x + 6 * Math.sin(i * 2.7 + t.m)), t.m + s + 5 * Math.sin(i * 1.7)]);
    t.seats = Array.from({ length: t.n }, (_, k) => { const r = rows - 1 - Math.floor(k / t.cols), inRow = Math.min(t.cols, t.n - (rows - 1 - r) * t.cols), c = k % t.cols + (wide - inRow) / 2; return [e + g * (58 + (c + .5) * dx + (r % 2 ? 7 : -7) + 4 * Math.sin(k * 5.1)), t.m + 62 + r * dy + (c % 2 ? 22 : 0) + 7 * Math.sin(k * 3.3)]; });
    t.label = [e + g * (t.W + (g > 0 ? 60 : 84)), t.m + t.H * .45]; }
  const BOAT = [520, 6525]; const SEA = [7, 8, 8, 8, 8, 7].flatMap((n, r) => Array.from({ length: n }, (_, c) => [500 + (c - (n - 1) / 2) * 92 + 9 * Math.sin(r * 9 + c * 4.3), 6268 - r * 80 + 14 * Math.sin(r * 5 + c * 2.9)]));

  // ---- 人と道具 / People and things. 1 = 150単位 ----
  const P = {};
  const box = (K, x, y, w, h, r = .04) => { const j = () => K.R(-.005, .005), e = r * .3, n = Math.min(r * 3, w * .3, h * .3), q = [[x, y + r], [x + e, y + e], [x + r, y], [x + n, y], [x + w / 2, y], [x + w - n, y], [x + w - r, y], [x + w - e, y + e], [x + w, y + r], [x + w, y + n], [x + w, y + h / 2], [x + w, y + h - n], [x + w, y + h - r], [x + w - e, y + h - e], [x + w - r, y + h], [x + w - n, y + h], [x + w / 2, y + h], [x + n, y + h], [x + r, y + h], [x + e, y + h - e], [x, y + h - r], [x, y + h - n], [x, y + h / 2], [x, y + n]]; return K.curve(q.map(([a, b]) => [a + j(), b + j()])); };
  // 床は四角く切らず、幅広の筆を重ねて置く / a floor is not a cut-out mat but a patch of broad strokes
  const floor = (K, x0, y0, x1, y1, cols) => { K.many(2, () => K.many(30, (i, k) => K.dry((x0 + x1) / 2 + K.R(-.12, .12), mix(y0, y1, k), (x1 - x0) * K.R(.9, 1.04), .17, K.R(-.015, .015), K.pick(cols), .5))); };
  const coat = (K, p, c, l, d, B, n = 20, rot = 0, a = .35) => { K.fill(p, c); K.inside(p, () => K.wash(B, [l, l, d], n, .45, .1, rot, a)); };
  // 人は people.js。台に手を置くので、物のあとに描く / people come from people.js and are painted after the things they touch
  const WHITE = ['#f4efe2', '#fffaf0', '#cfc6b2'], NAVY = ['#2b4868', '#3c5d80', '#1a3049'], RED = ['#c5503a', '#d9705a', '#98392a'], YEL = ['#e9bd48', '#f5d676', '#bf9128'], BLUE = ['#3f7fa0', '#5d9ab8', '#2a5f7d'], ORG = ['#dd7a48', '#ed9a6c', '#b25a2e'], OIL = ['#e0a63a', '#efc062', '#b47f22'], GLOVE = ['#3f8a7c', '#62a698', '#28665b'], GREY = ['#7d8a90', '#9aa6aa', '#5b676d'];
  const person = PEOPLE.person;
  const ICE = ['#ffffff', '#f3f8f7', '#d3e2e2', '#c2d6d8', '#e6efee'];
  const ice = (K, p, B, n) => { K.fill(p, '#dfeaea'); K.inside(p, () => K.many(n, () => { const r = K.R(.018, .05), x = K.R(B[0], B[2]), y = K.R(B[1], B[3]); K.at(x, y, K.R(0, 3), () => K.fill(K.curve(Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283; return [Math.cos(a) * r * K.R(.7, 1.15), Math.sin(a) * r * K.R(.6, 1.05)]; })), K.pick(ICE), .8)); })); };
  const fishAt = (K, key, x, y, s, rot = 0, flip = 1) => K.at(x, y, rot, () => FISH.LIE[key](K), s * flip, s);
  const foam = (K, x, y, w, h, rot, f) => K.at(x, y, rot, () => { const B = [-w / 2, -h / 2, w / 2, h / 2]; K.fill(box(K, B[0] + .012, B[1] + .035, w, h, .05), '#c9c6b6'); coat(K, box(K, ...B.slice(0, 2), w, h, .05), '#f6f4ea', '#ffffff', '#dfddd0', B, 12); const t = .055, q = box(K, B[0] + t, B[1] + t, w - t * 2, h - t * 2, .035); K.fill(q, '#d5dad4'); ice(K, q, B, Math.round(w * h * 260)); K.inside(q, () => f?.()); });
  const row = (K, key, n, x0, x1, y, s, rot = 1.57) => K.many(n, (i, k) => fishAt(K, key, mix(x0, x1, k) + K.R(-.008, .008), y + K.R(-.02, .02), s, rot + K.R(-.05, .05)));
  const tag = (K, x, y, rot, s = 1) => K.at(x, y, rot, () => { K.fill(box(K, -.12, -.08, .24, .16, .01), '#f3cf57'); K.vein([[-.08, -.03], [.07, -.035]], .022, '#a53a2a', .9); K.vein([[-.08, .025], [.03, .02]], .015, '#3a3526', .8); }, s);

  P.shop = (K) => { const { R, many } = K;   // 氷の台と店の人 / an ice counter and a shopkeeper
    K.fill(box(K, -1.46, -.7, 2.96, 1.66, .05), '#9fabab'); coat(K, box(K, -1.48, -.76, 2.96, 1.66, .05), '#c8d0ce', '#dde3e0', '#a9b4b3', [-1.5, -.8, 1.5, .9], 30); const q = box(K, -1.39, -.68, 2.78, 1.5, .04); ice(K, q, [-1.4, -.7, 1.4, .84], 900);
    K.inside(q, () => { fishAt(K, 'buri', -1.3, -.44, .37); many(3, (i) => fishAt(K, 'saba', -1.26 + i * .03, -.06 + i * .19, .36, -.03)); many(6, (i) => fishAt(K, 'sanma', -.24 + i * .1, .7, .32, -1.5)); many(3, (i) => fishAt(K, 'aji', -1.16 + i * .035, .53 + i * .12, .3)); fishAt(K, 'tai', .5, -.28, .43, .06); fishAt(K, 'hirame', .52, .22, .36, .05); many(2, (i) => fishAt(K, 'ika', .5 + i * .03, .5 + i * .15, .3)); many(3, (i) => K.at(-.34 + i * .02, -.1 + i * .22, 1.5, () => K.fill(K.curve([[0, 0], [.16, -.05], [.34, 0], [.16, .05]]), '#5d8a4c'))); });
    tag(K, -.25, -.55, .05); tag(K, -.5, .58, -.05); tag(K, 1.2, .1, .06); tag(K, 1.25, .64, -.04);
    person(K, .02, -1.16, 0, { wear: ['#5f8a78', '#7ba794', '#416656'], head: 'towel', cap: WHITE, gear: 'apron', gearCol: NAVY, to: [[-.3, -.5], [.44, -.42]], sleeve: .6, pose: ['flat', 'flat'], turn: [.1, .25] }); };
  P.broker = (K) => { const { R, many, curve, fill, inside, dry, pick, vein } = K;   // 仲卸：マグロのサクを長い包丁で切る / a broker cuts a tuna loin with a long knife
    fill(box(K, -1.28, -.37, 2.6, 1.14, .04), '#a9854f'); coat(K, box(K, -1.3, -.44, 2.6, 1.14, .04), '#dcbb85', '#e9cd9c', '#c49d64', [-1.3, -.45, 1.3, .7], 46, 0, .4); many(9, (i, k) => vein(Array.from({ length: 7 }, (_, j) => [mix(-1.26, 1.26, j / 6), mix(-.38, .64, k) + .012 * Math.sin(j * 1.7 + i * 2)]), .009, '#b88f58', .6));
    // 四つ割りの身。皮、血合い、赤身、とろ / a quarter loin: skin, dark muscle, red meat, belly fat
    const p = curve([[-1.06, .22], [-.96, .0], [-.6, -.13], [-.1, -.18], [.42, -.15], [.66, -.11], [.66, .33], [.4, .42], [-.1, .46], [-.6, .42], [-.95, .34]]); fill(curve([[-1.08, .25], [-.9, -.05], [-.1, -.23], [.67, -.15], [.67, .37], [-.1, .52], [-.95, .4]]), '#2f4152'); fill(p, '#b3372f'); inside(p, () => { K.wash([-1.1, -.2, .7, .1], ['#9d2b29', '#b3372f', '#8a2426'], 40, .5, .09, .02, .5); K.wash([-1.1, .18, .7, .48], ['#d8695a', '#e58a78', '#c9503f'], 44, .5, .08, -.02, .5); many(13, (i, k) => { const y = mix(-.12, .44, k); vein(Array.from({ length: 8 }, (_, j) => [mix(-1.05, .68, j / 7), y * (1 - .3 * (1 - j / 7) ** 3) + .05 * (1 - j / 7) + .008 * Math.sin(j * 2 + i)]), y > .2 ? .013 : .007, y > .2 ? '#f7cfc0' : '#cf5c50', y > .2 ? .85 : .55, .2); }); fill(curve([[-1.06, .0], [-.5, -.14], [.66, -.14], [.66, -.06], [-.5, -.05]]), '#6b1c20', .85); });
    many(3, (i) => K.at(.84 + i * .15, .13 + i * .012, .04, () => { const q = curve([[-.055, -.24], [.03, -.25], [.05, 0], [.035, .28], [-.05, .29], [-.06, 0]]); fill(q, '#c0463b'); inside(q, () => { K.wash([-.06, .05, .05, .3], ['#e58a78', '#f0a694'], 7, .1, .05, .1, .6); many(4, (j) => vein([[-.06, .04 + j * .07], [.05, .06 + j * .07]], .01, '#f7cfc0', .8)); }); }));
    K.at(.73, .12, -1.5, () => { fill(curve([[-.62, .0], [-.2, -.035], [.56, -.04], [.58, .025], [-.2, .03]]), '#dfe5e4'); vein([[-.56, .008], [0, .022], [.56, .018]], .011, '#9fb0b4', .9); fill(box(K, .56, -.035, .34, .07, .02), '#8f6a42'); });
    foam(K, -.98, .99, .7, .36, .03, () => row(K, 'saba', 4, -.24, .24, -.12, .16)); foam(K, -.22, 1.02, .7, .36, -.03, () => row(K, 'tai', 2, -.16, .18, -.15, .17));
    person(K, .27, -.96, 0, { wear: NAVY, head: 'cap', cap: WHITE, gear: 'apron', gearCol: ['#e9e3d2', '#fbf7ea', '#c2b99f'], to: [[-.02, -.33], [.82, -.71]], sleeve: .62, pose: ['flat', 'grip'], turn: [.12, .1] }); };
  P.auction = (K) => { const { R, many, curve, fill, inside, dry, pick, vein, oval } = K;   // 消費地の卸売：競り場に並ぶ冷凍マグロ / frozen tuna laid out on the auction floor
    floor(K, -1.4, -.95, 1.45, 1.15, ['#b3c2b8', '#a8b8ae', '#bccabf', '#9fb0a6']);
    many(5, (i) => { K.at(-1.05 + i * .525 + R(-.015, .015), .5 + R(-.03, .03), 3.14 + R(-.05, .05), () => { const q = curve([[0, -.43], [.09, -.38], [.145, -.2], [.15, 0], [.11, .2], [.05, .36], [.045, .42], [-.045, .42], [-.05, .36], [-.11, .2], [-.15, 0], [-.145, -.2], [-.09, -.38]]); fill(K.curve([[.02, -.4], [.18, -.1], [.14, .2], [.07, .44], [-.03, .44]]), '#87998f', .8); fill(q, '#7f95a2'); inside(q, () => { many(34, () => dry(R(-.14, .14), R(-.42, .42), .2, .05, 1.57 + R(-.2, .2), pick(['#a9bcc4', '#dbe6e8', '#eef4f4', '#6c8492', '#c4d3d7']), .6)); vein([[0, -.38], [.01, 0], [0, .38]], .018, '#5d7584', .5); }); many(6, (_, k) => fill(oval(.011, .014, 0, mix(.12, .36, k)), '#c9b04f')); fill(oval(.046, .02, 0, .42), '#a8434a'); fill(box(K, -.055, -.2, .11, .085, .01), '#fbf7ea'); vein([[-.025, -.16], [.03, -.16]], .016, '#b23a33', .9); }, 1.3); });
    // 尾の切り口を懐中電灯で見る買い手と、値を書きとめる買い手 / one buyer lights the cut tail, another notes a price
    K.at(-.5, -.22, 1.5, () => { fill(curve([[.05, -.03], [.2, -.1], [.25, 0], [.2, .1], [.05, .03]]), '#fff0b0', .6); fill(box(K, -.15, -.03, .2, .06, .02), '#33414a'); });
    person(K, -.66, -.74, -.12, { wear: GREY, head: 'cap', cap: RED, to: [[-1.02, -.3], [-.41, -.4]], pose: ['flat', 'grip'], turn: [0, .1], back: .36 });
    K.at(.66, -.36, .12, () => { fill(box(K, -.13, -.16, .28, .34, .02), '#a9a28c'); fill(box(K, -.15, -.18, .28, .34, .02), '#fbf7ea'); many(5, (i) => vein([[-.1, -.1 + i * .05], [0, -.103 + i * .05], [i % 2 ? .08 : .04, -.1 + i * .05]], .01, '#6d7a84', .8)); });
    K.at(.79, -.38, -.9, () => fill(box(K, -.09, -.01, .2, .024, .01), '#b23a33'));
    person(K, .62, -.86, .06, { wear: ['#3c6f5c', '#558d77', '#285141'], head: 'cap', cap: NAVY, to: [[.44, -.42], [.96, -.5]], pose: ['flat', 'grip'], turn: [-.35, .55] }); };
  // 産地の出荷業者：台の上、自分の正面に並べた箱へ氷を足す。魚の頭は詰める人から見て上 / a shipper at the port tops up the ice in boxes laid out on a table in front of them; fish heads point away from the packer
  P.packer = (K) => { const { many, R, fill, curve, inside } = K;
    K.fill(box(K, -1.34, -.58, 2.72, 1.66, .04), '#8d999b'); coat(K, box(K, -1.36, -.64, 2.72, 1.66, .04), '#b9c4c4', '#ced7d6', '#a3b0b1', [-1.4, -.65, 1.4, 1.05], 44, 0, .4);
    const B = [[-1.27, -.55, 'saba', 6, .3], [-.42, -.55, 'aji', 7, .34], [.43, -.55, 'iwashi', 9, .41], [-1.27, .22, 'sanma', 9, .245], [-.42, .22, 'ika', 5, .28], [.43, .22, 'tai', 4, .25]];
    for (const [x, y, k, n, s] of B) foam(K, x + .41, y + .35, .82, .7, R(-.02, .02), () => row(K, k, n, k === 'tai' ? -.27 : -.31, k === 'tai' ? .2 : .31, .27, s, -1.57));
    // 空の箱の山 / a stack of empty boxes
    for (const [x, y, r] of [[.98, -1.02, .1], [.95, -1.06, .04]]) K.at(x, y, r, () => { fill(box(K, -.33, -.25, .72, .58, .05), '#c0baa6'); coat(K, box(K, -.36, -.3, .72, .58, .05), '#fbf9f0', '#ffffff', '#e3e0d2', [-.36, -.3, .36, .3], 14); fill(box(K, -.29, -.23, .58, .44, .04), '#d9d6c8'); });
    K.at(.16, -.3, 1.25, () => { fill(box(K, -.34, -.025, .24, .05, .02), '#5f6f78'); fill(curve([[-.1, -.07], [.06, -.12], [.2, -.085], [.21, .085], [.06, .12], [-.1, .07]]), '#aebbc0'); const q = curve([[-.06, -.04], [.06, -.085], [.18, -.06], [.19, .06], [.06, .085], [-.06, .04]]); ice(K, q, [-.06, -.1, .2, .1], 40); });   // 氷をすくうスコップ / an ice scoop
    person(K, -.1, -1.02, 0, { wear: ['#4f8378', '#6c9f93', '#37635a'], head: 'cap', cap: WHITE, gear: 'bib', gearCol: OIL, to: [[-.43, -.58], [.12, -.66]], skin: BLUE, glove: 1, pose: ['flat', 'grip'], turn: [0, 0] }); };
  P.port = (K) => { const { many, R, pick, fill, curve, inside, vein, dry, oval } = K;   // 産地の卸売：水揚げした魚を槽に分ける / tubs of landed fish on the quay
    floor(K, -1.45, -.95, 1.45, 1.08, ['#c3c0b1', '#b8b5a6', '#cbc8b9', '#aeab9c']);
    const tub = (x, y, c, key, n, s) => K.at(x, y, R(-.03, .03), () => { fill(box(K, -.41, -.35, .84, .76, .12), '#8f8c7e'); coat(K, box(K, -.43, -.4, .84, .76, .12), c[0], c[1], c[2], [-.45, -.4, .45, .4], 16); const q = box(K, -.35, -.325, .68, .61, .09); fill(q, '#40616c'); inside(q, () => many(n, () => fishAt(K, key, R(-.36, .12), R(-.3, .26), s, R(-.5, .5) + (K.rnd() < .5 ? 0 : 3.14)))); });
    tub(-.84, -.42, ['#3f7fa8', '#5896bc', '#2f668b'], 'iwashi', 34, .27); tub(.12, -.44, ['#e08a3c', '#ec9f56', '#c4722a'], 'aji', 26, .24); tub(-.82, .5, ['#e08a3c', '#ec9f56', '#c4722a'], 'sanma', 26, .17); tub(.13, .5, ['#3f7fa8', '#5896bc', '#2f668b'], 'saba', 24, .22);
    person(K, .98, -.5, 1.55, { wear: BLUE, head: 'towel', cap: WHITE, gear: 'bib', gearCol: OIL, to: [[.5, -.68], [.55, -.33]], skin: GLOVE, glove: 1, turn: [.1, 0] });
    person(K, .98, .52, 1.62, { wear: RED, head: 'cap', cap: NAVY, gear: 'bib', gearCol: ['#2f5f5a', '#48807a', '#1f4541'], to: [[.49, .34], [.55, .7]], skin: BLUE, glove: 1, turn: [.2, 0] }); };
  P.boat = (K) => { const { many, R, pick, fill, curve, inside, vein, dry, oval, blob } = K;   // 漁船。緑の甲板、網、人 / a fishing boat: green deck, nets, crew
    const hull = (k) => curve([[-2.0, 0], [-1.98, -.5 * k], [-1.6, -.58 * k], [0, -.62 * k], [1.0, -.52 * k], [1.7, -.27 * k], [2.16, 0], [1.7, .27 * k], [1.0, .52 * k], [0, .62 * k], [-1.6, .58 * k], [-1.98, .5 * k]]);
    many(46, () => { const x = R(-2.5, 1.9), s = K.rnd() < .5 ? -1 : 1; dry(x, s * R(.56, .74) * (x > 1 ? 1 - (x - 1) * .6 : 1), .36, .05, s * (x > .8 ? -.42 : .03), pick(['#e6f0ee', '#bcd6da', '#8fb9c4']), .5); });
    const h = hull(1); coat(K, h, '#f5f1e4', '#fffdf5', '#d9d4c2', [-2, -.65, 2.2, .65], 50, 0, .4); const dk = new Path2D(); dk.addPath(hull(1), new DOMMatrix().scale(.91, .83)); coat(K, dk, '#6fa387', '#83b499', '#5a8d73', [-2, -.6, 2, .6], 80, 0, .45);
    // 船べりの防舷材 / fenders
    many(7, (i, k) => { const x = mix(-1.75, .75, k); for (const s of [-1, 1]) K.at(x, s * .6, 0, () => fill(blob(.075, .05, .06, 10), '#33414a')); });
    // 魚槽 / the hold, open
    K.at(-.28, 0, 0, () => { fill(box(K, -.4, -.33, .84, .68, .05), '#3e6b56'); coat(K, box(K, -.42, -.35, .84, .68, .05), '#eae6d8', '#f7f4e8', '#cfcaba', [-.4, -.35, .4, .35], 12); const q = box(K, -.35, -.28, .7, .54, .03); ice(K, q, [-.35, -.3, .35, .3], 120); inside(q, () => { for (const [x, y, k, s, r] of [[-.36, -.2, 'buri', .2, .05], [-.34, -.04, 'buri', .2, -.06], [-.36, .14, 'buri', .2, .03], [.3, -.12, 'saba', .2, 3.05], [.31, .03, 'saba', .2, 3.2], [.28, .17, 'aji', .24, 3.1], [.05, -.22, 'aji', .22, .2]]) fishAt(K, k, x, y, s, r); }); });
    // 操舵室 / wheelhouse
    K.at(.78, 0, 0, () => { fill(box(K, -.34, -.27, .76, .6, .06), '#4b7a62'); coat(K, box(K, -.36, -.31, .74, .6, .06), '#fbf8ee', '#ffffff', '#ddd9ca', [-.4, -.3, .4, .3], 14); fill(box(K, .22, -.24, .1, .46, .02), '#3c5f74'); fill(box(K, -.28, -.17, .38, .32, .03), '#e4e0d1'); vein([[-.2, -.1], [.02, -.1]], .03, '#8a9a9c'); fill(oval(.05, .05, -.1, .05), '#c95a40'); });
    // 網の山。たたんだ目がほぼ平行に走る / the net, heaped in near-parallel folds
    K.at(-1.38, 0, 0, () => { const n = curve([[-.42, -.3], [-.1, -.42], [.3, -.34], [.4, -.05], [.36, .28], [.05, .4], [-.36, .34], [-.46, 0]]); fill(n, '#2f5a74'); inside(n, () => { many(40, (i, k) => vein(Array.from({ length: 9 }, (_, j) => [mix(-.48, .44, j / 8), mix(-.46, .46, k) + .05 * Math.sin(j * .9 + i * .35) + R(-.012, .012)]), .012, pick(['#4c7f9c', '#203f54', '#6c9bb2', '#3a6c88']), .8)); }); many(15, (i, k) => K.at(mix(-.38, .34, k), .1 * Math.sin(i * 1.3) + (i % 2 ? .22 : -.2), R(-.5, .5), () => { fill(blob(.05, .034, .05, 9), '#e6a33a'); K.vein([[-.03, -.01], [.02, -.014]], .01, '#f8cf7c'); })); });
    many(5, (i) => K.at(1.5, -.03, 0, () => { g0(K, .05 + i * .025); }));
    // 2人は網をたぐり、1人は舵をとる / two haul the net, one steers
    person(K, -.76, -.24, 1.5, { wear: ['#6f9fb4', '#93bccb', '#4b7b91'], head: 'hat', cap: YEL, gear: 'bib', gearCol: ORG, to: [[-1.16, -.36], [-1.2, -.14]], skin: BLUE, glove: 1, pose: ['grip', 'grip'], size: .76 });
    person(K, -.78, .26, 1.66, { wear: NAVY, head: 'wool', cap: WHITE, gear: 'bib', gearCol: OIL, to: [[-1.22, .14], [-1.15, .36]], skin: GLOVE, glove: 1, pose: ['grip', 'grip'], size: .76 });
    K.at(.95, 0, 0, () => { vein(Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * 6.283) * .05, Math.sin(i / 20 * 6.283) * .15]), .03, '#7a5638'); });
    person(K, .68, 0, -1.57, { wear: YEL, head: 'wool', cap: RED, to: [[.86, .12], [.86, -.12]], pose: ['grip', 'grip'], size: .74, back: .26 }); };
  const g0 = (K, r) => K.vein(Array.from({ length: 15 }, (_, i) => [Math.cos(i / 14 * 6.1) * r, Math.sin(i / 14 * 6.1) * r]), .02, '#d8c08a', .95);   // 巻いたロープ / a coil of rope

  // ---- 1コマずつ塗る / Painting the world in strips ----
  const C = { land: '#efe5cf', water: [[-800, '#86ad9e'], [1800, '#7fa99c'], [4200, '#6a9f98'], [5300, '#578f93'], [5970, '#35728c'], [7100, '#1f5780']], lit: ['#a7c6b6', '#97bbab', '#b9d2c2'], deep: ['#5d9085', '#6b9a8c', '#548a82'] };
  const areaPath = (f) => { const p = new Path2D(); f(p); return p; }, X = (x) => x / U, Y = (s) => -s / U;
  function strip(s0, s1, r) {   // s0〜s1 の帯を、1単位=r画素で / the strip s0..s1 at r pixels per unit
    const W = Math.round(1000 * r), H = Math.round((s1 - s0) * r), o = document.createElement('canvas'); PAD = 8; o.width = W; o.height = H + PAD * 2; const g = o.getContext('2d', { willReadFrequently: true }); g.translate(0, PAD); g.scale(r, r); g.translate(0, s1); g.scale(U, U);
    const near = (a, b) => b > s0 - 60 && a < s1 + 60;
    DISHES.borrow(g, 3, (K0) => { const { curve, fill, inside, vein, oval, blob, at } = K0;
      g.fillStyle = C.land; g.fillRect(0, Y(s1) - 1, 8, (s1 - s0) / U + 2);
      const a = Math.max(BASE, s0 - 120), b = s1 + 120, L = [], Q = []; for (let s = a; s <= b; s += 14) { const j = 3 * Math.sin(s * .031) + 2 * Math.sin(s * .083); L.push([X(edgeL(s) + j), Y(s)]); Q.push([X(edgeR(s) - j * .8 + 2 * Math.sin(s * .05)), Y(s)]); }
      const river = areaPath((p) => { [...L, ...Q.reverse()].forEach((q) => p.lineTo(...q)); p.closePath(); }), pools = STOPS.filter((t) => near(t.m - 150, t.m + t.H + 60)).map((t) => curve(t.pool.map(([x, s]) => [X(x), Y(s)])));
      // 帯ごとに種を固定し、となりのコマと筆あとがつながるようにする / seed every band by its place so that strokes meet across strips
      const bands = (step, f) => { for (let i = Math.floor((s0 - 90) / step); i * step < s1 + 90; i++) DISHES.borrow(g, 1000 + i * 37 + step * 91, (K) => f(K, i * step, i)); };
      // 岸：砂の濃淡、石、草 / the banks: sand, stones, a little grass
      bands(60, (K, s) => K.many(7, () => K.dry(X(K.R(0, 1000)), Y(s + K.R(0, 60)), K.R(.5, 1.2), .2, K.R(-.3, .3), K.pick(['#f6eeda', '#e7dbc0', '#f3ead4', '#eadfc6']), .34)));
      const shore = (w, c, al) => { g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = c; g.globalAlpha = al; g.lineWidth = w; for (const p of [river, ...pools]) g.stroke(p); g.restore(); }; shore(.34, '#e2d4b4', .5); shore(.17, '#d3c19b', .6);
      const free = (x, s) => x > 0 && x < 1000 && !(x > edgeL(s) - 6 && x < edgeR(s) + 6), stone = (K, x, s, z) => K.at(X(x), Y(s), K.R(0, 3), () => { const e = K.R(.6, .95), c = K.pick([['#b9ad95', '#cfc4ad'], ['#a8a493', '#bfbba9'], ['#cbbb9a', '#ddcfb2'], ['#93958a', '#abada0'], ['#c6a98a', '#d8bfa2']]), p = K.blob(z, z * e, .16, 9); K.fill(K.blob(z * 1.05, z * e * 1.08, .1, 9), '#a89a7c', .35); K.fill(p, c[0]); K.inside(p, () => K.dry(-z * .1, -z * .2, z * 1.5, z * .9, 0, c[1], .7)); });
      bands(20, (K, s) => { for (const sd of [-1, 1]) K.many(5, () => { const y = s + K.R(0, 20), d = 8 + 60 * K.rnd() ** 2.2; stone(K, sd < 0 ? edgeL(y) - d : edgeR(y) + d, y, K.R(.016, .05) * (d < 26 ? 1 : .8)); }); K.many(1, () => { const x = K.R(20, 980), y = s + K.R(0, 20); if (free(x, y) && y < SHORE) stone(K, x, y, K.R(.012, .03)); }); });
      for (const t of STOPS) if (near(t.m - 150, t.m + t.H + 90)) DISHES.borrow(g, t.m, (K) => K.many(70, () => { const i = Math.floor(K.R(1, 11.99)), [x0, a0] = t.pool[i], [x1, a1] = t.pool[i + 1] || t.pool[i], k = K.rnd(), cx = t.e + t.side * t.W * .55, cs = t.m + t.H * .5, x = mix(x0, x1, k), s = mix(a0, a1, k), d = 1 + K.R(.06, .2) ; stone(K, cx + (x - cx) * d, cs + (s - cs) * d, K.R(.016, .046)); }));
      bands(330, (K, s, i) => { const y0 = s + K.R(40, 290), sd = i % 2 ? -1 : 1, ex = sd < 0 ? edgeL(y0) - 95 : edgeR(y0) + 95; if (y0 > SHORE - 160 || STOPS.some((t) => y0 > t.m - 190 && y0 < t.m + t.art[1] + 300 && t.side === sd)) return;
        K.many(Math.floor(K.R(3, 6.9)), (q) => { const x = ex + sd * K.R(-20, 130), y = y0 + K.R(-75, 75), z = K.R(.5, 1.15), lean = K.R(-.6, .6); if (!free(x, y)) return; K.at(X(x), Y(y), 0, () => K.many(Math.round(26 * z), () => { const a = lean + K.R(-1.5, 1.5) - 1.2, l = K.R(.14, .4) * z, b = K.R(-.5, .5); K.vein([[0, 0], [Math.cos(a) * l * .5, Math.sin(a) * l * .5], [Math.cos(a + b) * l, Math.sin(a + b) * l + .02]], .02 * z, K.pick(['#8ba06b', '#a3b583', '#748c5a', '#c2bd86', '#98a877']), .9); })); }); });
      // 水 / water
      const gr = g.createLinearGradient(0, Y(-800), 0, Y(7100)); for (const [s, c] of C.water) gr.addColorStop((s + 800) / 7900, c); for (const p of [river, ...pools]) fill(p, gr);
      const all = new Path2D(); all.addPath(river); for (const p of pools) all.addPath(p);
      inside(all, () => {
        bands(60, (K, s) => { const sea = s > SHORE - 60, l0 = Math.max(0, edgeL(s)), l1 = Math.min(1000, edgeR(s)); K.many(sea ? 16 : 9, () => { const x = K.R(l0, l1), y = s + K.R(0, 60), mid = Math.abs(x - (l0 + l1) / 2) / (l1 - l0) < .28; K.dry(X(x), Y(y), K.R(.5, 1.2), K.R(.1, .24), sea ? K.R(-.1, .1) : 1.57 - Math.atan(dM(y)) * -1 * -1 + K.R(-.08, .08), K.pick(s > 5870 ? ['#2f6c93', '#256089', '#1b4f7a', '#3a7a9c'] : s > 5320 ? ['#4b8794', '#3c7a8d', '#5f9a9c'] : mid ? C.deep : C.lit), sea ? .32 : .26); }); });
        // 水底の石。岸の近くほど見える / stones on the bed, clearer near the banks
        bands(20, (K, s) => { if (s > SHORE) return; K.many(9, () => { const y = s + K.R(0, 20), a0 = edgeL(y), a1 = edgeR(y), k = K.rnd(), q = k < .5 ? (k * 2) ** 1.8 / 2 : 1 - ((1 - k) * 2) ** 1.8 / 2; K.at(X(mix(a0, a1, q)), Y(y), K.R(0, 3), () => K.fill(K.blob(K.R(.015, .06), K.R(.012, .04), .15, 8), K.pick(['#6f9787', '#9dbbaa', '#86a694', '#5f8a7d', '#a8b79c']), .16 + .34 * (Math.abs(q - .5) * 2) ** 2)); }); });
        // 流れのすじは川に沿う / threads of current run with the river
        bands(90, (K, s) => { const sea = s > SHORE + 60; K.many(sea ? 9 : 6, () => { const x0 = K.R(3, 97), l = K.R(60, 170), y = s + K.R(0, 90); if (sea) { const x = K.R(0, 1000), q = K.R(0, 6); K.vein(Array.from({ length: 8 }, (_, j) => [X(x + j * l * .11), Y(y + 3.5 * Math.sin(j * .9 + q))]), .017, K.pick(['#7fb0c4', '#9cc5d2', '#5c97b2']), .55); } else K.vein(Array.from({ length: 8 }, (_, j) => { const t = y + l * j / 7; return [X(laneX(x0, t) + 2 * Math.sin(j + x0)), Y(t)]; }), .012, K.pick(['#c6dccd', '#b4d0c0', '#d6e6da']), .5); }); });
        g.save(); g.lineJoin = 'round'; for (const p of [river]) { g.strokeStyle = '#c9dccb'; g.globalAlpha = .0; g.stroke(p); } g.restore();
      });
      // 波打ちぎわ / surf where the land ends
      if (near(SHORE, SHORE + 340)) DISHES.borrow(g, 77, (K) => { for (const sd of [-1, 1]) K.many(54, () => { const s = SHORE + K.R(40, 330), x = sd < 0 ? edgeL(s) : edgeR(s), sl = (edgeR(s + 4) - edgeR(s - 4)) / 8 * sd; if (x < -60 || x > 1060) return; K.dry(X(x - sd * K.R(-4, 26)), Y(s), .36, .045, Math.atan2(-1, sl), K.pick(['#f6f4e8', '#dfeae6', '#fffdf4']), .75); }); }); });
    const f = DISHES.finish(o, r * U, .8), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(f, 0, -PAD); return c;   // 余白をつけて塗り、切り落とす / painted with a margin, then trimmed, so edges meet
  }
  // 場所の絵は別に1枚ずつ。まとめの絵でも使う / each place is its own picture, reused in the summary
  const ART = [-1.75, -1.75, 1.75, 1.4], BOATBOX = [-2.75, -.95, 2.6, .95];
  function place(key, u) { const b = key === 'boat' ? BOATBOX : ART, o = document.createElement('canvas'); o.width = Math.ceil((b[2] - b[0]) * u); o.height = Math.ceil((b[3] - b[1]) * u); const g = o.getContext('2d', { willReadFrequently: true }); g.scale(u, u); g.translate(-b[0], -b[1]); DISHES.borrow(g, 61 + key.length * 13, (K) => P[key](K)); return { im: DISHES.finish(o, u, .9), b }; }

  // ---- 始まりの売り場 / the opening: a fish counter ----
  function counter(w, h, d) {
    const o = document.createElement('canvas'), W = o.width = Math.round(w * d), H = o.height = Math.round(h * d), g = o.getContext('2d', { willReadFrequently: true }), u = Math.max(w / 6.1, h / 6.5) * d; g.translate(W / 2 + Math.max(0, 6.1 * u - W) / 2, H / 2); g.scale(u, u);   // 狭い画面では右を切る / narrow screens crop the right
    DISHES.borrow(g, 12, (K) => { const { R, many, pick, at, fill, curve, inside } = K, hw = Math.max(3.2, W / u / 2 + .1), hh = H / u / 2 + .1; g.fillStyle = '#dbe7e7'; g.fillRect(-9, -9, 18, 18); many(150, () => K.dry(R(-hw, hw), R(-hh, hh), R(.5, 1.2), .25, R(-.5, .5), pick(['#c7dadc', '#e9f1f0', '#bcd2d6']), .4)); many(Math.round(hw * hh * 110), () => { const r = R(.02, .075); at(R(-hw, hw), R(-hh, hh), R(0, 3), () => fill(curve(Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283; return [Math.cos(a) * r * R(.7, 1.2), Math.sin(a) * r * R(.6, 1.05)]; })), pick(ICE), .75)); });
      const F = (k, x, y, s, r = 0) => fishAt(K, k, x, y, s, r), sasa = (x, y, r, s = 1) => at(x, y, r, () => many(3, (i) => at(0, 0, -.42 + i * .42, () => { const p = curve([[0, 0], [.2, -.075], [.55, -.07], [.95, 0], [.55, .07], [.2, .075]]); fill(p, pick(['#5f8f55', '#4e7d49'])); inside(p, () => many(9, () => K.dry(R(0, .9), R(-.07, .07), .4, .03, 0, pick(['#7bab69', '#47733f', '#8fbb7a']), .5))); K.vein([[0, 0], [.5, .002], [.93, 0]], .01, '#a9cc92', .8); })), s);
      sasa(-.2, -1.62, .5, .95); sasa(2.98, .9, 2.75, .85); sasa(-1.15, 2.72, -.5, .8);
      F('buri', -2.9, -2.5, .98, .035); F('tai', .86, -2.1, 1.06, .03);
      many(4, (i) => F('saba', -2.85 + (i % 2) * .09, -1.62 + i * .345, .97, .02 - i * .012)); many(3, (i) => F('ika', .78 + (i % 2) * .08, -.98 + i * .42, .8, .02 * (i - 1)));
      many(6, (i) => F('sanma', -2.86 + (i % 3) * .04, .02 + i * .215, .95, .012)); F('hirame', .62, .82, 1.06, -.03);
      many(4, (i) => F('aji', -2.82 + (i % 2) * .07, 1.68 + i * .36, .95, .02)); many(6, (i) => F('iwashi', -.62 + i * .3, 1.6 + (i % 2) * .05, .92, 1.45)); F('katsuo', 1.28, 2.2, .86, -.05);
      // 値札 / the price card
      at(.42, 2.6, -.06, () => { fill(box(K, -.43, -.24, .9, .5, .02), '#9fb6ba', .7); coat(K, box(K, -.45, -.27, .9, .5, .02), '#f6cf55', '#fbe08a', '#e2b53a', [-.5, -.3, .5, .3], 10); g.fillStyle = '#b3352a'; g.font = '700 .29px "Nunito Sans","BIZ UDPGothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100円', 0, .0); });
    });
    return { im: DISHES.finish(o, u, 1), u: u / d };
  }
  // ---- 潮 / The tide ----
  // 波打ちぎわの帯。上が海、y=0 が水の端、下がぬれた砂。まっすぐに塗り、使うときに波の形へ曲げる / the water's edge as a straight painted band: sea above, the edge at y=0, wet sand below. It is bent into waves when drawn
  const TIDE = [-1.15, .62];
  function tide(w, q, d, land) { const u = U * q * d, W = w / q / U + .8, o = document.createElement('canvas'); o.width = Math.ceil(W * u); o.height = Math.ceil((TIDE[1] - TIDE[0]) * u); const g = o.getContext('2d', { willReadFrequently: true }); g.scale(u, u); g.translate(0, -TIDE[0]);
    DISHES.borrow(g, land ? 41 : 58, (K) => { const { R, many, dry, pick, vein, fill, blob } = K, n = Math.ceil(W);
      if (land) { many(n * 26, () => { const y = .5 * K.rnd() ** 1.5; dry(R(0, W), y, R(.4, .9), .09, R(-.04, .04), pick(['#cdb88e', '#d8c6a0', '#c6b086']), .5 * (1 - y / .55)); }); many(n * 7, () => fill(blob(.012, .009, .2, 7), pick(['#a8987a', '#bfae8c', '#8f9388']), .7)); many(n * 9, () => K.at(R(0, W), .06 + .4 * K.rnd(), R(0, 3), () => fill(blob(R(.008, .02), R(.006, .014), .2, 7), pick(['#a8987a', '#bfae8c', '#8f9388']), .55))); }
      // 浅い水。端に近いほど明るい / shallow water, lighter towards the edge
      many(n * 70, () => { const k = K.rnd() ** .6, y = mix(-1.05, -.02, k); dry(R(0, W), y, R(.4, 1), R(.05, .12), R(-.05, .05), pick(['#7fb7bd', '#a5d0cd', '#5f9fb0', '#8fc4c4']), .62 * k ** 1.6); });
      // 泡の網目。輪がゆがんでつながる / a net of foam, loops run into each other
      many(n * 20, () => { const k = K.rnd() ** .7, x = R(0, W), y = mix(-.72, -.1, k), a = R(.05, .15) * (.6 + .6 * k), b = a * R(.35, .6), f = R(0, 6); vein(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 6.283 * R(.96, 1.0); return [x + Math.cos(t) * a * (1 + .18 * Math.sin(t * 3 + f)), y + Math.sin(t) * b * (1 + .2 * Math.sin(t * 2 + f))]; }), .016 + .012 * k, '#f4f6ee', .35 + .5 * k, .5); });
      // 水の端の泡。丸く厚い / the foam at the very edge, round and thick
      many(n * 60, () => { const r = R(.025, .062), y = R(-.1, .0); K.at(R(0, W), y, R(-.3, .3), () => fill(blob(r * 1.5, r, .14, 11), pick(['#fffdf4', '#f6f4e8', '#eef2ea']), .95)); }); many(n * 30, () => dry(R(0, W), R(-.07, -.0), .3, .04, R(-.06, .06), pick(['#dce8e4', '#cfe0de', '#ffffff']), .7)); many(n * 9, () => fill(K.oval(R(.008, .018), R(.008, .014), R(0, W), R(.05, .13)), '#fffdf4', .9)); });
    return { im: DISHES.finish(o, u, .8), top: -TIDE[0] * U * q, q: 1 / d }; }

  // ---- 硬貨 / Coins ----
  // 100円は「100」と年のある面。数字は実物と同じく、縦に長く頭と足が斜めに切れた形を多角形で組む / the 100-yen coin shows its "100" side; the tall digits with slanted heads and feet are built as polygons after the real ones
  const ZERO = [[[0, .36], [.1, .24], [.6, 0], [1, .3], [1, 2.04], [.9, 2.16], [.4, 2.4], [0, 2.1]], [[.34, .62], [.6, .48], [.66, .55], [.66, 1.78], [.4, 1.92], [.34, 1.85]]], ONE = [[[-.02, .42], [.72, 0], [.72, 2.0], [1.06, 1.88], [1.06, 2.12], [.06, 2.44], [.06, 2.2], [.36, 2.1], [.36, .62], [-.02, .72]]];
  function coin(px, v, face) {   // v=1 一円（アルミ）、100 百円（白銅） / one yen in aluminium, a hundred in cupronickel
    const o = document.createElement('canvas'); o.width = o.height = Math.ceil(px * 1.16); const g = o.getContext('2d', { willReadFrequently: true }), u = px / 2; g.translate(o.width / 2, o.height / 2); g.scale(u, u); const c = v === 1 ? ['#ccd3d3', '#e9ecea', '#aab4b5', '#87949a'] : ['#b4bdc3', '#dde4e7', '#8b979f', '#5f6d77'];
    DISHES.borrow(g, 5 + v + face * 3, (K) => { const { R, many, pick, dry, fill, inside, vein, oval, curve, at } = K, hoop = (r, w, q, al = 1, x = 0, y = 0) => { const p = oval(r, r, x, y); p.closePath(); p.moveTo(x + r - w, y); p.arc(x, y, r - w, 0, 6.2832, true); fill(p, q, al); };
      // ふちは正円。100円のふちには細かいぎざがある / a true circle; the hundred has a finely reeded edge
      if (v === 100) { const p = new Path2D(); for (let i = 0; i <= 412; i++) p.lineTo(Math.cos(i / 412 * 6.2832) * (i % 4 < 2 ? .985 : .968), Math.sin(i / 412 * 6.2832) * (i % 4 < 2 ? .985 : .968)); fill(p, c[2]); } else fill(oval(.975), c[2]);
      fill(oval(.965), c[1]); inside(oval(.965), () => many(30, () => { const a = R(0, 6.28); dry(Math.cos(a) * .93, Math.sin(a) * .93, .3, .05, a + 1.57, pick([c[0], '#f6f8f7']), .5); })); hoop(.9, .035, c[3], .75, -.008, -.01);
      const f = oval(.872); fill(f, c[0]); inside(f, () => { many(46, () => dry(R(-.9, .9), R(-.9, .9), R(.6, 1.2), .2, -.72, pick([c[0], c[1], c[2]]), .26));
        // 金属の照り。斜めの帯が2本 / the sheen of metal, two slanting bands
        for (const [x, q, n] of [[-.34, c[1], 15], [.42, c[1], 9], [.08, c[2], 9]]) many(n, () => dry(x + R(-.1, .1), x * .55 + R(-.14, .14), 1.7, .13, -.95, q, .34)); });
      const raised = (path, k = 1) => { const sh = (d, q, al) => { const p = new Path2D(); p.addPath(path, new DOMMatrix().translate(d, d * 1.1)); g.save(); g.globalAlpha *= al; g.fillStyle = q; g.fill(p, 'evenodd'); g.restore(); }; sh(.024 * k, c[3], .95); sh(-.012 * k, '#ffffff', .9); g.save(); g.fillStyle = v === 1 ? '#dfe4e3' : '#d3dbdf'; g.fill(path, 'evenodd'); g.clip(path, 'evenodd'); many(14, () => dry(R(-.7, .7), R(-.5, .4), .5, .09, -.95, pick(['#eef2f3', '#c3cdd2']), .5)); g.restore(); };
      const digit = (P, x, y, k, to) => { for (const q of P) { q.forEach(([a, b], i) => to[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); to.closePath(); } };
      if (v === 100) { const p = new Path2D(), k = .375; digit(ONE, -.645, -.57, k, p); digit(ZERO, -.17, -.56, k, p); digit(ZERO, .275, -.56, k, p); g.lineJoin = 'round'; raised(p);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 .175px "BIZ UDPGothic",sans-serif'; [...'令和8年'].forEach((t, i) => { const a = (1.5 - i) * .36; g.save(); g.rotate(a); g.fillStyle = c[3]; g.fillText(t, .012, .685); g.fillStyle = '#ffffff'; g.fillText(t, -.008, .665); g.fillStyle = '#dde4e7'; g.fillText(t, 0, .673); g.restore(); }); }
      else { const word = (t, x, y, r, z) => { g.save(); g.translate(x, y); g.rotate(r); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${z}px "BIZ UDPGothic",sans-serif`; g.fillStyle = c[3]; g.fillText(t, .014, .016); g.fillStyle = '#ffffff'; g.fillText(t, -.008, -.008); g.fillStyle = '#87949a'; g.fillText(t, 0, 0); g.restore(); };
        if (face) { // 若木の面：まっすぐな幹、左に2本と右に1本の枝、葉が8枚。上に「日本国」、下に「一円」 / the young tree: an upright trunk, two branches on the left and one on the right, eight leaves; 日本国 above, 一円 below
          const LEAF = [[-.26, -.15, -.57, -.36], [-.36, .12, -.67, -.02], [-.22, .28, -.47, .42], [-.28, .18, -.1, -.14], [.2, -.02, .0, -.36], [.32, -.12, .58, -.35], [.3, .08, .68, -.05], [.15, .17, .47, .42]];
          const limb = (P) => { const L = [], Q = [], n = P.length - 1; P.forEach(([x, y], i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(n, i + 1)], d = Math.hypot(B[0] - A[0], B[1] - A[1]), a = -(B[1] - A[1]) / d * .026, b = (B[0] - A[0]) / d * .026; L.push([x + a, y + b]); Q.push([x - a, y - b]); }); return curve(L.concat(Q.reverse())); };
          const leaf = ([x, y, X, Y], s = 0) => { const dx = X - x, dy = Y - y, m = .21, q = (t, v) => [x + dx * t - dy * v, y + dy * t + dx * v]; return curve(s ? [q(0, 0), q(.3, s * m * .85), q(.58, s * m), q(1, 0), q(.6, 0), q(.3, 0)] : [q(0, 0), q(.3, m * .85), q(.58, m), q(.85, m * .5), q(1, 0), q(.85, -m * .5), q(.58, -m), q(.3, -m * .85)]); };
          for (const P of [[[-.03, .28], [-.2, .24], [-.33, .1], [-.39, -.1]], [[-.03, .06], [-.15, .02], [-.24, -.15], [-.27, -.39]], [[.02, .16], [.2, .1], [.3, -.05], [.33, -.38]]]) raised(limb(P), 1);
          const t = new Path2D(); [[-.06, -.39], [.04, -.39], [.045, .41], [-.065, .41]].forEach((q) => t.lineTo(...q)); t.closePath(); raised(t, 1.2);
          for (const q of LEAF) { raised(leaf(q), 1.2); fill(leaf(q, q[2] < q[0] ? -1 : 1), c[3], .62); fill(leaf(q, q[2] < q[0] ? 1 : -1), c[2], .6); }
          [...'日本国'].forEach((t, i) => { const a = (i - 1) * .62; word(t, Math.sin(a) * .7, -Math.cos(a) * .7, a, .2); }); word('一', -.22, .63, 0, .23); word('円', .24, .63, 0, .23); }
        else { // 「1」の面：二重の円に太い1、下に年号 / the "1" side: a heavy 1 over two circles, the year below
          hoop(.6, .022, c[3], .8); hoop(.585, .012, '#ffffff', .7); fill(oval(.3), c[2], .5); hoop(.3, .016, c[3], .55);
          const p = new Path2D(); [[-.21, -.33], [-.06, -.37], [-.02, -.47], [.13, -.47], [.13, .32], [.23, .36], [.23, .47], [-.21, .47], [-.21, .36], [-.1, .32], [-.1, -.2], [-.21, -.2]].forEach((q) => p.lineTo(...q)); p.closePath(); raised(p, 1.7);
          [...'平成元年'].forEach((t, i) => { const a = (1.5 - i) * .3; word(t, Math.sin(-a) * .735, Math.cos(a) * .735, a, .18); }); } } });
    return DISHES.finish(o, u, .55, .25);
  }
  return { STOPS, REST, SEA, BOAT, M, dM, laneX, edgeL, edgeR, strip, place, counter, coin, tide, LW, U, TOP, BASE, mix, clamp, ease };
})();
