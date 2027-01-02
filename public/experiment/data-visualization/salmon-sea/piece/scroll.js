// 鮭の海 スクロール版 / The salmon's sea, read by scrolling
// 時間では動かない。画面のすべてはスクロール位置だけで決まり、戻れば逆に戻る。
// Nothing runs on a clock. Every frame depends only on the scroll position, so scrolling back undoes it.
// 線は水温15.6℃の境目。鮭の通り道ではない。一度描いた線は動かさない。
// Lines are the 15.6 °C edge, not salmon routes. A line, once drawn, never moves.

// ---- ここを変えて遊ぶ / Change these ----
const C = { table: '#c2d5d3', paper: '#efe5cf', ink: '#10224f', south: '#3a76a6', north: '#1b4f88', old: '#86b6d6', cream: '#fdf4e0', area: '#f7c94f' };
const GLIDE = 90;      // 手の動きへの追いつき方（ミリ秒）。0で完全に直結 / catch-up time in ms, 0 = locked to the wheel
const FULL = .82;    // 45年の章のどこで45本がそろうか。残りは「2022年から」を読む間 / where in the chapter all 45 lines are in; the rest is time to read
const TILT = .2;       // 並んだ料理の傾きの最大（ラジアン）。0でまっすぐ / how far dishes may tilt, in radians
const NEW = 5;         // 「2022年から」で残す新しい線の数 / how many recent lines stay bright
const HEAD = [.46, .62]; // 魚が消え始めるところと消え終わるところ。0で文字が止まり、.3で線に着く / where the fish starts and ends its fade; words rest at 0, it arrives at .3
// 上を向いた魚。体と尾だけ。鼻先が(x, y)、sは尾の振れ / a fish heading up: body and tail only. (x, y) is its nose, s sways the tail
function swim(g, x, y, l, s) { g.save(); g.translate(x, y); g.scale(l, l); const t = s * .5; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.15, .1, .25, .32, .17, .52); g.bezierCurveTo(.13, .63, .07 + t * .5, .7, .05 + t * .8, .76); g.quadraticCurveTo(.12 + t, .86, .23 + t * 1.3, 1); g.quadraticCurveTo(.08 + t, .96, t, .9); g.quadraticCurveTo(-.08 + t, .96, -.23 + t * 1.3, 1); g.quadraticCurveTo(-.12 + t, .86, -.05 + t * .8, .76); g.bezierCurveTo(-.07 + t * .5, .7, -.13, .63, -.17, .52); g.bezierCurveTo(-.25, .32, -.15, .1, 0, 0); g.fill(); g.restore(); }
// -----------------------------------------
const $ = (id) => document.getElementById(id), Y = DATA.years, N = Y.length, FIRST = DATA.decades['1982-1991'], LAST = DATA.decades['2017-2026'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const part = (p, a, b) => clamp((p - a) / (b - a));   // 進み具合の一部分を0〜1に / a slice of progress
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SANS = '"Nunito Sans","BIZ UDPGothic","Hiragino Sans",sans-serif', HEADF = SANS + ' ', HW = 700, HS = .9;
// 言語。文章はHTMLに両方あり、ここでは絵の中の文字を選ぶ / Language. Both texts live in the HTML; T() picks the words drawn on the canvases
let lang = 'ja'; try { if (localStorage.getItem('salmon-lang') === 'en') lang = 'en'; } catch { /* 覚えられない環境では日本語から / no storage: start in Japanese */ }
const T = (ja, en) => (lang === 'en' ? en : ja);
let sy = scrollY, last = 0, awake = false, picked = 0, L = {}, art = null, mute = false;

// ---- 位置 / Where things are ----
const chapters = [...document.querySelectorAll('main>section')], steps = [...document.querySelectorAll('.step[id]')], years = $('years');
function measure() {
  const top = (e) => e.getBoundingClientRect().top + scrollY, rest = parseFloat(getComputedStyle(document.querySelector('.in')).top), end = document.documentElement.scrollHeight - innerHeight;
  L = { rest, end, at: {} };
  for (const e of [...steps, years]) L.at[e.id] = [top(e) - rest, e.offsetHeight];
  L.ch = chapters.map((e) => clamp((top(e) - (e.id === 'c-slice' ? 0 : rest)) / end));
  L.all = top($('c-all')) + $('c-all').offsetHeight - innerHeight;   // 全部の絵が見える位置 / where every picture is in view
  const links = $('track').querySelectorAll('a'); links.forEach((a, i) => { const b = L.ch[i + 1] ?? 1; a.style.setProperty('--a', L.ch[i]); a.style.setProperty('--b', b); a.classList.toggle('far', L.ch[i] > .72); });
  [...$('ticks').children].forEach((t, k) => { t.v = (L.at.years[0] + L.at.years[1] * FULL * k / (N - 1)) / end; t.style.setProperty('--p', t.v); });
}
// その場面の文字が止まる位置に着いたら0、次の文字が着いたら1 / 0 when a step's words come to rest, 1 when the next ones do
const at = (id) => clamp((sy - L.at[id][0]) / L.at[id][1]), since = (id) => (sy - L.at[id][0]) / innerHeight;
// 目盛り / Rail
$('track').insertAdjacentHTML('beforeend', chapters.map((e) => `<a href="#${e.id}"></a>`).join(''));
$('ticks').innerHTML = '<i></i>'.repeat(N); $('track').append($('here'));
$('track').onclick = (e) => { const i = [...$('track').querySelectorAll('a')].indexOf(e.target.closest('a')); if (i < 0) return; e.preventDefault(); scrollTo({ top: chapters[i].id === 'c-all' ? L.all : chapters[i].id === 'c-next' ? Math.min(L.end, Math.ceil($('c-next').getBoundingClientRect().top + scrollY)) : Math.ceil(L.ch[i] * L.end) + 1, behavior: calm ? 'auto' : 'smooth' }); };
function rail() {
  const v = clamp(scrollY / L.end); $('track').style.setProperty('--now', v);
  let c = 0; L.ch.forEach((p, i) => { if (v >= p - 1e-4) c = i; });
  $('track').querySelectorAll('a').forEach((a, i) => (i === c ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  for (const t of $('ticks').children) t.classList.toggle('on', v >= t.v - 1e-5);
  const y = (scrollY - L.at.years[0]) / L.at.years[1], on = y >= 0 && y < 1; $('here').className = on ? 'year' : ''; $('here').textContent = on ? Y[clamp(Math.ceil(1 + y / FULL * (N - 1)) - 1, 0, N - 1)].year : '';
  const H = $('track').clientHeight; $('track').querySelectorAll('a').forEach((a, i) => a.classList.toggle('under', on && innerWidth > 859 && Math.abs((L.ch[i] - v) * H + 11) < 23));   // 年の札に隠れる名前は引っこめる / no half-covered names
}

// ---- 描く土台 / Drawing basics ----
function fit(cv) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = g.lineCap = 'round'; return { g, w, h, d }; }
let sea, plates, fish;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), OLD = hex(C.old), CREAM = hex(C.cream), blend = (k) => `rgb(${OLD.map((v, j) => Math.round(mix(v, CREAM[j], k)))})`;
const geo = (lon, lat) => { const r = 12.742 * Math.sin((90 - lat) * Math.PI / 360), a = (lon - 180) * Math.PI / 180; return [r * Math.sin(a), r * Math.cos(a)]; };   // EPSG:3571と同じ、北極が中心の図法 / same projection as the data
const atX = (l, x) => { for (let j = 2; j < l.length; j += 2) if ((l[j - 2] - x) * (l[j] - x) <= 0 && l[j] !== l[j - 2]) return mix(l[j - 1], l[j + 1], (x - l[j - 2]) / (l[j] - l[j - 2])); return l[1]; };

// ---- 地図 / Map ----
let X, Yy, S;
function camera(k) {   // k=0 全体、1 束に寄る / 0 the whole ocean, 1 close to the band
  const { w, h } = sea, tall = w / h < 1.05, s0 = Math.max(w / (tall ? 8.6 : 9.4), h / 9), s1 = w / (tall ? 6.1 : 6.6);
  S = s0 * (s1 / s0) ** k; const cx = mix(-.32, -.02, k), cy = mix(4.45, 4.72, k), top = mix(Math.min(h * .44, s0 * 3.1), Math.min(h * .5, s1 * 3), k);
  X = (x) => w / 2 + (x - cx) * S; Yy = (y) => top + (y - cy) * S;
}
function trace(g, l, to = 1, gaps = []) {
  const n = l.length / 2 - 1, m = to * n; g.beginPath(); g.moveTo(X(l[0]), Yy(l[1]));
  for (let i = 1; i <= Math.ceil(m); i++) { const f = Math.min(1, m - i + 1), x = mix(l[2 * i - 2], l[2 * i], f), y = mix(l[2 * i - 1], l[2 * i + 1], f); gaps.includes(i - 1) ? g.moveTo(X(x), Yy(y)) : g.lineTo(X(x), Yy(y)); }
}
function line(l, { to = 1, col = C.cream, w = 1, a = 1, gaps } = {}) { if (to <= 0 || a <= 0) return; const g = sea.g; trace(g, l, to, gaps); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; }
function label(s, x, y, { a = 1, col = C.cream, size = 14, font = SANS, align = 'center', pill, space = 0, keep } = {}) {
  if (a <= 0 || mute && !keep) return; const g = sea.g; g.save(); g.globalAlpha = a; g.font = `${font === HEADF ? HW : 400} ${font === HEADF ? size * HS : size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; if (space && 'letterSpacing' in g) g.letterSpacing = space + 'px';
  if (pill) { const w = g.measureText(s).width + 22; g.fillStyle = pill; g.beginPath(); g.roundRect(x - w / 2, y - 13, w, 26, 13); g.fill(); }
  g.fillStyle = col; g.fillText(s, x, y + 1); g.restore();
}
// 塗りの西の端は北海道と樺太の陸の下を通す。日本海は塗らない / the fill's western side runs under Hokkaido and Sakhalin; the Sea of Japan is left out
const WEST = [[133, 58], [134.5, 53], [140.3, 52.6], [142.8, 52.4], [142.6, 50], [142.3, 47.5], [142.1, 45.95], [141.95, 45.4], [142.6, 43.6], [143.6, 43]].map((q) => geo(...q));
const LAND = DATA.land, JAPAN = (() => {   // 北海道 本州 四国 九州 / the four main islands
  const near = [[-3.334, 4.265], [-4.54, 4.022], [-4.351, 4.229], [-2.82, 4.084]], P = LAND.filter((p) => near.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .002));
  const xs = P.flatMap((p) => p.filter((_, j) => !(j % 2))), ys = P.flatMap((p) => p.filter((_, j) => j % 2)), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return { P, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: b[2] - b[0], h: b[3] - b[1] };
})();
function drawSea() {
  const { g, w, h } = sea, you = since('s-you') > -.7;
  const pe = at('s-edge'), py = at('years'), p1 = at('s-mean'), pk = at('s-km'), pa = at('s-area');
  camera(you ? 1 : ease(part(pe, .72, 1)) * (1 - ease(part(pk, .72, 1)))); const small = w < 560, fs = small ? 12 : 14;
  g.fillStyle = C.south; g.fillRect(0, 0, w, h);
  // 濃い青は1982年の境目の北。最初の線を描き終えてから染まり、そのあとは動かない / Deep blue: north of the 1982 edge. Dyed once, then fixed
  const dye = you ? 1 : ease(part(pe, .42, .72));
  if (dye > 0) { trace(g, Y[0].line); g.lineTo(X(Y[0].line.at(-2)), -9); g.lineTo(X(-3.2), -9); for (const q of WEST) g.lineTo(X(q[0]), Yy(q[1])); g.closePath(); g.globalAlpha = dye; g.fillStyle = C.north; g.fill(); g.globalAlpha = 1; }
  const deep = g.createLinearGradient(0, Yy(5.4), 0, Math.max(h, Yy(6.6))); deep.addColorStop(0, '#1b4f8800'); deep.addColorStop(1, '#1b4f8880'); g.fillStyle = deep; g.fillRect(0, 0, w, h);   // 下へぼかす / a printmaker's gradation
  g.globalAlpha = .55; g.globalCompositeOperation = 'soft-light'; g.drawImage(sea.wash ||= DISHES.ground(w, h, '#808080', { a: 2.6, seedy: 3 }), 0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;   // 海も平らに塗らない / the sea is hand-laid too
  // 年の線：1本ずつ引かれ、引かれた場所に残る / One line a year, drawn where it belongs, and left there
  const run = you ? N : pe < 1 ? ease(part(pe, .04, .42)) : 1 + py / FULL * (N - 1), recent = you ? 0 : ease(part(py, FULL - .01, FULL + .05)), quiet = you ? .62 : ease(part(p1, 0, .2)) * .62;
  const live = clamp(run, 0, N);
  for (let k = 0; k < Math.min(N, Math.ceil(run)); k++) {
    const to = clamp(run - k), age = k / (N - 1), fresh = to < 1 ? 1 : clamp(1 - (live - k - 1) / 2.2) * (1 - ease(part(py, FULL, FULL + .05)) * (k < N - NEW ? 1 : 0)), late = recent && k >= N - NEW ? recent * (1 - quiet / .62) : 0;
    line(Y[k].line, { to: k ? ease(to) : to, gaps: Y[k].gaps, col: blend(Math.max(age ** 1.5 * .85, fresh, late)), w: Math.max(1.15, fresh * 2.8, late * 2.2), a: (mix(.92, .55, late ? 0 : recent)) * (1 - quiet) });
  }
  // 10年の平均 / Ten-year means
  if (!you && p1 > 0) {
    const a1 = part(p1, .1, .45), a2 = part(p1, .5, .85);
    if (pa > 0) { const u = ease(part(pa, .02, .2)); g.globalAlpha = u; g.fillStyle = C.area; trace(g, FIRST); for (let j = LAST.length - 2; j >= 0; j -= 2) g.lineTo(X(LAST[j]), Yy(LAST[j + 1])); g.closePath(); g.fill(); g.globalAlpha = 1; }
    line(FIRST, { to: a1, w: 3, col: C.old }); line(LAST, { to: a2, w: 3 });
    const xl = small ? .75 : 1.15; label(T('最近の10年', 'Last ten years'), X(xl), Yy(atX(LAST, xl)) - 22, { a: part(a2, .8, 1), size: fs, col: C.ink, pill: C.cream }); label(T('はじめの10年', 'First ten years'), X(xl), Yy(atX(FIRST, xl)) + 24, { a: part(a1, .8, 1), size: fs, col: C.ink, pill: C.old });
    // 距離 / the distance
    const u = ease(part(pk, .02, .3)) * (1 - ease(part(pa, 0, .12))), x = geo(170, 48)[0], y0 = Yy(atX(FIRST, x)), y1 = Yy(atX(LAST, x));
    if (u > 0) { const gap = y0 - y1, len = Math.min(34, Math.max(16, gap * .88)), gone = ease(part(pk, ...HEAD)), nose = mix(y0, y1 + 3, u); g.strokeStyle = C.cream; g.lineWidth = 2; if (gone > 0) { g.globalAlpha = gone; g.beginPath(); g.moveTo(X(x), y0); g.lineTo(X(x), y1); g.stroke(); }
      // 魚は「北へ」を伝える間だけ。線に着いて少し読み進むと、測った距離の棒に入れ替わる / the fish only says "north": a little after arrival it gives way to the measured length
      const seen = Math.min(1, u * 3) * (1 - gone); if (seen > 0) { g.globalAlpha = seen; g.fillStyle = C.cream; swim(g, X(x), nose, len, .22 * Math.sin(u * Math.PI * 3)); } g.globalAlpha = 1; }
    if (pa > 0) label(T('面積 約153万km²', 'About 1.53 million km²'), X(small ? .3 : -.15), Yy(atX(FIRST, small ? .3 : -.15)) + (small ? 54 : 30), { a: ease(part(pa, .06, .2)), size: small ? 14 : 20 });
    label(T('約240km', small ? '~240 km' : 'About 240 km'), X(x), y1 - (small ? 34 : 62), { a: part(u, .7, 1), size: mute ? 32 : small ? 20 : 34, font: HEADF, keep: true });
  }
  // 選んだ年 / The chosen year
  if (you) {
    line(LAST, { w: 1.8, col: C.cream, a: .9 }); line(Y[picked].line, { w: 7, col: C.north, gaps: Y[picked].gaps }); line(Y[picked].line, { w: 4, gaps: Y[picked].gaps });
    const north = Y[picked].km <= 0, xa = small ? .7 : 1.15, xb = small ? -.6 : -.75, hi = (x) => Math.min(Yy(atX(LAST, x)), Yy(atX(Y[picked].line, x))), lo = (x) => Math.max(Yy(atX(LAST, x)), Yy(atX(Y[picked].line, x)));
    stem(X(xa), Yy(atX(LAST, xa)), north ? lo(xa) + 32 : hi(xa) - 32); stem(X(xb), Yy(atX(Y[picked].line, xb)), north ? hi(xb) - 32 : lo(xb) + 32);
    label(T('最近10年の平均', 'Last ten years, average'), X(xa), north ? lo(xa) + 32 : hi(xa) - 32, { size: fs, pill: C.ink }); label(T(`${Y[picked].year}年`, `${Y[picked].year}`), X(xb), north ? hi(xb) - 32 : lo(xb) + 32, { size: small ? 13 : 16, col: C.ink, pill: C.cream });
  }
  // 陸 / Land
  const isle = you ? 0 : 1 - ease(part(pe, .72, .9));   // ハワイは年の数字と重なる場面だけ消す / Hawaii steps aside while the year is shown
  g.fillStyle = C.paper; for (const p of LAND) { if (p[1] > 5.8) { if (!isle) continue; g.globalAlpha = isle; } g.beginPath(); for (let j = 0; j < p.length; j += 2) g.lineTo(X(p[j]), Yy(p[j + 1])); g.fill(); g.globalAlpha = 1; }
  const n = g.createLinearGradient(0, Yy(1.75), 0, Yy(2.5)); n.addColorStop(0, C.paper); n.addColorStop(1, '#efe5cf00'); g.fillStyle = n; g.fillRect(0, 0, w, Yy(2.5));
  // 名前 / Names
  const pm = since('s-map'), name = you ? .9 : ease(part(pm, -.5, -.1)), put = (s, lon, lat, o) => { const [x, y] = geo(lon, lat); label(s, X(x), Yy(y), { size: fs, a: name, ...o }); };
  put(T('カムチャツカ半島', 'Kamchatka'), 155, 55.6, { align: 'right', a: name * clamp((S - 112) / 8) }); if (X(geo(144.6, 36.3)[0]) > 14) put(T('日本', 'Japan'), 144.6, 36.3, { align: 'left' });
  if (!you) { const b = 1 - ease(part(pe, 0, .1)); put(T('ベーリング海', 'Bering Sea'), 181, 57.6, { a: name * b }); put(T('アラスカ湾', 'Gulf of Alaska'), small ? T(219, 224) : 216, small ? T(55.4, 54.8) : 56, { a: name * b }); }   // 文に出てくる海の名前 / the seas named in the text
  if (!you) put(T('北太平洋', 'North Pacific'), 184, 36.5, { size: small ? T(22, 20) : T(40, 34), font: HEADF, space: small ? T(10, 2) : T(26, 5), a: name * (1 - ease(part(pe, 0, .1))) });
  // 最初の線の名前 / Name the first line
  if (!you) { const u = ease(part(pe, .36, .46)) * (1 - ease(part(py, .02, .05))), x = small ? .2 : .3; label(T('水温15.6℃の境目 1982年9月', 'The 15.6 °C edge, September 1982'), X(x), Yy(atX(Y[0].line, x)) + (small ? 20 : 28), { a: u, size: small ? 13 : 16 }); }
  // いま描いている年 / The year being drawn
  const big = !you ? ease(part(py, .012, .03)) * (1 - ease(part(p1, 0, .1))) : 0, now = Y[clamp(Math.ceil(run) - 1, 0, N - 1)].year;
  if (big > 0) { const z = Math.min(w * .16, h * .19, 150); label(String(now), w - (mute ? w * .05 : small ? 16 : 34), h - z * .5 - (small ? 4 : 16), { a: big, size: z, font: HEADF, align: 'right', keep: true }); label(T('9月', 'September'), w - (small ? 20 : 40), h - z * 1.12 - (small ? 4 : 16), { a: big, size: small ? 14 : 20, align: 'right' }); }
  // 帯と日本4つは同じ色。同じ広さだと見て分かるように / the strip and the four Japans share one colour because they share one area
  if (!you && pa > 0) {
    const floor = Yy(5.3) + 10, room = h - floor - 14, jw = JAPAN.w * S, jh = JAPAN.h * S, cols = room > jh * 2.1 && w < jw * 4.2 ? 2 : 4, rows = 4 / cols, pitch = Math.min(jw * 1.04, (w - 24) / cols), y0 = floor + (room - rows * jh * 1.05) / 2 + jh / 2;
    for (let k = 0; k < 4; k++) { const u = ease(part(pa, .12 + k * .11, .2 + k * .11)); if (!u) continue; g.globalAlpha = u; g.fillStyle = C.area; const x = w / 2 + ((k % cols) - (cols - 1) / 2) * pitch, y = y0 + Math.floor(k / cols) * jh * 1.05;
      for (const p of JAPAN.P) { g.beginPath(); for (let j = 0; j < p.length; j += 2) g.lineTo(x + (p[j] - JAPAN.cx) * S, y + (p[j + 1] - JAPAN.cy) * S); g.fill(); } g.globalAlpha = 1; }
  }
}
function stem(x, a, b) { if (mute) return; const g = sea.g; g.strokeStyle = C.cream; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); }

// ---- 切り身：近くで見た1枚から離れると、いろいろな鮭料理が神経衰弱のように並ぶ / Step back from one slice to a table of many dishes, laid out like a game of pairs ----
// 並びは毎回同じ。まんなかは切り身で、同じ料理は上下左右と斜めの2つ先まで重ならない / Fixed layout; the same dish never sits within two cells of itself
const DEAL = (() => {
  let s = 20261231; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, at = new Map(), used = new Map(DISHES.LIST.map((d) => [d, 0])), cells = [];
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) cells.push([i, j]);
  cells.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (const [i, j] of cells) {
    const near = (n) => { const o = new Set(); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) o.add(at.get(`${i + x},${j + y}`)); return o; };
    let pool = DISHES.LIST.filter((d) => !near(2).has(d)); if (!pool.length) pool = DISHES.LIST.filter((d) => !near(1).has(d));
    const least = Math.min(...pool.map((d) => used.get(d))); pool = pool.filter((d) => used.get(d) <= least);
    const d = i || j ? pool[Math.floor(rnd() * pool.length)] : DISHES.LIST.find((d) => d[0] === 'raw'); at.set(`${i},${j}`, d); used.set(d, used.get(d) + 1);
  }
  return at;
})();
let turn = 0;   // 作り直しのとき、古い下ごしらえを止める / cancels stale preparation after a resize
function makeArt() {
  const { w, h, d } = plates, cols = w < 560 ? 5 : 7, r = w / cols / 2.3, R = Math.min(w * .43, h * .62);
  art = { r, R, big: DISHES.image('raw', Math.min(900, R * d)), ground: DISHES.ground(w, h, C.table, { a: .75 }), lo: {}, hi: {} };
  // 料理は手のあいた時に1品ずつ描いておく。まず小さい絵、次に近くで見る大きい絵 / dishes are drawn in idle moments: small versions first, then large
  const mine = ++turn, a = art, keys = DISHES.LIST.map((q) => q[0]), jobs = [...keys.map((k) => ['lo', k, r * d * 1.15]), ...keys.filter((k) => k !== 'raw').map((k) => ['hi', k, Math.min(420, R * .75 * d)])], idle = window.requestIdleCallback || ((f) => setTimeout(f, 12));
  const next = () => { if (mine !== turn) return; if (!jobs.length) { REWIND.prepare(w, h, d); a.done = true; allOld(); wake(); return; } const [set, k, u] = jobs.shift(); a[set][k] = DISHES.image(k, u); wake(); idle(next); }; idle(next);
}
function drawPlates() {
  const { g, w, h, d } = plates; if (!art) makeArt(); const fade = ease(part(at('s-but'), .08, .5)); plates.g.canvas.style.opacity = 1 - fade; if (fade === 1) return; const back = at('s-back'); if (back > 0) { REWIND.draw(g, w, h, d, back, art, DEAL, T, SANS, C.ink, TILT, calm); return; } g.imageSmoothingQuality = 'high'; g.drawImage(art.ground, 0, 0, w, h);
  const p = ease(clamp((sy - innerHeight * .08) / (L.at['s-back'][0] - innerHeight * .1))), q = art.R * (art.r / art.R) ** p, px = 2.3 * q, py = 1.64 * q * mix(1.3, 1, clamp(p * 1.6)), cx = w / 2, cy = h / 2 + q * .06, near = q > art.r * 1.25, B = DISHES.BOX;
  const nx = Math.min(8, Math.ceil(w / px / 2)), ny = Math.min(8, Math.ceil(h / py / 2)), name = part(q, 76, 100) * (1 - part(q, art.R * .55, art.R * .8));
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
    const [key, ja, en] = DEAL.get(`${i},${j}`), x = cx + i * px, y = cy + j * py, o = near ? (key === 'raw' ? art.big : art.hi[key] || art.lo[key]) : art.lo[key];
    if (o) { g.save(); g.translate(x, y); g.rotate(i || j ? TILT * Math.sin(i * 12.9 + j * 78.2) : 0); g.drawImage(o, B[0] * q, B[1] * q, (B[2] - B[0]) * q, (B[3] - B[1]) * q); g.restore(); }   // 傾きは席ごとに決まっている / each seat has its own fixed tilt
    if (name && !mute) { g.globalAlpha = name; g.fillStyle = C.ink; g.font = `14px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T(ja, en), x, y + .86 * q); g.globalAlpha = 1; }
  }
}

// ---- 写らないもの / What is not shown ----
// 川から沖までの1枚の絵（life.js）。先に塗った海面だけ、次にほかの要因がそれぞれの場所に現れる / one picture from river to open sea: first the painted surface, then the other causes, each in its place
const CAUSES = [   // [層, 名前, 説明, 横, 縦] 位置は絵に対する割合 / positions as fractions of the picture
  ['paint', ['水温', 'Temperature'], [['この作品が描いた', '沖の海面'], ['The open sea surface', 'this piece shows']], .8, .285], ['hatch', ['ふ化放流', 'Hatcheries'], [['人が育てた稚魚を', '川へ放す'], ['Fry raised by people', 'and released in rivers']], .17, .565],
  ['coast', ['沿岸の環境', 'The coast'], [['稚魚が育つ海の', '水温や餌'], ['Heat and food', 'where the fry grow']], .4, .69], ['food', ['餌', 'Food'], [['沖でほかのサケ類と', '取り合うとされる'], ['May be contested', 'with other salmon']], .83, .8]];
function drawLife() {
  const { g, w, h, d } = fish, A = fish.art, q = LIFE.PAD, o = since('s-only'), t = since('s-other'), small = w < 560; g.clearRect(0, 0, w, h);
  const put = (c) => g.drawImage(c, -q, -q, w + q * 2, h + q * 2); put(A.get('base'));
  CAUSES.forEach(([key, name, note, fx, fy], k) => {
    const a = k ? ease(part(t, -.3 + k * .16, -.12 + k * .16)) : ease(part(o, -.62, -.1)); if (!a) return; g.save();
    if (k) g.globalAlpha = a; else { g.beginPath(); const e = w * mix(A.x0 - .05, 1.06, a); g.moveTo(0, 0); for (let i = 0; i <= 48; i++) g.lineTo(e + w * .012 * (Math.sin(i * 2.4) + Math.sin(i * 5.3)), h * (.4 + i * .0035)); g.lineTo(0, h); g.clip(); } put(A.get(key)); g.restore();   // 海面は筆で引くように左から / the surface is brushed on from the left
    if (mute) return; g.save(); g.globalAlpha = k ? a : part(a, .55, 1); g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${HW} ${(small ? 17 : 24) * HS}px ${HEADF}`; g.fillText(T(...name), w * fx, h * fy);
    g.font = `${small ? 12 : 14}px ${SANS}`; T(...note).forEach((s, i) => g.fillText(s, w * fx, h * fy + (small ? 19 : 26) + i * (small ? 16 : 20))); g.restore();
  });
}

const later = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 300);
// ---- 全体 / Overview ----
// 場面はスクロール位置だけで決まるので、その位置を渡せば同じ絵がそのまま小さく描ける。一度だけ描いて置く
// Every scene is a function of the scroll position, so handing it a position paints the same picture small. Each is painted once and left
const ALL = [   // [場面, その中の位置, 絵の種類, 文のある場所] / [scene, how far into it, which painter, where its line is]
  ['s-many', .97, 'plates'], ['s-back', calm ? .5 : .36, 'plates'], ['s-edge', .01, 'sea', '#s-map'], ['s-edge', .7, 'sea'], ['years', .9, 'sea', '.y:last-child'], ['s-km', .66, 'sea'], ['s-area', .62, 'sea'], ['s-only', .45, 'fish'], ['s-you', .3, 'sea']];
const all = ALL.map(([id, f, kind, from = '#' + id], k) => {
  const a = document.createElement('a'), cv = document.createElement('canvas'), name = document.createElement('span'); a.href = '#' + id; cv.setAttribute('aria-hidden', 'true');
  for (const q of document.querySelectorAll(`${from} .in>[lang]`)) { const s = document.createElement('span'), say = q.querySelector('.say'); s.lang = q.lang; s.innerHTML = say.innerHTML.replace(/<br>/g, k === 2 && q.lang === 'ja' ? '　' : '<wbr>').replace(/約\d+km|日本およそ\d+つ分/g, '<span class="n">$&</span>'); name.append(s); }
  a.append(cv, name); $('all').append(a); const o = { a, cv, id, f, kind, name, old: true, k };
  a.onclick = (e) => { e.preventDefault(); const [t, n] = L.at[id]; scrollTo({ top: k === 2 ? L.at['s-map'][0] + .45 * L.at['s-map'][1] : t + (k === 0 ? .5 : innerWidth < 860 && (k === 3 || k === 5) ? .44 : f) * n, behavior: 'auto' }); sy = scrollY; wake(); }; return o;
});
function allOld() { for (const o of all) o.old = true; }
// ふちは筆の終わり。上下はほぼまっすぐ、左右は毛の筋ごとにずれる / the edges are where a brush stopped: nearly straight above and below, bristle by bristle at the sides
function brushed(g, w, h, u, n) {
  const r = (i, q) => Math.sin(i * 1.9 + n * q) + Math.sin(i * 4.7 + n) + Math.sin(i * .63 + n * 2), m = Math.round(h / u / 2.6); g.globalCompositeOperation = 'destination-in'; g.beginPath();
  for (let i = 0; i <= 24; i++) g.lineTo(w * i / 24, u * (1.1 + .5 * Math.sin(i * .9 + n)));
  for (let i = 0; i <= m; i++) for (const e of [0, .8]) g.lineTo(w - u * (2.6 + .7 * r(i, 3) + 1.5 * Math.sin(i * .21 + n)), h * (i + e) / (m + 1));
  for (let i = 24; i >= 0; i--) g.lineTo(w * i / 24, h - u * (1.1 + .5 * Math.sin(i * 1.1 + n * 3)));
  for (let i = m; i >= 0; i--) for (const e of [.8, 0]) g.lineTo(u * (1.9 + .45 * r(i, 5) + Math.sin(i * .17 + n * 2)), h * (i + e) / (m + 1));
  g.closePath(); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';
}
function still(o, zoom) {
  const w = o.cv.clientWidth, h = o.cv.clientHeight, d = Math.min(2, devicePixelRatio || 1) * zoom; if (!w || !h) return; const real = { sea, plates, fish }, y = sy, [t, n] = L.at[o.id];
  o.cv.width = Math.round(w * d); o.cv.height = Math.round(h * d); const g = o.cv.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.imageSmoothingQuality = 'high'; mute = true; sy = t + o.f * n;
  try {
    if (o.kind === 'sea') { const vw = Math.max(400, w * zoom), k = w * d / vw; g.setTransform(k, 0, 0, k, 0, 0); real.sea.wash ||= DISHES.ground(real.sea.w, real.sea.h, '#808080', { a: 2.6, seedy: 3 }); sea = { g, w: vw, h: vw * h / w, d: k, wash: real.sea.wash }; drawSea(); if (o.k === 8) { const q = Math.min(vw * .16, sea.h * .19); label(String(Y[picked].year), vw * .95, sea.h - q * .5 - 4, { size: q, font: HEADF, align: 'right', keep: true }); } }   // 選んだ年のまま / the year as the reader left it
    else { const s = real[o.kind], k = Math.max(w / s.w, h / s.h) * d; g.setTransform(k, 0, 0, k, (w * d - s.w * k) / 2, (h * d - s.h * k) / 2); if (o.kind === 'plates') { plates = { ...s, g }; drawPlates(); o.cv.style.opacity = ''; } else { fish = { ...s, g }; drawLife(); } }
  } finally { ({ sea, plates, fish } = real); mute = false; sy = y; }
  g.setTransform(1, 0, 0, 1, 0, 0); brushed(g, o.cv.width, o.cv.height, d, o.k + 1);
}
let allZoom = 0, allBusy = false;
function drawAll() {
  const sec = $('c-all').getBoundingClientRect(), box = $('all'), wide = innerWidth > 859; if (sec.top > innerHeight * 2 || sec.bottom < 0) return;
  // 始まりと同じように、1枚から離れると全部が見える / as at the start, stepping back from one picture shows them all
  if (!art) makeArt();   // 大きさや言語が変わった後、始まりの場面を通らずに来たとき / after a resize or language switch, when the opening has not been on screen since
  const mid = all[4], W = box.clientWidth, H = box.clientHeight, top = wide && !calm ? Math.max(W / mid.cv.clientWidth, H / mid.cv.clientHeight) * 1.08 : 1, p = ease(part(-sec.top, innerHeight * .04, (sec.height - innerHeight) * .86)), z = top ** (1 - p);
  const x = mid.cv.offsetLeft + mid.cv.clientWidth / 2, y = mid.cv.offsetTop + mid.cv.clientHeight / 2, go = 1 - part(1 / z, 1 / top, 1); box.style.transform = z > 1.0005 ? `translate(${(W / 2 - x) * go}px,${(H / 2 - y) * go}px) scale(${z})` : ''; box.style.transformOrigin = `${x}px ${y}px`; box.style.setProperty('--name', wide ? part(p, .86, 1) : 1);
  if (mid.old || z !== allZoom) { still(mid, z); mid.old = false; allZoom = z; }
  if (!allBusy && all.some((o) => o.old)) { allBusy = true; later(() => { allBusy = false; const o = all.find((o) => o.old && (o.kind !== 'plates' || art?.done)); if (!o) return; o.old = false; still(o, 1); wake(); }); }
}
$('all').addEventListener('focusin', (e) => { if (innerWidth > 859 && e.target.matches(':focus-visible')) { scrollTo({ top: L.all, behavior: 'auto' }); } });
// 最後のページ：食卓の色を手で塗り、その上に絵を1枚ずつ / the last page: a hand-painted table, then its pictures one by one
let clothSize = '', nextBusy = false;
function drawNext() {
  const sec = $('c-next').getBoundingClientRect(); if (sec.top > innerHeight * 2) return; const cv = $('cloth'), w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (clothSize !== w + 'x' + h) { clothSize = w + 'x' + h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext('2d'); g.drawImage(DISHES.ground(w / 2, h / 2, C.table, { a: .9, seedy: 5 }), 0, 0, cv.width, cv.height); if (innerWidth > 859) brushed(g, cv.width, cv.height, d * 1.6, 6); }
  const todo = [...document.querySelectorAll('#c-next canvas[data-pic]')].find((c) => c.clientWidth && c.size !== c.clientWidth + 'x' + c.clientHeight); if (todo && !nextBusy) { nextBusy = true; later(() => { nextBusy = false; todo.size = todo.clientWidth + 'x' + todo.clientHeight; LINKS.paint(todo); drawNext(); }); }
}
// 狭い画面では絵の段が紙で地図を覆うので、地図をその上に重ねて現す / on narrow screens the picture band is paper and would hide the map, so the map fades in on top of it
function liftSea(slice) { const f = slice && innerWidth < 860 ? ease(part(at('s-but'), .08, .5)) : 0, s = $('sea').style; s.zIndex = f ? 4 : ''; s.opacity = f && f < 1 ? f : ''; }
// ---- 動かす / Run ----
function frame(t) {
  const dt = Math.min(60, t - last || 16); last = t; const gap = scrollY - sy; sy = calm || !GLIDE || Math.abs(gap) < .4 ? scrollY : sy + gap * (1 - Math.exp(-dt / GLIDE));
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  const slice = vis($('c-slice')); if (slice) drawPlates(); liftSea(slice); document.body.classList.toggle('sheets', $('c-notes').getBoundingClientRect().top < 30); if (vis($('c-unseen'))) drawLife();
  // 最後の2章は紙が地図をすべて覆う / the last two chapters cover the map completely
  if (scrollY > L.at['s-but'][0] - 9 && $('c-notes').getBoundingClientRect().top > 0) drawSea(); drawAll(); drawNext(); document.body.classList.toggle('pick', since('s-you') > -.3); rail();
  if (sy !== scrollY) requestAnimationFrame(frame); else awake = false;
}
function wake() { if (awake) return; awake = true; last = 0; requestAnimationFrame(frame); }
function resize() { sea = fit($('sea')); plates = fit($('plates')); fish = fit($('fish')); art = null; const life = fish.art = LIFE.build(fish.w, fish.h, fish.d), idle = () => { if (fish.art === life && life.next()) later(idle); }; later(idle); measure(); allOld(); wake(); }
addEventListener('scroll', wake, { passive: true });
// スマホのアドレスバーの出入りでは作り直さない / ignore mobile address-bar height changes
let was = ''; const check = new ResizeObserver(() => { const k = [innerWidth, $('sea').clientHeight, document.documentElement.scrollHeight].join(); if (k !== was) { was = k; resize(); } }); check.observe(document.body); check.observe($('sea'));

// ---- あなたの年 / Your year ----
function choose(k) {
  picked = clamp(k, 0, N - 1); const y = Y[picked], km = Math.round(Math.abs(y.km) / 10) * 10, near = km < 20, south = y.km > 0; $('pick').value = y.year;
  $('small').textContent = T(`${y.year}年9月は最近10年の平均${near ? 'と' : 'より'}`, `In September ${y.year} the edge lay`); $('big').textContent = near ? T('ほぼ同じ', 'almost level') : T(`${km}km ${south ? '南' : '北'}`, `${km} km ${south ? 'south' : 'north'}`);
  $('after').textContent = T('', near ? 'with the average of the last ten years' : 'of the average of the last ten years');
  $('pick').setAttribute('aria-valuetext', [$('small'), $('big'), $('after')].map((e) => e.textContent).join(T('', ' '))); all[8].old = true; all[8].name.textContent = $('pick').getAttribute('aria-valuetext').replace(/(\d) km/, '$1\u00a0km').replace(/km ([南北])/, 'km\u00a0$1'); wake();
}
$('pick').oninput = (e) => choose(+e.target.value - 1982); $('prev').onclick = () => choose(picked - 1); $('next').onclick = () => choose(picked + 1);
// 左右の矢印キーは、年を選ぶ場面が見えていればいつでも効く。どこにも触れなくてよい / the left and right keys work whenever the year control is on screen, with nothing clicked first
addEventListener('keydown', (e) => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = $('pick').getBoundingClientRect(); if (!by || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !document.body.classList.contains('pick') || b.bottom < 0 || b.top > innerHeight) return;
  e.preventDefault(); choose(picked + by);   // つまみに焦点があっても2年進まない / never two years when the slider itself has focus
});
function touch(e) {   // 触れた場所にいちばん近い線を選ぶ / choose the line nearest the pointer
  if (!document.body.classList.contains('pick')) return; const b = $('sea').getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = 18, k = -1;
  const wx = (x - X(0)) / S; Y.forEach((q, i) => { if (wx < q.line[0] || wx > 4.6) return; const d = Math.abs(Yy(atX(q.line, wx)) - y); if (d < best) { best = d; k = i; } }); if (k >= 0 && k !== picked) choose(k);
}
$('sea').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') touch(e); }); $('sea').addEventListener('click', touch);
// 「なぜ9月？」の札。ボタンのそばに出し、読む位置は動かさない / the "why September" note opens beside its button and never moves the page
const why = $('why9'), ask = document.querySelector('.why'); let whyAt = 0;
why.addEventListener('toggle', (e) => {
  ask.setAttribute('aria-expanded', e.newState === 'open'); if (e.newState !== 'open') return; whyAt = scrollY;
  // 見出しは隠さない。下に入るなら下、入らないなら広い画面では右の地図の上、狭い画面では上の絵の上 / never over the heading: below if it fits, else over the picture
  const b = ask.getBoundingClientRect(), t = ask.closest('.in').getBoundingClientRect().top, h = why.offsetHeight, w = why.offsetWidth, wide = innerWidth > 859, below = b.bottom + h + 22 < innerHeight, edge = $('sea').getBoundingClientRect().left;
  why.style.left = clamp(!wide ? (innerWidth - w) / 2 : below ? b.left : edge + 16, 12, innerWidth - w - 12) + 'px'; why.style.top = clamp(below ? b.bottom + 10 : wide ? b.top - h / 2 : t - h - 8, 12, Math.max(12, innerHeight - h - 12)) + 'px';
});
addEventListener('scroll', () => { if (why.matches(':popover-open') && Math.abs(scrollY - whyAt) > 60) why.hidePopover(); }, { passive: true });
// ---- 国の切り替え / Switching country ----
// 選ぶまでは、日本語なら日本、英語ならアメリカ。一度選んだら、言語を変えてもそのまま / follows the language until the reader chooses; after that the choice stays
let place = null; try { place = { jp: 'jp', us: 'us' }[localStorage.getItem('salmon-place')] || null; } catch { /* 言語に合わせる / follow the language */ }
function settle() { const p = place || T('jp', 'us'); for (const i of $('place').querySelectorAll('input')) i.checked = i.value === p; for (const n of document.querySelectorAll('#places nav')) n.toggleAttribute('data-off', n.dataset.place !== p); }
$('place').onchange = (e) => { place = e.target.value; settle(); try { localStorage.setItem('salmon-place', place); } catch { /* 今回だけ / this visit only */ } };
// ---- 言語の切り替え / Switching language ----
// 文の長さが変わっても、いま読んでいる場面の同じところにとどまる / stay at the same point of the same step even though text lengths differ
const stops = [...document.querySelectorAll('.step,#c-notes,#c-next')], stop = (e) => [e.getBoundingClientRect().top + scrollY - (/^c-/.test(e.id) ? 0 : L.rest), e.offsetHeight], TITLE = document.title;
function speak(to) {
  let here = null, f = 0; if (L.at) for (const e of stops) { const [a, n] = stop(e); if (scrollY >= a - 1) { here = e; f = (scrollY - a) / n; } }
  lang = to; document.documentElement.lang = lang; document.title = T(TITLE, 'The Salmon’s Sea'); if (why.matches(':popover-open')) why.hidePopover();
  for (const b of $('lang').children) b.setAttribute('aria-pressed', b.lang === lang);
  for (const e of document.querySelectorAll('[data-en-label]')) { e.dataset.jaLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', T(e.dataset.jaLabel, e.dataset.enLabel)); }
  $('track').querySelectorAll('a').forEach((a, i) => { a.textContent = T(chapters[i].dataset.name, chapters[i].dataset.en); });
  settle(); choose(picked); if (here) { measure(); const [a, n] = stop(here); scrollTo({ top: Math.round(a + f * n), behavior: 'instant' }); measure(); sy = scrollY; wake(); }
}
$('lang').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.lang === lang) return; speak(b.lang); try { localStorage.setItem('salmon-lang', lang); } catch { /* 今回だけ / this visit only */ } };
// 文節で折り返せないブラウザ（Safariなど）では、語の途中で切れないよう区切りを入れる / where the browser cannot break Japanese by phrase (Safari), mark the places where a line may break
if (!CSS.supports('word-break', 'auto-phrase') && Intl.Segmenter) {
  const cut = new Intl.Segmenter('ja', { granularity: 'word' }), ok = (a, b) => /[ぁ-ん、。・　）」〜]$/.test(a) && (!/^[ぁ-ん、。・　）」〜ー？]/.test(b) || (/^[はがをにへとでもの]$/.test(a) && b.length > 1 && /^[ぁ-ん]+$/.test(b))) || /^[（「]/.test(b);
  document.documentElement.classList.add('phrase');
  for (const q of document.querySelectorAll('main [lang=ja],#why9 [lang=ja]')) {
    const walk = document.createTreeWalker(q, NodeFilter.SHOW_TEXT), list = []; while (walk.nextNode()) list.push(walk.currentNode); let prev = '';
    for (const t of list) { const glued = t.parentElement.closest('.n'), out = document.createDocumentFragment(); let first = true;
      for (const { segment: s } of cut.segment(t.data)) { if (prev && ok(prev, s)) { if (!glued) out.append(document.createElement('wbr')); else if (first) glued.before(document.createElement('wbr')); } out.append(s); prev = s; first = false; }
      t.replaceWith(out); }
  }
}
speak(lang); resize();
Promise.all([400, 700].map((w) => document.fonts.load(`${w} 20px ${SANS}`, '北太平洋最近はじめの平均約0123456789km水温境目年月 Aa'))).then(resize, () => {});
