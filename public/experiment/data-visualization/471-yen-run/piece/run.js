// 471円の遡上 スクロール版 / The 471-Yen Run, read by scrolling
// 時間では動かない。画面のすべてはスクロール位置だけで決まり、戻れば逆に戻る / Nothing runs on a clock: every frame depends only on the scroll position
// ---- ここを変えて遊ぶ / Change these ----
const GLIDE = 90;      // 手の動きへの追いつき方（ミリ秒）/ catch-up time in ms
const LEN = 90;        // 鮭の長さ（絵の幅＝1000）/ length of a salmon, picture width = 1000
const SHOAL = 560;     // 群れの前後の長さ / length of the shoal
const SHARE = { sea: 45.1, port: 2.3, packer: 9.4, auction: 3.4, broker: 10.2, shop: 29.5 };   // ぶり類。四捨五入のため合計は99.9 / yellowtail; rounded figures add up to 99.9. 農林水産省 令和6年度 図2 / MAFF, fiscal 2024, figure 2
const PRICE = 471;     // ぶり100g、2026年12月の全国平均（税込）。農林水産省 食品価格動向調査 / yellowtail per 100 g, national average, December 2026, tax included; MAFF
const INK = '#10224f', PAPER = '#efe5cf', TRAY = '#86ad9e';
// -----------------------------------------
const { mix, clamp, ease } = WORLD, $ = (id) => document.getElementById(id), part = (p, a, b) => clamp((p - a) / (b - a));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SANS = '"Nunito Sans","BIZ UDPGothic","Hiragino Sans",sans-serif';
let lang = 'ja'; try { if (localStorage.getItem('salmon-lang') === 'en') lang = 'en'; } catch { /* 日本語から / start in Japanese */ }
const T = (ja, en) => (lang === 'en' ? en : ja), NAMES = { sea: ['漁業者と養殖業者', 'Fishers and farmers'], port: ['港の市場', 'Port market'], packer: ['出荷業者', 'Packer'], auction: ['町の市場', 'City market'], broker: ['仲卸', 'Broker'], shop: ['店', 'Shop'] };
let sy = scrollY, last = 0, awake = false, L = {}, V = null, price = PRICE;

// ---- 鮭47匹の道 / The course of each salmon ----
// 横はすじ、前後は黄金比でずらして均等に散らす / a lane across, and a place along the shoal spread evenly by the golden ratio
const FLOCK = Array.from({ length: WORLD.N }, (_, i) => ({ i, lane: i + .5, slot: (((i * .61803) % 1) - .5) * SHOAL, v: (i * 7) % 4, f: (i * .37) % 1, size: LEN * (1 + .07 * Math.sin(i * 2.3)) }));
{ const send = (fish, seats, from, key) => { const line = [...fish].sort((a, b) => b.slot - a.slot), rows = [];   // 先頭の鮭から奥の列へ。列の中は左右の順を保ち、道が交差しない / the leaders take the far row; within a row left stays left, so courses do not cross
    for (const p of seats) { const r = rows.at(-1); r && Math.abs(r[0][1] - p[1]) < 50 ? r.push(p) : rows.push([p]); } const pairs = []; for (const r of rows) { const part = line.splice(0, r.length).sort((a, b) => a.lane - b.lane); [...r].sort((a, b) => a[0] - b[0]).forEach((p, j) => pairs.push([part[j], p])); }
    pairs.forEach(([q, [x, s]]) => { const x0 = WORLD.laneX(q.lane, from), a = WORLD.dM(from), P = [[x0, from], [x0 + a * 70, from + 70], [x + (x0 - x) * .08, s - 100], [x, s]], tab = [[x0, from, 0]]; let d = 0;
    for (let j = 1; j <= 40; j++) { const t = j / 40, u = 1 - t, B = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3], p = [0, 1].map((m) => B.reduce((z, w, n) => z + w * P[n][m], 0)), o = tab[j - 1]; d += Math.hypot(p[0] - o[0], p[1] - o[1]); tab.push([...p, d]); } Object.assign(q, { tab, from, d, key }); }); };
  for (const t of WORLD.STOPS) send(FLOCK.slice(t.from, t.from + t.n), t.seats, t.m - 120, t.key); send(FLOCK.slice(...WORLD.REST), WORLD.SEA, 5630, 'sea');
  // 曲がる間に体が通るところを水にする / everywhere a body passes while it turns becomes water
  WORLD.flood(FLOCK.flatMap((f) => f.tab.slice(0, -1).map((A, i) => { const B = f.tab[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, x = (B[0] - A[0]) / l * f.size, s = (B[1] - A[1]) / l * f.size; return [A[0] - x * .5, A[1] - s * .5, B[0] + x * .42, B[1] + s * .42, f.size * .14 + 15]; }).concat(Array.from({ length: Math.ceil((f.from - WORLD.BASE) / 40) }, (_, i) => { const s = WORLD.BASE + i * 40, a = WORLD.dM(s), l = Math.hypot(a, 1), y = f.size / l, x = a * y, X = WORLD.laneX(f.lane, s); return [X - x * .5, s - y * .5, X + x * .42, s + y * .42, f.size * .14 + 15]; })))); }
function swim(q, cam) {   // 群れの先頭が cam にいるとき、この1匹はどこか / where this fish is when the shoal's middle is at cam
  const s = cam + q.slot, go = s - q.from; if (go <= 0) { const a = WORLD.dM(s); return [WORLD.laneX(q.lane, s), s, -Math.PI / 2 + Math.atan(a), s / 74 + q.f, 0]; }
  const t = clamp(go / (q.d * 1.3)), d = q.d * (1 - (1 - t) ** 1.55); let j = 1; while (j < 40 && q.tab[j][2] < d) j++; const A = q.tab[j - 1], B = q.tab[j], k = clamp((d - A[2]) / (B[2] - A[2] || 1)), C = q.tab[Math.max(0, j - 2)], E = q.tab[Math.min(40, j + 1)];
  return [mix(A[0], B[0], k), mix(A[1], B[1], k), Math.atan2(-(E[1] - C[1]), E[0] - C[0]), (q.from + d) / 74 + q.f, t]; }
// ---- 位置 / Where things are ----
const chapters = [...document.querySelectorAll('main>section')], steps = [...document.querySelectorAll('.step[id]')];
function measure() { const top = (e) => e.getBoundingClientRect().top + scrollY, rest = parseFloat(getComputedStyle(document.querySelector('.in')).top), end = document.documentElement.scrollHeight - innerHeight; L = { rest, end, at: {} }; for (const e of steps) L.at[e.id] = [top(e) - (e.id === 's-title' ? 0 : rest), e.offsetHeight - (e.id === 's-title' ? rest : 0)];
  L.ch = chapters.map((e, i) => clamp((top(e) - (i ? rest : 0)) / end)); $('track').querySelectorAll('a').forEach((a, i) => { a.style.setProperty('--a', L.ch[i]); a.style.setProperty('--b', L.ch[i + 1] ?? 1); a.classList.toggle('far', L.ch[i] > .72); });
  // カメラ：それぞれの場所の文が止まっている間に、そこへ残る鮭が着く / the camera: fish settle at a place while its words are at rest
  const K = [[L.at['s-up'][0] + L.at['s-up'][1] * .3, 0]]; for (const t of WORLD.STOPS) { const [a, n] = L.at['s-' + t.key]; K.push([a, t.m - 200], [a + n * (innerWidth < 860 ? .5 : .72), t.m + 470]); } const [a, n] = L.at['s-sea']; K.push([a, 5400], [a + n * (innerWidth < 860 ? .6 : .8), 6195]); L.cam = K; }
const at = (id) => clamp((sy - L.at[id][0]) / L.at[id][1]), camera = () => { const K = L.cam; if (sy <= K[0][0]) return 0; for (let i = 1; i < K.length; i++) if (sy < K[i][0]) return mix(K[i - 1][1], K[i][1], (sy - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K.at(-1)[1]; };
$('track').insertAdjacentHTML('beforeend', chapters.map((e) => `<a href="#${e.id}"></a>`).join('')); $('track').append($('here'));
$('track').onclick = (e) => { const i = [...$('track').querySelectorAll('a')].indexOf(e.target.closest('a')); if (i < 0) return; e.preventDefault(); const id = { 'c-all': 's-all', 'c-sea': 's-sea' }[chapters[i].id] || (WORLD.STOPS[i - 2] && 's-' + WORLD.STOPS[i - 2].key); scrollTo({ top: id ? L.at[id][0] + L.at[id][1] * (id === 's-all' ? .45 : innerWidth < 860 ? .5 : .72) : chapters[i].id === 'c-notes' ? chapters[i].getBoundingClientRect().top + scrollY : Math.ceil(L.ch[i] * L.end) + 1, behavior: calm ? 'auto' : 'smooth' }); };
function rail(left) { $('lang').classList.toggle('away', innerWidth < 860 && $('c-notes').getBoundingClientRect().top < 62); const v = clamp(scrollY / L.end); $('track').style.setProperty('--now', v); let c = 0; L.ch.forEach((p, i) => { if (v >= p - 1e-4) c = i; }); const on = left !== null; $('here').className = on ? 'year' : ''; $('here').textContent = on ? T(`${left}匹`, left) : ''; const H = $('track').clientHeight;
  $('track').querySelectorAll('a').forEach((a, i) => { i === c ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); a.classList.toggle('under', on && innerWidth > 859 && Math.abs((L.ch[i] - v) * H + 11) < 23); }); }

// ---- 絵の用意 / Preparing the pictures ----
let turn = 0; const later = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 500 }) : (f) => setTimeout(f, 10);
function build() { const cv = $('sea'), d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext('2d'), q = w / 1000, mine = ++turn;
  // 帯の高さは紙の目の周期の整数倍。だから継ぎ目が出ない / strips are whole periods of the paper grain, so no seam shows
  const r0 = q * Math.min(d, 1.6), P = Math.round(r0 * 352), r = P * 110 / 256 / WORLD.U, px = P * 2, span = px / r;
  V = { g, w, h, d, q, vh: h / q, r, span, strips: new Map(), art: {}, small: {}, ready: false }; FISH.school(Math.min(300, LEN * q * d * 1.15 * 1.1)); V.front = WORLD.counter(w, h, d);
  const cu = (px) => Math.round(px * q * d); V.coins = { pay: Object.fromEntries([100, 50, 10, 1].map((v) => [v, WORLD.coin(Math.min(620, cu(mm(v) * 2.7)), v, v === 1 ? 1 : 0)])), ten: [WORLD.coin(cu(mm(10)) * 1.4, 10, 0), WORLD.coin(cu(mm(10)) * 1.4, 10, 1)] };
  V.tray = DISHES.ground(w, h, TRAY, { a: .8, seedy: 3 }); V.paper = DISHES.ground(w, h, PAPER, { a: .5, seedy: 5 }); V.tide = [WORLD.tide(w, q, d, true), WORLD.tide(w, q, d, false)];
  const jobs = []; for (let n = Math.floor(WORLD.BASE / span); n * span < WORLD.TOP; n++) jobs.push(['strip', n]); for (const t of WORLD.STOPS) jobs.push(['art', t.key]); jobs.push(['art', 'boat']); V.jobs = jobs;
  const next = () => { if (mine !== turn) return; if (!jobs.length) { V.ready = true; wake(); return; } const cam = camera(); jobs.sort((a, b) => far(a, cam) - far(b, cam)); make(jobs.shift()); wake(); later(next); }; later(next); }
const where = (k) => (k === 'boat' ? WORLD.BOAT[1] : ((t) => t.m + t.art[1])(WORLD.STOPS.find((t) => t.key === k))), far = ([k, n], cam) => (k === 'strip' ? Math.abs((n + .5) * V.span - cam) : Math.abs(where(n) - cam) + 1);
function make([k, n]) { if (k === 'strip') V.strips.set(n, WORLD.strip(n * V.span, (n + 1) * V.span, V.r)); else V.art[n] = WORLD.place(n, WORLD.U * V.r * (n === 'boat' ? 1 : 1)); }
function need(k, n) { const i = V.jobs.findIndex(([a, b]) => a === k && b === n); if (i >= 0) { V.jobs.splice(i, 1); make([k, n]); } return k === 'strip' ? V.strips.get(n) : V.art[n]; }

// 売り場から支払いへ：釣り銭皿が手前からすべり込み、硬貨を載せたまま売り場をおおう / from counter to payment: the cash tray slides in from the near side with the coins already on it
function trayEdge() { const { g, w, h, q } = V, R = 86 * q, S = 30 * q, y = -80 * q, top = (d) => { g.beginPath(); g.roundRect(-S - d, y - d, w + (S + d) * 2, h + 400 * q, R + d); };
  g.fillStyle = '#1f3d3a'; for (const [d, a] of [[16, .05], [11, .07], [6, .1], [2, .16]]) { g.globalAlpha = a; top(d * q); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#5f8c80'; top(0); g.fill(); g.save(); g.clip(); g.drawImage(V.tray, 0, 0, w, h); g.scale(1, -1); g.drawImage(V.tray, 0, 0, w, h); g.restore();
  g.lineWidth = 9 * q; g.strokeStyle = '#a9cabc'; g.globalAlpha = .9; g.beginPath(); g.roundRect(7 * q - S, y + 7 * q, w - 14 * q + S * 2, h + 400 * q, R - 7 * q); g.stroke(); g.lineWidth = 5 * q; g.strokeStyle = '#5f8c80'; g.globalAlpha = .7; g.beginPath(); g.roundRect(17 * q - S, y + 17 * q, w - 34 * q + S * 2, h + 400 * q, R - 17 * q); g.stroke(); g.globalAlpha = 1; }

// 海から紙へ：潮が上へ引いていき、あとに紙が残る。海は次の絵でも上にある / from sea to paper: the tide draws back up the picture, where the sea also sits in the next one
// 波の端は丸い張り出しの連なり。寄せる息づかいはスクロールだけで進む / rounded lobes of water; they surge and slacken with the scroll alone
const lobe = (x, f) => 34 * Math.sin(x / 88 + f) + 21 * Math.sin(x / 49 - f * 1.7 + 1.3) + 15 * Math.sin(x / 171 + f * .6 + 4);
function band(t, y, f, a = 1) { const { g, w, q, d } = V, n = Math.max(1, Math.round(d)), H = t.im.height; g.globalAlpha = a; for (let x = 0; x < w * d; x += n) g.drawImage(t.im, x, 0, n, H, x / d, y + lobe(x / d / q, f) * q - t.top, n / d, H / d); g.globalAlpha = 1; }
function ebb(k) { const { g, w, h, q } = V; if (k >= 1) { g.drawImage(V.paper, -2, -2, w + 4, h + 4); return; } const s = k - .03 * Math.sin(k * 6.283 * 3), y = mix(h + 240 * q, -170 * q, s), f = k * 5;
  // 沖の波は少し先を行く / the wave behind runs a little ahead
  band(V.tide[1], y - (150 + 70 * Math.sin(k * 9.4)) * q, f * .8 + 2, .8);
  g.save(); g.beginPath(); g.moveTo(-4, h + 9); for (let x = -4; x <= w + 8; x += 4) g.lineTo(x, y + lobe(x / q, f) * q - 4 * q); g.lineTo(w + 8, h + 9); g.clip(); g.drawImage(V.paper, -2, -2, w + 4, h + 4); g.restore(); band(V.tide[0], y, f); }

// ---- 描く / Drawing ----
// 端数は大きい順に1円ずつ配り、合計を払った値段に合わせる / leftover yen go to the largest remainders, so the amounts add up to the price
const yen = (k) => { const K = Object.keys(SHARE), v = K.map((n) => price * SHARE[n] / 99.9); if (price < 100) return v[K.indexOf(k)].toFixed(1); const o = v.map(Math.floor), more = price - o.reduce((a, b) => a + b, 0), by = K.map((_, i) => i).sort((a, b) => v[b] % 1 - v[a] % 1); for (let i = 0; i < more; i++) o[by[i]]++; return o[K.indexOf(k)].toLocaleString('en-US'); };
function words(s, x, y, size, { bold, align = 'left', a = 1, col = INK } = {}) { if (a <= 0) return; const { g } = V; g.globalAlpha = a; g.fillStyle = col; g.font = `${bold ? 700 : 400} ${size}px ${SANS}`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); g.globalAlpha = 1; }
function amount(k, x, y, big, align, a, col) { const { g } = V, n = yen(k), u = T('円', ' yen'); g.font = `700 ${big}px ${SANS}`; const w = g.measureText(n).width; g.font = `700 ${big * .58}px ${SANS}`; const z = g.measureText(u).width, x0 = align === 'right' ? x - w - z : Math.min(x, V.w - 8 - w - z); words(n, x0, y, big, { bold: 1, a, col }); words(u, x0 + w + 1, y, big * .58, { bold: 1, a, col }); }
function drawRiver(cam, fishK, labels) { const { g, w, h, q, vh, span } = V, Y = (s) => h / 2 - (s - cam) * q, s0 = cam - vh / 2, s1 = cam + vh / 2;
  for (let n = Math.floor(s0 / span); n * span < s1; n++) { const im = need('strip', n); if (im) { const y = Y((n + 1) * span); g.drawImage(im, -3, y, w + 6, span * q + .6); } }
  for (const t of WORLD.STOPS) { const s = t.m + t.art[1]; if (Math.abs(s - cam) < vh / 2 + 260) { const p = need('art', t.key), k = WORLD.U * q * t.art[2], x = t.art[0] * q; g.drawImage(p.im, x + p.b[0] * k, Y(s) + p.b[1] * k, (p.b[2] - p.b[0]) * k, (p.b[3] - p.b[1]) * k); } }
  if (Math.abs(WORLD.BOAT[1] - cam) < vh / 2 + 200) { const p = need('art', 'boat'), k = WORLD.U * q; g.save(); g.translate(WORLD.BOAT[0] * q, Y(WORLD.BOAT[1])); g.rotate(-.07); g.drawImage(p.im, p.b[0] * k, p.b[1] * k, (p.b[2] - p.b[0]) * k, (p.b[3] - p.b[1]) * k); g.restore(); }
  let left = WORLD.N; const P = FLOCK.map((f) => { const p = swim(f, cam + 190 * ease(part(cam, 5850, 6195))); if (p[4] > .3 && f.key !== 'sea') left--; return [f, p]; }).filter(([, p]) => p[1] > s0 - 90 && p[1] < s1 + 90);
  // 硬貨は立って細くなり、真上から見た鮭の背に替わる / a coin turns edge-on, and the thin line it makes becomes the back of a salmon seen from above
  for (const pass of [0, 1]) for (const [f, p] of P) { const T = fishK(f); if (T < .5) continue; const k = ease((T - .5) * 2), l = f.size * q * mix(.72, 1, k); g.save(); g.translate(p[0] * q, Y(p[1])); if (k < 1) g.scale(mix(.45, 1, k), 1); FISH.put(g, 0, 0, l, p[2], p[3], f.v, pass ? 0 : .42, pass); g.restore(); }
  if (labels) for (const t of WORLD.STOPS) { const y = Y(t.label[1]); if (y < -60 || y > h + 60) continue; const a = ease(part(cam, t.m + 60, t.m + 260)), al = t.side > 0 ? 'left' : 'right', big = Math.max(T(21, 18), T(47, 41) * q), x = t.label[0] * q, sm = Math.max(12, 19 * q); words(T(...NAMES[t.key]), x, y - big * .98, sm, { align: al, a }); amount(t.key, x, y, big, al, a); }
  if (labels) { const a = ease(part(cam, 6060, 6190)), big = Math.max(24, 62 * q), x = 500 * q, y = Math.min(Y(5722), h - big * .5); if (a > 0) { g.font = `700 ${big}px ${SANS}`; words(T(...NAMES.sea), x, y - big * 1.02, Math.max(12, 19 * q), { align: 'center', a, col: '#fdf4e0' }); g.textAlign = 'left'; g.font = `700 ${big}px ${SANS}`; const n = g.measureText(yen('sea')).width; g.font = `700 ${big * .58}px ${SANS}`; amount('sea', x - (n + g.measureText(T('円', ' yen')).width) / 2, y, big, 'left', a, '#fdf4e0'); } }
  return left; }
// 硬貨の大きさの比は実物どおり。PAY は [額面, x, y, 傾き, 行き先] / coins keep their true relative sizes
const mm = (v) => WORLD.MM[v] * 2.6, SPARE = [360, 150], near = (x, y) => [...FLOCK].sort((a, b) => Math.hypot(WORLD.laneX(a.lane, 0) - 500 - x, -a.slot - y) - Math.hypot(WORLD.laneX(b.lane, 0) - 500 - x, -b.slot - y))[0], PAY = [[100, -68, -44, -.2], [100, -4, -58, .12], [100, 62, -46, .3], [100, -35, 13, -.08], [50, 27, 14, .15], [10, -101, 22, -.4, near(-120, 20)], [10, 92, 20, .35, near(120, 20)], [1, 2, 74, -.12, SPARE]];
function disc(im, x, y, z, r, al, lift, turn = 1) { const { g } = V; g.globalAlpha = al * .25; g.fillStyle = '#31594f'; g.beginPath(); g.ellipse(x + z * lift, y + z * lift * 1.5, z * .49 * turn, z * .49, 0, 0, 7); g.fill(); g.globalAlpha = al; g.save(); g.translate(x, y); g.scale(turn, 1); g.rotate(r); g.drawImage(im, -z * .58, -z * .58, z * 1.16, z * 1.16); g.restore(); g.globalAlpha = 1; }
function nubs(k, zoom) { const { g, w, h, q } = V; if (k <= 0) return; const p = 27 * q * zoom, r = 5.4 * q * zoom; g.globalAlpha = k * .5; for (let j = -Math.ceil(h / p / 2) - 2; j * p < h / 2 + p; j++) for (let i = -Math.ceil(w / p / 2) - 1; i * p < w / 2 + p; i++) { const x = w / 2 + (i + (j & 1) / 2) * p, y = h / 2 + j * p; g.fillStyle = '#5f8c80'; g.beginPath(); g.arc(x + r * .22, y + r * .3, r, 0, 7); g.fill(); g.fillStyle = '#9cc0b1'; g.beginPath(); g.arc(x, y, r * .86, 0, 7); g.fill(); } g.globalAlpha = 1; }   // 釣り銭皿のいぼ / the rubber nubs of a cash tray
const ORDER = [...FLOCK].sort((a, b) => Math.hypot(WORLD.laneX(a.lane, 0) - 500, a.slot) - Math.hypot(WORLD.laneX(b.lane, 0) - 500, b.slot)); ORDER.forEach((f, k) => { f.rank = k; });
function draw() { const { g, w, h, q } = V; g.setTransform(V.d, 0, 0, V.d, 0, 0); g.imageSmoothingQuality = 'high'; let left = null;
  const pT = at('s-title'), pC = at('s-coin'), pO = at('s-ones'), pU = at('s-up'), pA = at('s-all'), cam = camera(), water = ease(part(pO, .6, .92)), wipe = part(pT, .42, .96), paper = part(pA, -.0, .2);
  if (paper < 1) { const turned = (f) => part(pU, f.rank / WORLD.N * .16, .12 + f.rank / WORLD.N * .16);
    if (water > 0) { const n = drawRiver(cam, turned, true); if (pU > .3) left = n; }
    if (wipe < 1) { g.drawImage(V.front.im, 0, 0, w, h); g.save(); g.translate(0, (1 - ease(wipe)) * (h + 100 * q)); if (wipe > 0) trayEdge(); }
    if (wipe > 0 && water < 1) { if (wipe >= 1) { g.globalAlpha = 1 - water; g.drawImage(V.tray, 0, 0, w, h); } g.globalAlpha = 1; const zoom = mix(1, 2.7, 1 - ease(part(pC, .3, .95))); g.save(); if (wipe < 1) { g.beginPath(); g.roundRect(-4 * q, -54 * q, w + 8 * q, h + 400 * q, 60 * q); g.clip(); } nubs(1 - part(water, 0, .35), zoom); g.restore();
      // 471円ぶんの硬貨8枚。離れると、10円玉47枚と同じ縮尺になる / the eight coins that make 471 yen; step back to the scale of the forty-seven
      const a = 1 - ease(part(pO, .02, .09)); for (const [v, x, y, r, to] of PAY) { const t = !to ? null : v === 1 ? to : [WORLD.laneX(to.lane, 0) - 500, -to.slot], k = ease(part(pC, .3, .95)), al = v > 10 ? a : v === 1 ? 1 - water : pO < .03 ? 1 : 0; if (al > 0) disc(V.coins.pay[v], w / 2 + (t ? mix(x * zoom, t[0], k) : x * zoom) * q, h / 2 + (t ? mix(y * zoom, t[1], k) : y * zoom) * q, mm(v) * zoom * q, t && v === 10 ? mix(r, Math.sin(to.rank * 7.7) * .9, k) : r, al, .04); } }
    if (pO > 0 && pU < .32) for (const f of ORDER) { const k = f.rank, paid = PAY.some((p) => p[4] === f), a = paid ? 1 : part(pO, .05 + k / WORLD.N * .5, .09 + k / WORLD.N * .5); if (!a || paid && pO < .03) continue; const T = turned(f), al = T < .5 ? ease(a) : 0, z = mm(10) * q * mix(1.25, 1, ease(a)); if (al > 0) disc(V.coins.ten[!paid && k % 3 === 2 ? 1 : 0], WORLD.laneX(f.lane, 0) * q, h / 2 - f.slot * q, z, Math.sin(k * 7.7) * .9 * (1 - ease(T * 2)), al, mix(.05, .1, water), Math.max(.13, Math.cos(T * Math.PI))); }
    if (wipe < 1) g.restore(); }
  if (paper > 0) { ebb(paper); drawAll(ease(part(pA, .16, .32))); left = null; }
  return left; }
// 全体：川と同じ向きに、上が海、下が店。鮭は1列に並ぶ / the whole: like the river, sea at the top and shop at the bottom, each group in one line
function drawAll(a) { if (!a) return; const { g, w, h, q } = V, rows = ['sea', 'port', 'packer', 'auction', 'broker', 'shop'], top = Math.max(56, h * .07), rh = (h - top - h * .02) / 6, small = w < 560, x0 = w * (small ? .4 : .345), step = (w * .975 - x0) / 21; g.globalAlpha = a;
  rows.forEach((k, r) => { const y = top + rh * (r + .5), p = need('art', k === 'sea' ? 'boat' : k), W = p.b[2] - p.b[0], H = p.b[3] - p.b[1], s = Math.min(w * .17 / (k === 'sea' ? 5.3 : 3), rh * .84 / (k === 'sea' ? 1.6 : 2.6)); g.globalAlpha = a; g.drawImage(p.im, w * .1 - W * s / 2 - (p.b[0] + p.b[2]) / 2 * 0, y - H * s / 2, W * s, H * s);
    const big = small ? 17 : Math.max(19, w * .029), tx = w * (small ? .195 : .195); words(T(...(k === 'sea' ? ['漁業と養殖業', 'Producers'] : NAMES[k])), tx, y - big * .25, small ? 11 : 14, { a }); amount(k, tx, y + big * .85, big, 'left', a);
    FLOCK.filter((f) => f.key === k).forEach((f, i) => { const l = Math.min(rh * .66, step * 2.95); FISH.put(g, x0 + (i + .5) * step, y + .05 * l, l, -Math.PI / 2, f.f, f.v, 0, a); }); }); g.globalAlpha = 1; }

// ---- 動かす / Run ----
function frame(t) { const dt = Math.min(60, t - last || 16); last = t; const gap = scrollY - sy; sy = calm || !GLIDE || Math.abs(gap) < .4 ? scrollY : sy + gap * (1 - Math.exp(-dt / GLIDE)); let left = null; if ($('c-notes').getBoundingClientRect().top > 0) left = draw(); rail(left); if (sy !== scrollY) requestAnimationFrame(frame); else awake = false; }
function wake() { if (awake || !V) return; awake = true; last = 0; requestAnimationFrame(frame); }
function resize() { measure(); build(); wake(); }
addEventListener('scroll', wake, { passive: true });
let was = ''; const check = new ResizeObserver(() => { const k = [innerWidth, $('sea').clientHeight].join(), full = document.documentElement.scrollHeight; if (k !== was) { was = k; resize(); } else if (L.full !== full) { measure(); wake(); } L.full = full; }); check.observe(document.body); check.observe($('sea'));
$('price').oninput = (e) => { const v = parseInt(e.target.value.normalize('NFKC').replace(/[^\d]/g, ''), 10); price = v > 0 ? v : PRICE; wake(); }; $('price').onblur = (e) => { e.target.value = price; };
const TITLE = document.title, stops = [...document.querySelectorAll('.step,#c-notes')];
function speak(to) { let here = null, f = 0; const top = (e) => e.getBoundingClientRect().top + scrollY; if (L.at) for (const e of stops) if (scrollY >= top(e) - 1) { here = e; f = (scrollY - top(e)) / e.offsetHeight; }
  lang = to; document.documentElement.lang = lang; document.title = T(TITLE, 'The 471-Yen Run'); for (const b of $('lang').children) b.setAttribute('aria-pressed', b.lang === lang); for (const e of document.querySelectorAll('[data-en-label]')) { e.dataset.jaLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', T(e.dataset.jaLabel, e.dataset.enLabel)); }
  $('track').querySelectorAll('a').forEach((a, i) => { a.textContent = T(chapters[i].dataset.name, chapters[i].dataset.en); }); if (here) scrollTo({ top: Math.round(top(here) + f * here.offsetHeight), behavior: 'instant' }); measure(); sy = scrollY; wake(); }
$('lang').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.lang === lang) return; speak(b.lang); try { localStorage.setItem('salmon-lang', lang); } catch { /* 今回だけ / this visit only */ } };
speak(lang); Promise.race([Promise.all([400, 700].map((w) => document.fonts.load(`${w} 20px ${SANS}`, '0123456789円漁業者市場店港町仲卸出荷匹令和八元年日本国十一ぶり切身'))), new Promise((r) => setTimeout(r, 1500))]).then(resize, resize);
// 新しい版に替わっても、入れた値段を残す / keep the price when a new version reloads the page
window.claude?.hot?.snapshot?.(() => ({ price })); window.claude?.hot?.ready?.((d) => { if (d?.price > 0 && d.price !== PRICE) { price = d.price; $('price').value = price; wake(); } });
