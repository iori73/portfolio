/**
 * PROTOTYPE — ways to draw the same hero simulation. The motion (spread → fill → pattern) is unchanged; only how
 * the particles / trail map are put on screen differs. Each renderer paints the whole frame (background included).
 * S is the engine's sim: x, y (cells), d (heading), on (active), T (trail map GW×GH), pat (pattern template), morph.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

type Sim = any;
export type Renderer = (g: CanvasRenderingContext2D, S: Sim, scale: number, CS: number) => void;

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tone = (v: number) => { const t = Math.max(0, v - 0.05); return Math.min(1, (t / (t + 0.22)) * 1.35); };

/**
 * Where the particles actually are, as a soft density map (count per cell, two 3x3 box blurs), painted into a
 * GW×GH offscreen image with `color(v)` → [r,g,b,a]. v is the local share of occupied cells (0..1): a line the
 * particles walk reads ~0.3–0.6, empty ground 0. (The engine's trail map is not used: while the pattern forms it
 * carries a strong pull toward the template, which saturates into a filled stencil.)
 */
function trailImage(S: Sim, color: (v: number, i: number) => [number, number, number, number], passes = 2) {
  const GW = S.GW, GH = S.GH, N = GW * GH;
  if (!S._off) {
    S._off = document.createElement('canvas'); S._off.width = GW; S._off.height = GH;
    S._img = S._off.getContext('2d').createImageData(GW, GH);
    S._da = new Float32Array(N); S._db = new Float32Array(N);
  }
  const A = S._da as Float32Array, B = S._db as Float32Array;
  A.fill(0);
  for (let i = 0; i < S.x.length; i++) if (S.on[i]) { const c = S.c[i]; if (c >= 0 && c < N) A[c] += 1; }
  const blur = (src: Float32Array, dst: Float32Array) => {
    for (let y = 0; y < GH; y++) {
      const y0 = y > 0 ? y - 1 : 0, y1 = y < GH - 1 ? y + 1 : y;
      for (let x = 0; x < GW; x++) {
        const x0 = x > 0 ? x - 1 : 0, x1 = x < GW - 1 ? x + 1 : x;
        dst[y * GW + x] = (src[y0 * GW + x0] + src[y0 * GW + x] + src[y0 * GW + x1] + src[y * GW + x0] + src[y * GW + x] + src[y * GW + x1] + src[y1 * GW + x0] + src[y1 * GW + x] + src[y1 * GW + x1]) / 9;
      }
    }
  };
  for (let k = 0; k < passes; k++) { blur(A, B); blur(B, A); }
  const data = S._img.data as Uint8ClampedArray;
  for (let i = 0, p = 0; i < N; i++, p += 4) {
    const c = color(Math.min(1, A[i] * 1.6 * (passes > 2 ? 1.25 : 1)), i);
    data[p] = c[0]; data[p + 1] = c[1]; data[p + 2] = c[2]; data[p + 3] = c[3];
  }
  S._off.getContext('2d').putImageData(S._img, 0, 0);
  return S._off as HTMLCanvasElement;
}

function size(g: CanvasRenderingContext2D, S: Sim, scale: number) { return { W: S.w * scale, H: S.h * scale }; }

/** 墨の糸 — the trail map itself, as continuous ink threads on paper (no dots) */
const sumi: Renderer = (g, S, scale) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#eeeeec'; g.fillRect(0, 0, W, H);
  const img = trailImage(S, (v) => [24, 24, 26, Math.round(235 * tone(v))]);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, W, H);
};

/** 金と藍 — gold threads glowing on indigo (kintsugi gold, aizome blue) */
const kinAi: Renderer = (g, S, scale) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#0f1c33'; g.fillRect(0, 0, W, H);
  const img = trailImage(S, (v) => [246, 220, 158, Math.round(235 * smooth(0.45, 0.95, tone(v)))]);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.globalCompositeOperation = 'lighter';
  g.filter = `blur(${8 * scale}px)`; g.globalAlpha = 0.7; g.drawImage(img, 0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.filter = 'none'; g.globalAlpha = 0.92; g.drawImage(img, 0, 0, W, H);
  g.globalAlpha = 1;
};

/** 刺し子 — every particle is a short stitch along its heading, white thread on indigo cloth */
const sashiko: Renderer = (g, S, scale, CS) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#1c2a48'; g.fillRect(0, 0, W, H);
  const k = CS * scale, L = 2.6 * k, P = S.pat as Float32Array, m = S.morph;
  const on = new Path2D(), off = new Path2D();
  for (let i = 0; i < S.x.length; i += 2) {
    if (!S.on[i]) continue;
    const x = S.x[i] * k, y = S.y[i] * k, cx = Math.cos(S.d[i]) * L / 2, cy = Math.sin(S.d[i]) * L / 2;
    const path = m > 0 && P[S.c[i]] > 0.4 ? on : off;
    path.moveTo(x - cx, y - cy); path.lineTo(x + cx, y + cy);
  }
  g.lineCap = 'round'; g.lineWidth = 1.3 * scale;
  g.strokeStyle = 'rgba(244,239,227,' + (0.32 - 0.18 * m).toFixed(3) + ')'; g.stroke(off);
  g.strokeStyle = 'rgba(244,239,227,' + (0.32 + 0.6 * m).toFixed(3) + ')'; g.stroke(on);
};

/** 光跡 — long exposure: particles leave fading light trails, like a photograph of the slime mold's flow */
const koseki: Renderer = (g, S, scale, CS) => {
  const { W, H } = size(g, S, scale);
  g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  if (!S._kosekiInit) { g.globalAlpha = 1; g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, W, H); S._kosekiInit = true; }
  g.globalAlpha = 0.09; g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, W, H);
  const k = CS * scale, r = 0.75 * scale, P = S.pat as Float32Array, m = S.morph;
  const p = new Path2D();
  for (let i = 0; i < S.x.length; i += 2) {
    if (!S.on[i]) continue;
    if (m > 0.3 && P[S.c[i]] < 0.3 && i % 6) continue; // off the pattern, fewer as it forms
    const x = S.x[i] * k, y = S.y[i] * k; p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2);
  }
  g.globalAlpha = 0.55; g.fillStyle = '#f1ede4'; g.fill(p); g.globalAlpha = 1;
};

/** 絞り — the trail map in three indigo tones with soft, bled edges, like shibori tie-dye */
const shibori: Renderer = (g, S, scale) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, W, H);
  const img = trailImage(S, (v) => { const t = tone(v); return t > 0.82 ? [31, 58, 104, 235] : t > 0.55 ? [74, 106, 160, 205] : t > 0.25 ? [159, 179, 214, 150] : [0, 0, 0, 0]; });
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.filter = `blur(${1.4 * scale}px)`; g.drawImage(img, 0, 0, W, H); g.filter = 'none';
};

/** 線 — the walls of each tube as hairlines (two contour levels of the density): a pen drawing of the network */
const sen: Renderer = (g, S, scale) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, W, H);
  const img = trailImage(S, (v) => { const t = tone(v); const d = Math.abs(t - 0.5); return [20, 20, 22, Math.round(225 * (1 - smooth(0.0, 0.06, d)))]; }, 5);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, W, H);
};

/** density per cell (same map as trailImage, without painting), cached on the sim */
function densityMap(S: Sim, passes = 2) {
  trailImage(S, () => [0, 0, 0, 0], passes);
  return S._da as Float32Array;
}

/**
 * 点描 — hand-painted dots on a warm black ground. Nothing is regular: dots are scattered (dart throwing, a
 * minimum gap, no lattice), each is a slightly lumpy blob of its own size and tilt, and its paint varies a little
 * in hue and lightness. Where particles are dense, more dots show and the colour warms: blue at the thin edge,
 * orange in the body, yellow-green at the core, with the colours mixing at the borders like dabs of paint.
 * The blobs are pre-painted once as small sprites (paint body + slightly darker rim + a dull sheen).
 */
const PAINTS: [number, number, number][] = [ // hue, saturation, lightness
  [219, 62, 60], // blue
  [17, 76, 57], // orange
  [96, 46, 58], // green
  [56, 62, 60], // yellow
];
function paintSprites(S: Sim, rPx: number) {
  const key = Math.round(rPx * 4);
  if (S._spr && S._sprKey === key) return S._spr as HTMLCanvasElement[][];
  const out: HTMLCanvasElement[][] = [];
  const pad = Math.ceil(rPx * 0.5), size = Math.ceil(rPx * 2 + pad * 2);
  for (let c = 0; c < PAINTS.length; c++) {
    const row: HTMLCanvasElement[] = [];
    for (let v = 0; v < 10; v++) {
      const cv = document.createElement('canvas'); cv.width = cv.height = size;
      const x = cv.getContext('2d') as CanvasRenderingContext2D;
      const [h, sa, l] = PAINTS[c];
      const hh = h + (Math.random() - 0.5) * 12, ll = l + (Math.random() - 0.5) * 12, ss = sa + (Math.random() - 0.5) * 12;
      // lumpy outline: radius noise from a few low-frequency waves, closed with quadratic curves
      const n = 18, ph = [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28];
      const squash = 0.78 + Math.random() * 0.18, flat = Math.random() * 6.28;
      const pts: [number, number][] = [];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const dent = Math.max(0, Math.cos(a - flat)) ** 6 * 0.16;   // one side pressed a little flat
        const rr = rPx * (1 + 0.13 * Math.sin(2 * a + ph[0]) + 0.08 * Math.sin(3 * a + ph[1]) + 0.05 * Math.sin(5 * a + ph[2]) + 0.03 * Math.sin(7 * a + ph[3]) - dent);
        pts.push([size / 2 + Math.cos(a) * rr, size / 2 + Math.sin(a) * rr * squash]);
      }
      const path = new Path2D();
      const mid = (i: number) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      const m0 = mid(n - 1); path.moveTo(m0[0], m0[1]);
      for (let k = 0; k < n; k++) { const m = mid(k); path.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]); }
      x.fillStyle = `hsl(${hh} ${ss}% ${ll}%)`; x.fill(path);
      // paint pooled at the rim, a dull sheen off-centre
      x.save(); x.clip(path);
      x.lineWidth = rPx * (0.25 + Math.random() * 0.25); x.strokeStyle = `hsla(${hh} ${ss}% ${ll - 16}% / 0.4)`; x.stroke(path);
      for (let q = 0; q < 5; q++) { x.fillStyle = `hsla(${hh} ${ss}% ${ll + (Math.random() < 0.5 ? -18 : 14)}% / 0.22)`; x.beginPath(); x.ellipse(size / 2 + (Math.random() - 0.5) * rPx, size / 2 + (Math.random() - 0.5) * rPx, rPx * (0.1 + Math.random() * 0.18), rPx * (0.06 + Math.random() * 0.1), Math.random() * 3.14, 0, 6.29); x.fill(); }
      const gr = x.createRadialGradient(size / 2 - rPx * 0.3, size / 2 - rPx * 0.35, 0, size / 2, size / 2, rPx);
      gr.addColorStop(0, `hsla(${hh} ${ss}% ${ll + 16}% / 0.35)`); gr.addColorStop(1, 'hsla(0 0% 100% / 0)');
      x.fillStyle = gr; x.fillRect(0, 0, size, size);
      x.restore();
      row.push(cv);
    }
    out.push(row);
  }
  S._spr = out; S._sprKey = key;
  return out;
}
function grain(S: Sim, W: number, H: number) {
  if (S._grain && S._grain.width === Math.ceil(W)) return S._grain as HTMLCanvasElement;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(W); cv.height = Math.ceil(H);
  const x = cv.getContext('2d') as CanvasRenderingContext2D;
  x.fillStyle = '#15110e'; x.fillRect(0, 0, cv.width, cv.height);
  const img = x.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8; }
  x.putImageData(img, 0, 0);
  S._grain = cv; return cv;
}
const tenbyo: Renderer = (g, S, scale, CS) => {
  const { W, H } = size(g, S, scale);
  g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  g.drawImage(grain(S, W, H), 0, 0, W, H);
  const GW = S.GW, GH = S.GH, SP = 3.4; // typical gap between dots, in cells
  if (!S._dots) {
    // dart throwing with a minimum distance (an uneven, hand-placed scatter — no lattice)
    const minD = SP * 0.78, cell = minD / Math.SQRT2, gw = Math.ceil(GW / cell), gh = Math.ceil(GH / cell);
    const grid = new Int32Array(gw * gh).fill(-1); const P: number[] = [];
    const tries = Math.round((GW * GH) / (SP * SP) * 6);
    for (let t = 0; t < tries; t++) {
      const x = Math.random() * GW, y = Math.random() * GH, gx = (x / cell) | 0, gy = (y / cell) | 0;
      let ok = true;
      for (let yy = Math.max(0, gy - 2); yy <= Math.min(gh - 1, gy + 2) && ok; yy++) for (let xx = Math.max(0, gx - 2); xx <= Math.min(gw - 1, gx + 2); xx++) {
        const j = grid[yy * gw + xx]; if (j >= 0 && Math.hypot(P[j * 7] - x, P[j * 7 + 1] - y) < minD) { ok = false; break; }
      }
      if (!ok) continue;
      grid[gy * gw + gx] = P.length / 7;
      // x, y, show threshold, tint jitter, sprite variant, size, tilt
      P.push(x, y, Math.random(), Math.random(), Math.random(), 0.8 + Math.random() * 0.4, Math.random() * Math.PI);
    }
    S._dots = new Float32Array(P);
  }
  const D = S._dots as Float32Array, A = densityMap(S, 3);
  const B = g.getTransform(), dpr = Math.hypot(B.a, B.b) || 1;
  const k = CS * scale, r = SP * 0.3 * k, spr = paintSprites(S, r * dpr);   // sprites painted at screen resolution
  const sw = spr[0][0].width / dpr, half = sw / 2;
  for (let i = 0; i < D.length; i += 7) {
    const x = D[i], y = D[i + 1];
    const c = Math.min(GW - 1, x | 0) + Math.min(GH - 1, y | 0) * GW;
    const v = Math.min(1, A[c] * 3.2);
    if (v < 0.03 + D[i + 2] * 0.62) continue;
    const u = v + (D[i + 3] - 0.5) * 0.5;
    const ci = u < 0.4 ? 0 : u < 0.78 ? 1 : D[i + 4] < 0.5 ? 2 : 3;
    const sp = spr[ci][(D[i + 4] * 10) | 0], s = D[i + 5];
    const ca = s * Math.cos(D[i + 6]), sa = s * Math.sin(D[i + 6]), tx = x * k, ty = y * k;
    g.setTransform(B.a * ca + B.c * sa, B.b * ca + B.d * sa, B.a * -sa + B.c * ca, B.b * -sa + B.d * ca, B.a * tx + B.c * ty + B.e, B.b * tx + B.d * ty + B.f);
    g.globalAlpha = 0.86 + D[i + 3] * 0.14;
    g.drawImage(sp, -half, -half, sw, sw);
  }
  g.setTransform(B); g.globalAlpha = 1;
};

export type Variant = { id: string; title: string; en: string; renderer?: Renderer; stepsPerFrame?: number; body: string; refs: { label: string; url: string }[] };

export const VARIANTS: Variant[] = [
  { id: 'current', title: '現在', en: 'Current', body: '今の本番の描き方。粒子 3 つに 1 つを、大きさ 3 種の点で描く（12-01 に、点の塊が虫の群れに見える・集合体恐怖の人に辛い、という理由で間引いた）。比較の基準。', refs: [] },
  { id: 'sumi', title: '墨の糸', en: 'Ink threads', renderer: sumi,
    body: '粒子そのものではなく、粒子が通った跡（トレイル・マップ）を、墨の濃淡の連続した線として描く。点の塊が消え、粘菌の「管」がそのまま見える。動き・網・文様への変化は同じ。集合体恐怖の心配（点の群れ）も無くなる。Physarum の美しい作品の多くは、この描き方をしている。',
    refs: [{ label: 'Sage Jenson — Physarum（トレイル・マップを描く代表作と解説）', url: 'https://sagejenson.com/physarum' }, { label: 'Jeff Jones (2010) Characteristics of pattern formation… Physarum transport networks（元のモデル）', url: 'https://uwe-repository.worktribe.com/output/980579' }] },
  { id: 'kinai', title: '金と藍', en: 'Gold on indigo', renderer: kinAi,
    body: '墨の糸と同じ線を、藍の地に金で光らせる。藍染と金継ぎ（割れを金でつなぐ）の色。「つなぐ」という哲学とも重なる。光のにじみ（グロー）で、一目で引き込む力が一番強い。暗い地なので、白いサイトの中では強いアクセントになる。',
    refs: [{ label: 'Kintsugi（金継ぎ）', url: 'https://en.wikipedia.org/wiki/Kintsugi' }, { label: 'Indigo dye / aizome（藍染）', url: 'https://en.wikipedia.org/wiki/Indigo_dye' }, { label: 'Sage Jenson — 36 Points（色のある Physarum）', url: 'https://sagejenson.com/36points' }] },
  { id: 'sashiko', title: '刺し子', en: 'Sashiko stitches', renderer: sashiko,
    body: '粒子 1 つを、進む向きに沿った短い「ひと針」として描く。藍の布に白い糸。麻の葉は刺し子の代表的な柄なので、粒子が並んで文様になる瞬間が「縫い上がる」ように見える。点ではなく線なので、群れの印象も弱い。',
    refs: [{ label: 'Sashiko（刺し子）', url: 'https://en.wikipedia.org/wiki/Sashiko' }, { label: 'SASHIKO.LAB — What is Asanoha?（麻の葉の刺し子）', url: 'https://sashikolab.teachable.com/p/asanoha-hitomezashi' }] },
  { id: 'koseki', title: '光跡', en: 'Long exposure', renderer: koseki,
    body: '粒子が光の尾を引いて動く（長時間露光の写真のように、前のフレームを少しずつ消す）。流れそのものが見え、粘菌の「流動」が一番伝わる。文様ができると、線の上の光だけが残る。夜の地。',
    refs: [{ label: 'Tyler Hobbs — Flow Fields（流れを線で描く手法）', url: 'https://tylerxhobbs.com/words/flow-fields' }] },
  { id: 'shibori', title: '絞り', en: 'Shibori', renderer: shibori,
    body: '跡の濃さを藍の 3 段階に分け、縁を少しにじませる。絞り染めの、布に染みた藍の表情。網も文様も「染まった布」として現れ、日本の染織という出どころと直結する。',
    refs: [{ label: 'Shibori（絞り染め）', url: 'https://en.wikipedia.org/wiki/Shibori' }, { label: 'Katagami（型紙。文様の出どころ）', url: 'https://en.wikipedia.org/wiki/Katagami' }] },
  { id: 'sen', title: '線', en: 'Hairline', renderer: sen,
    body: '強く通った道だけを、細く鋭い線で描く。広がる間はほとんど見えず、網が強くなるほど線が「結晶する」。ペン画のような静けさ。いちばんミニマルで、サイトの白とも合う。',
    refs: [{ label: 'Sage Jenson — Physarum（パラメータで線の太さ・形が変わる）', url: 'https://sagejenson.com/physarum' }] },
  { id: 'tenbyo', title: '点描', en: 'Pointillist', renderer: tenbyo, stepsPerFrame: 1.2,
    body: '温かい黒の地に、絵の具で一つずつ置いたような点。点の位置はばらばら（格子にしない）で、形は少しいびつ、大きさと向きも一つずつ違い、絵の具の色も少しずつ揺れる。丸は人の手で描いたように少し崩れ、片側が少し平ら。動きは他の版の約 6 割の速さで、少しゆっくり育つ。粒子が濃い所ほど点が増え、色が温かくなる。薄い縁は青、中ほどは橙、芯は黄緑。境目では色が混ざり合う。網も文様も、手で打った色の粒の集まりとして現れる。',
    refs: [{ label: '参考にした作品（Pinterest）', url: 'https://jp.pinterest.com/pin/257690409914689559/' }, { label: 'Mike Bostock — Poisson-Disc Sampling（点を等間隔に散らす方法）', url: 'https://bost.ocks.org/mike/algorithms/' }, { label: 'Pointillism（点描）', url: 'https://en.wikipedia.org/wiki/Pointillism' }] },
];
