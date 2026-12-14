// Hero patterns: slime-mold particles spread over the hero, fill it, then settle into a Japanese pattern.
// Ported from the prototype docs/prototypes/hero-curiosity/slime-to-pattern.html (same model and patterns).
// Movement: the Physarum agent model of Jones (2010). The patterns follow the pattern dictionary and the user's references.
/* eslint-disable */
// @ts-nocheck
let INK = '#0A0A0A', MIRU = '#596327';
  var TAU = Math.PI * 2, CS = 2;
  var DOTP = { samekomon: 1, ichimatsu: 1 };   // patterns the particles draw as dots, one particle to a dot
  // Speed and legibility (owner, 12-04, on a phone: the change from one pattern to the next was too slow to hold a
  // recruiter's attention, and the lines were too faint to read as the pattern). A change starts the new pattern
  // at MORPH_SWITCH and forms at MORPH_RATE a step (2 steps a frame: about 1.3 s), the first pattern in about 4 s;
  // the field pulls harder (PULL) and is blurred less (FIELD_BLUR), so the particles sit on thinner, denser lines.
  var MORPH_SWITCH = .6, MORPH_RATE = 1 / 240, PULL = 3.5, FIELD_BLUR = 1.1, SPREAD_STEPS = 200;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // cos/sin from a table: the particles turn by a fraction of a circle each step, so 1024 steps per turn is plenty
  var LUTN = 1024, LK = LUTN / TAU, COS = new Float32Array(LUTN), SIN = new Float32Array(LUTN);
  for (var li = 0; li < LUTN; li++) { COS[li] = Math.cos(li / LK); SIN[li] = Math.sin(li / LK); }
  function lc(a) { return COS[((a * LK) | 0) & 1023]; }
  function ls(a) { return SIN[((a * LK) | 0) & 1023]; }

  // ---------- the patterns ----------
  // groups: liked = chosen by the user (2026-11-27); new = added from the user's own references; rest = not chosen
  var PATTERNS = [
    { id: 'asanoha', jp: '麻の葉', en: 'Asanoha', g: 'liked' },
    { id: 'ichimatsu', jp: '市松', en: 'Ichimatsu', g: 'liked' },
    { id: 'seigaiha', jp: '青海波', en: 'Seigaiha', g: 'liked' },
    { id: 'kikko', jp: '亀甲', en: 'Kikkō', g: 'liked' },
    { id: 'komochi', jp: '子持亀甲', en: 'Komochi kikkō', g: 'liked' },
    { id: 'shippo', jp: '七宝', en: 'Shippō', g: 'liked' },
    { id: 'saiwaibishi', jp: '幸菱', en: 'Saiwai-bishi', g: 'liked' },
    { id: 'samekomon', jp: '鮫小紋', en: 'Same-komon', g: 'liked' },
    { id: 'miru', jp: '海松丸', en: 'Miru-maru', g: 'liked' },
    { id: 'hanabishi', jp: '幸菱（丸い花菱）', en: 'Saiwai-bishi, rounded', g: 'liked' },
    { id: 'kuruwa', jp: '曲輪繋ぎ', en: 'Kuruwa tsunagi', g: 'liked' },
    { id: 'komochigoshi', jp: '子持格子', en: 'Komochi gōshi', g: 'liked' },
    { id: 'sankuzushi', jp: '三崩し', en: 'San-kuzushi', g: 'liked' },
    { id: 'kasumi', jp: '霞', en: 'Kasumi (mist bands)', g: 'liked' },
    { id: 'mandala', jp: '曼荼羅（金剛界）', en: 'Mandala grid', g: 'liked' },
    { id: 'karakusa', jp: '唐草', en: 'Karakusa', g: 'liked' },
    { id: 'jukou', jp: '珠光緞子', en: 'Jukō donsu', g: 'chajin' },
    { id: 'jouou', jp: '紹鷗緞子', en: 'Jōō donsu', g: 'chajin' },
    { id: 'rikyu', jp: '利休緞子', en: 'Rikyū donsu', g: 'chajin' },
    { id: 'oribe', jp: '織部緞子', en: 'Oribe donsu', g: 'chajin' },
    { id: 'enshu', jp: '遠州緞子', en: 'Enshū donsu', g: 'chajin' },
    { id: 'marumon', jp: '丸文', en: 'Maru-mon (roundels)', g: 'rest' },
    { id: 'matsukawabishi', jp: '松皮菱', en: 'Matsukawa-bishi', g: 'rest' },
    { id: 'kagome', jp: '籠目', en: 'Kagome', g: 'rest' },
    { id: 'uroko', jp: '鱗', en: 'Uroko', g: 'rest' },
    { id: 'bishamon', jp: '毘沙門亀甲', en: 'Bishamon kikkō', g: 'rest' },
    { id: 'tatewaku', jp: '立涌', en: 'Tatewaku', g: 'rest' },
    { id: 'amime', jp: '網目', en: 'Amime', g: 'rest' },
    { id: 'fundo', jp: '分銅繋ぎ', en: 'Fundō tsunagi', g: 'rest' },
    { id: 'higaki', jp: '檜垣', en: 'Higaki', g: 'rest' },
    { id: 'sayagata', jp: '紗綾形', en: 'Sayagata', g: 'rest' },
    { id: 'koji', jp: '工字繋ぎ', en: 'Kōji tsunagi', g: 'rest' },
    { id: 'shokko', jp: '蜀江', en: 'Shokkō', g: 'rest' },
    { id: 'kanzemizu', jp: '観世水', en: 'Kanze-mizu', g: 'rest' },
    { id: 'ryusui', jp: '流水', en: 'Ryūsui', g: 'rest' }
  ];
  function byId(id) { return PATTERNS.filter(function (p) { return p.id === id; })[0]; }

  // each pattern is drawn as lines on the lattice, then blurred into a soft attractant field
  // the size of one pattern repeat: from the height, but never so large that fewer than ~3.5 repeats fit across (phones)
  function patternScale(GW, GH) { return Math.min(GH / 2.3, GW / 3.5); }
  function template(name, GW, GH) {
    var oc = document.createElement('canvas'); oc.width = GW; oc.height = GH;
    drawPattern(oc.getContext('2d'), name, GW, GH);
    return blurToField(oc, GW, GH);
  }
  function drawPattern(c, name, GW, GH) {
    c.strokeStyle = '#000'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.lineCap = 'round';
    var s = patternScale(GW, GH), D = Math.hypot(GW, GH), i, j, k;
    function seg(a, b) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    function poly(pts, close) { c.beginPath(); pts.forEach(function (p, n) { if (n) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); if (close) c.closePath(); c.stroke(); }
    function circle(x, y, r, a0, a1) { c.beginPath(); c.arc(x, y, r, a0 || 0, a1 === undefined ? TAU : a1); c.stroke(); }
    function lines3(d, offs) {   // three families of parallel lines at 0, 60, 120 degrees
      [0, Math.PI / 3, 2 * Math.PI / 3].forEach(function (th, f) {
        var nx = -Math.sin(th), ny = Math.cos(th), tx = Math.cos(th), ty = Math.sin(th);
        for (var q = -D / d - 1; q < D / d + 1; q++) { var o = q * d + offs[f], px = GW / 2 + nx * o, py = GH / 2 + ny * o; seg([px - tx * D, py - ty * D], [px + tx * D, py + ty * D]); }
      });
    }
    function hexes(R, inner, skip) {
      var w = Math.sqrt(3) * R;
      for (j = -1; j < GH / (1.5 * R) + 2; j++) for (i = -1; i < GW / w + 2; i++) {
        if (skip && skip(i, j)) continue;
        var hx = i * w + (j % 2 ? w / 2 : 0), hy = j * 1.5 * R, pts = [], pin = [];
        for (k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3; pts.push([hx + R * Math.cos(a), hy + R * Math.sin(a)]); pin.push([hx + R * inner * Math.cos(a), hy + R * inner * Math.sin(a)]); }
        poly(pts, true); if (inner) poly(pin, true);
      }
    }
    function diamond(cx, cy, w, h) { poly([[cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2], [cx - w / 2, cy]], true); }
    function rotated(angle, fn) { c.save(); c.translate(GW / 2, GH / 2); c.rotate(angle); c.translate(-GW / 2, -GH / 2); fn(); c.restore(); }
    function spiral(cx, cy, r0, turns, start, dir) { var pts = []; for (var t = 0; t <= turns * TAU; t += .15) { var r = r0 * (1 - .78 * t / (turns * TAU)); pts.push([cx + r * Math.cos(start + dir * t), cy + r * Math.sin(start + dir * t)]); } poly(pts); }
    function peonyAt(x, y, r) { for (var q = 0; q < 6; q++) { var an = q * TAU / 6; circle(x + r * .7 * Math.cos(an), y + r * .7 * Math.sin(an), r * .38, an - 1.75, an + 1.75); } }
    function kikuAt(x, y, r) { circle(x, y, r); circle(x, y, r * .28); for (var q = 0; q < 12; q++) { var an = q * TAU / 12; seg([x + r * .34 * Math.cos(an), y + r * .34 * Math.sin(an)], [x + r * .92 * Math.cos(an), y + r * .92 * Math.sin(an)]); } }
    function flowerAt(x, y, r, n) { circle(x, y, r * .3); for (var q = 0; q < (n || 6); q++) { var an = q * TAU / (n || 6); circle(x + r * .62 * Math.cos(an), y + r * .62 * Math.sin(an), r * .4); } }
    function plumAt(x, y, r) { for (var q = 0; q < 5; q++) { var an = -Math.PI / 2 + q * TAU / 5; circle(x + r * .6 * Math.cos(an), y + r * .6 * Math.sin(an), r * .4); } circle(x, y, r * .16); }
    function rikyuAt(x, y, r) { var rd = r * .36; for (var q = 0; q < 5; q++) { var an = -Math.PI / 2 + q * TAU / 5, ca = Math.cos(an), sa = Math.sin(an); seg([x, y], [x + (r - rd) * ca, y + (r - rd) * sa]); circle(x + r * ca, y + r * sa, rd); } }
    function clearDisc(x, y, r) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
    // karakusa, from the pattern dictionary (p.90, 唐草(1)): S-curved stems in nested rows; at every bend a tendril curls
    // into the open bay (warabite), turning alternately left and right, and a small counter-curl springs from its rim.
    function karaVine(o) {
      var A = o.A, rowH = A * o.rowK, lam = A * o.lamK, R = A * o.curlK, sd = o.seed || 3, rr = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, nb = 0;
      for (var jr = -1; jr < GH / rowH + 1; jr++) {
        var y0 = jr * rowH + rowH / 2, ph = (o.alt && (jr & 1)) ? Math.PI : 0, pts = [];
        for (var x = -lam; x <= GW + lam; x += 2) pts.push([x, y0 + A * Math.sin(TAU * x / lam + ph)]);
        poly(pts);
        var xs0 = lam / 4 - ph / TAU * lam;
        for (var kb = -2; xs0 + kb * lam / 2 < GW + lam; kb++) {
          nb++; if (o.skip && rr() < o.skip) continue;
          var xb = xs0 + kb * lam / 2, sg = Math.sin(TAU * xb / lam + ph) > 0 ? 1 : -1, yb = y0 + sg * A;
          var cy = yb - sg * R, dir = (kb & 1) ? 1 : -1, st = sg > 0 ? Math.PI / 2 : -Math.PI / 2;
          var fl = o.flowerEvery && nb % o.flowerEvery === 0;
          spiral(xb, cy, R, fl ? .55 : o.turns, st, dir);
          if (fl) peonyAt(xb, cy, R * o.flowerK);
          if (o.sub) { var a2 = st + dir * Math.PI * .6, sx = xb + R * Math.cos(a2), sy = cy + R * Math.sin(a2), r2 = R * .42; spiral(sx + r2 * Math.cos(a2), sy + r2 * Math.sin(a2), r2, .9, a2 + Math.PI, -dir); }
        }
      }
    }
    function vine(y0, A, lam, phase, curlR, turns) {
      var pts = []; for (var x = -lam; x < GW + lam; x += 1.5) pts.push([x, y0 + A * Math.sin(TAU * x / lam + phase)]); poly(pts);
      for (var m = -1; m < GW / (lam / 2) + 2; m++) {
        var xk = (m + .25) * lam / 2 - phase / TAU * lam, yk = y0 + A * Math.sin(TAU * xk / lam + phase), sg = m % 2 ? 1 : -1;
        spiral(xk, yk + sg * curlR, curlR, turns, -sg * Math.PI / 2, sg);
      }
    }

    switch (name) {
      case 'asanoha': {
        var hh = s * Math.sqrt(3) / 2, P = function (i, j) { return [i * s + (j % 2 ? s / 2 : 0), j * hh]; };
        for (j = -1; j < GH / hh + 2; j++) for (i = -1; i < GW / s + 2; i++) {
          var tris = j % 2 === 0 ? [[P(i, j), P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i, j + 1), P(i + 1, j + 1)]] : [[P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i, j + 1), P(i + 1, j + 1)]];
          tris.forEach(function (t) { var m = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]; seg(t[0], t[1]); seg(t[1], t[2]); seg(t[2], t[0]); t.forEach(function (v) { seg(v, m); }); });
        }
        break;
      }
      case 'seigaiha': {
        var r = s * .62;
        for (j = -1; j < GH / (r * .5) + 3; j++) for (i = -1; i < GW / (2 * r) + 2; i++) {
          var cx = i * 2 * r + (j % 2 ? r : 0), cy = j * r * .5;
          c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(cx, cy, r * .98, Math.PI, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
          [1, .68, .36].forEach(function (q) { circle(cx, cy, r * q, Math.PI, TAU); });
        }
        break;
      }
      case 'kikko': hexes(s * .55); break;
      case 'komochi': hexes(s * .6, .55); break;
      case 'bishamon': hexes(s * .42, 0, function (i, j) { return ((i - (j >> 1) * 0) + 2 * j) % 3 === 0; }); break;
      case 'shippo': { var rr = s * .45; for (j = -1; j < GH / (2 * rr) + 2; j++) for (i = -1; i < GW / (2 * rr) + 2; i++) { circle(i * 2 * rr, j * 2 * rr, rr); circle(i * 2 * rr + rr, j * 2 * rr + rr, rr); } break; }
      case 'karakusa': karaVine({ A: s * .32, rowK: 2.3, lamK: 5, curlK: .95, turns: 1.5, sub: true, seed: 3 }); break;
      // the tea masters' fabrics (名物裂茶人図鑑 p.128-129). Dragons and flames are left out: the slime cannot draw figures.
      case 'jukou': karaVine({ A: s * .3, rowK: 2.8, lamK: 6.4, curlK: .92, turns: 1.3, sub: true, skip: .15, flowerEvery: 2, flowerK: 1, seed: 11 }); break;   // 珠光: peony scrolls, sparse
      case 'jouou': karaVine({ A: s * .3, rowK: 2.4, lamK: 5.6, curlK: .92, turns: 1.3, sub: true, flowerEvery: 3, flowerK: .9, seed: 5 }); break;   // 紹鷗: peony scrolls, more flowing and continuous
      case 'rikyu': {       // 利休: plum blossoms of five round dots, each dot joined to the centre by a thin line (Tatsumura: "five dots
        // and a lineal construction to combine these dots"); the dots stand apart, and the blossoms are spread on a staggered grid, not touching.
        var rf = s * .2, dxR = rf * 6, dyR = rf * 3;
        for (j = -1; j < GH / dyR + 1; j++) for (i = -1; i < GW / dxR + 1; i++) rikyuAt(i * dxR + (j & 1 ? dxR / 2 : 0), j * dyR, rf);
        break;
      }
      case 'oribe': {       // 織部: running waves, with plum blossoms floating over them
        var spW = s * .17;
        for (j = -6; j < GH / spW + 6; j++) { var pw = []; for (var xw = 0; xw <= GW; xw += 2) pw.push([xw, j * spW + xw * .12 + s * .14 * Math.sin(TAU * xw / (s * 2.2) + j * .35)]); poly(pw); }
        var seedO = 9, ro = function () { seedO = (seedO * 16807) % 2147483647; return seedO / 2147483647; }, rpl = s * .26;
        for (j = 0; j < GH / (s * .8) + 1; j++) for (i = -1; i < GW / (s * 1.15) + 1; i++) { var pxo = i * s * 1.15 + (j & 1 ? s * .57 : 0) + (ro() - .5) * s * .4, pyo = j * s * .8 + s * .3 + (ro() - .5) * s * .25; clearDisc(pxo, pyo, rpl * 1.12); plumAt(pxo, pyo, rpl); }
        break;
      }
      case 'enshu': {       // 遠州: a stone-pavement grid, each square holding a roundel - shippō, chrysanthemum or peony in turn
        var qE = GH / 2.4, rE = qE * .36;
        for (var gx = -qE; gx <= GW + qE; gx += qE) seg([gx, 0], [gx, GH]);
        for (var gy = 0; gy <= GH + qE; gy += qE) seg([0, gy], [GW, gy]);
        for (j = 0; j < GH / qE + 1; j++) for (i = -1; i < GW / qE + 1; i++) {
          var ex = i * qE + qE / 2, ey = j * qE + qE / 2, ty = ((i + j) % 3 + 3) % 3;
          if (ty === 0) { circle(ex, ey, rE); circle(ex + rE, ey + rE, rE, Math.PI, Math.PI * 1.5); circle(ex - rE, ey + rE, rE, Math.PI * 1.5, TAU); circle(ex - rE, ey - rE, rE, 0, Math.PI / 2); circle(ex + rE, ey - rE, rE, Math.PI / 2, Math.PI); }
          else if (ty === 1) kikuAt(ex, ey, rE);
          else peonyAt(ex, ey, rE);
        }
        break;
      }
      case 'kanzemizu': for (j = 0; j < 2; j++) vine((j + .5) * GH / 2, s * .2, s * 2.1, j * Math.PI * .7, s * .28, 2.1); break;
      case 'ryusui': {
        for (j = 0; j < 7; j++) { var y0 = (j + .5) * GH / 7, ph = j * 1.3, pts = []; for (var x = 0; x <= GW; x += 2) pts.push([x, y0 + s * .12 * Math.sin(x / (s * .9) + ph) + s * .07 * Math.sin(x / (s * .37) + ph * 2)]); poly(pts); }
        break;
      }
      case 'saiwaibishi': {
        var W = s * .95, H = s * .7, sx = W * 1.12, sy = H * .58;
        for (j = -1; j < GH / sy + 2; j++) for (i = -1; i < GW / sx + 2; i++) {
          var bx = i * sx + (j % 2 ? sx / 2 : 0), by = j * sy, w2 = W / 2 * .92, h2 = H / 2 * .92;
          diamond(bx - W / 4, by, w2, h2); diamond(bx + W / 4, by, w2, h2); diamond(bx, by - H / 4, w2, h2); diamond(bx, by + H / 4, w2, h2);
        }
        break;
      }
      case 'matsukawabishi': {
        var MW = s * .9, MH = s * .95, mx = MW * 1.05, my = MH * .55;
        for (j = -1; j < GH / my + 2; j++) for (i = -1; i < GW / mx + 2; i++) {
          var px = i * mx + (j % 2 ? mx / 2 : 0), py = j * my;
          diamond(px, py, MW, MH * .45); diamond(px, py - MH * .28, MW * .48, MH * .3); diamond(px, py + MH * .28, MW * .48, MH * .3);
        }
        break;
      }
      case 'ichimatsu': {
        var q = s * .42, hs = q / 6;
        for (var gx = 0; gx <= GW + q; gx += q) seg([gx, 0], [gx, GH]);
        for (var gy = 0; gy <= GH + q; gy += q) seg([0, gy], [GW, gy]);
        for (j = 0; j < GH / q + 1; j++) for (i = 0; i < GW / q + 1; i++) if ((i + j) % 2 === 0) for (var hy = hs; hy < q; hy += hs) seg([i * q + 2, j * q + hy], [i * q + q - 2, j * q + hy]);
        break;
      }
      case 'kagome': lines3(s * .5, [0, 0, s * .25]); break;
      case 'uroko': lines3(s * .55, [0, 0, 0]); break;
      case 'tatewaku': {
        var Wc = s * .75, lam = s * 1.15;
        for (i = -1; i < GW / Wc + 2; i++) [-1, 1].forEach(function (sd) { var pts = []; for (var y = 0; y <= GH; y += 1.5) pts.push([i * Wc + sd * (Wc * .26 + Wc * .17 * Math.sin(TAU * y / lam)), y]); poly(pts); });
        break;
      }
      case 'amime': {
        var hr = s * .3, d = s * .55;
        for (j = -1; j < GH / hr + 2; j++) { var off = (j % 2) * d / 2; for (i = -1; i < GW / d + 2; i++) { c.beginPath(); c.moveTo(i * d + off, j * hr); c.quadraticCurveTo((i + .5) * d + off, j * hr + hr * 1.7, (i + 1) * d + off, j * hr); c.stroke(); } }
        break;
      }
      case 'fundo': { var rf = s * .33; for (j = -1; j < GH / rf + 2; j++) for (i = -1; i < GW / (2 * rf) + 2; i++) circle(i * 2 * rf + (j % 2 ? rf : 0), j * rf, rf); break; }
      case 'higaki': rotated(Math.PI / 4, function () { var b = s * .42; for (var J = -Math.ceil(D / b); J < D / b; J++) for (var I = -Math.ceil(D / b); I < D / b; I++) { var x0 = GW / 2 + I * b, y0 = GH / 2 + J * b; c.strokeRect(x0, y0, b, b); if ((I + J) % 2) seg([x0, y0 + b / 2], [x0 + b, y0 + b / 2]); else seg([x0 + b / 2, y0], [x0 + b / 2, y0 + b]); } }); break;
      case 'sayagata': rotated(-.42, function () { var u = s * .24; for (var J = -Math.ceil(D / (2 * u)); J < D / (2 * u); J++) for (var I = -Math.ceil(D / (2 * u)); I < D / (2 * u); I++) { var cx = GW / 2 + I * 2 * u, cy = GH / 2 + J * 2 * u; poly([[cx + u, cy + u], [cx + u, cy], [cx - u, cy], [cx - u, cy - u]]); poly([[cx - u, cy + u], [cx, cy + u], [cx, cy - u], [cx + u, cy - u]]); } }); break;
      case 'koji': { var ku = s * .36; for (j = -1; j < GH / (2 * ku) + 2; j++) for (i = -1; i < GW / (2 * ku) + 2; i++) { var kx = i * 2 * ku, ky = j * 2 * ku, v = (i + j) % 2 === 0; if (v) { seg([kx - ku, ky - ku * .7], [kx + ku, ky - ku * .7]); seg([kx - ku, ky + ku * .7], [kx + ku, ky + ku * .7]); seg([kx, ky - ku * .7], [kx, ky + ku * .7]); } else { seg([kx - ku * .7, ky - ku], [kx - ku * .7, ky + ku]); seg([kx + ku * .7, ky - ku], [kx + ku * .7, ky + ku]); seg([kx - ku * .7, ky], [kx + ku * .7, ky]); } } break; }
      case 'samekomon': {   // fine dots laid along overlapping arcs; the particles gather into the dots
        var rs = s * .62; c.fillStyle = '#000';
        for (j = -1; j < GH / (rs * .5) + 3; j++) for (i = -1; i < GW / (2 * rs) + 2; i++) {
          var scx = i * 2 * rs + (j % 2 ? rs : 0), scy = j * rs * .5;
          c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(scx, scy, rs * .98, Math.PI, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
          [1, .7, .4].forEach(function (q) { var rr2 = rs * q, nd = Math.max(3, Math.round(Math.PI * rr2 / (s * .24))); for (var dI = 0; dI <= nd; dI++) { var an2 = Math.PI + Math.PI * dI / nd; c.beginPath(); c.arc(scx + rr2 * Math.cos(an2), scy + rr2 * Math.sin(an2), s * .05, 0, TAU); c.fill(); } });
        }
        break;
      }
      case 'miru': {        // miru seaweed roundels: branches that fork in two, like the network itself (and the logo colour's namesake)
        var mr = s * .62, msx = mr * 2.2, msy = mr * 1.9;
        var branch = function (x, y, an, len, dep) { var x2 = x + Math.cos(an) * len, y2 = y + Math.sin(an) * len; seg([x, y], [x2, y2]); if (dep > 0) { branch(x2, y2, an - .42, len * .72, dep - 1); branch(x2, y2, an + .42, len * .72, dep - 1); } };
        for (j = -1; j < GH / msy + 2; j++) for (i = -1; i < GW / msx + 2; i++) { var mcx = i * msx + (j % 2 ? msx / 2 : 0), mcy = j * msy; for (k = 0; k < 5; k++) branch(mcx, mcy, -Math.PI / 2 + k * TAU / 5, mr * .34, 3); }
        break;
      }
      case 'hanabishi': {
        var L = s * .5, LV = .8;
        function petal(cx, cy, ang, Lp) {
          var pts = [[.22, 0]], k2;
          for (k2 = 125; k2 >= -80; k2 -= 8) { var r1 = k2 * Math.PI / 180; pts.push([.6 + .27 * Math.cos(r1), .23 + .27 * Math.sin(r1)]); }
          for (k2 = 80; k2 >= -125; k2 -= 8) { var r2 = k2 * Math.PI / 180; pts.push([.6 + .27 * Math.cos(r2), -.23 + .27 * Math.sin(r2)]); }
          pts.push([.22, 0]);
          poly(pts.map(function (uv) { var u = uv[0] * Lp, v = uv[1] * Lp; return [cx + u * Math.cos(ang) - v * Math.sin(ang), cy + u * Math.sin(ang) + v * Math.cos(ang)]; }));
        }
        var hsx = L * 2.9, hsy = L * LV * 1.45;   // each flower stands apart, as in 幸菱 / 業平菱
        for (j = -1; j < GH / hsy + 2; j++) for (i = -1; i < GW / hsx + 2; i++) {
          var hx2 = i * hsx + (j & 1 ? hsx / 2 : 0), hy2 = j * hsy;
          petal(hx2, hy2, 0, L); petal(hx2, hy2, Math.PI, L); petal(hx2, hy2, Math.PI / 2, L * LV); petal(hx2, hy2, -Math.PI / 2, L * LV);
        }
        break;
      }
      case 'kuruwa': {      // interlocking rings in rows
        var kr = s * .3; for (j = -1; j < GH / (kr * 1.7) + 2; j++) for (i = -1; i < GW / (kr * 1.45) + 2; i++) { c.beginPath(); c.ellipse(i * kr * 1.45 + (j % 2 ? kr * .72 : 0), j * kr * 1.7, kr, kr * .78, 0, 0, TAU); c.stroke(); }
        break;
      }
      case 'komochigoshi': { // a lattice of paired lines, one thick and one thin
        var cq = s * .62, gap = cq * .22;
        for (var gx2 = -cq; gx2 <= GW + cq; gx2 += cq) { c.lineWidth = 2.2; seg([gx2, 0], [gx2, GH]); c.lineWidth = 1; seg([gx2 + gap, 0], [gx2 + gap, GH]); }
        for (var gy2 = -cq; gy2 <= GH + cq; gy2 += cq) { c.lineWidth = 2.2; seg([0, gy2], [GW, gy2]); c.lineWidth = 1; seg([0, gy2 + gap], [GW, gy2 + gap]); }
        c.lineWidth = 1.3;
        break;
      }
      case 'sankuzushi': {  // three parallel bars, turning a quarter in each square
        var bq = s * .82;
        for (j = -1; j < GH / bq + 1; j++) for (i = -1; i < GW / bq + 1; i++) { var bx2 = i * bq, by2 = j * bq; for (k = 1; k <= 3; k++) { var o2 = k * bq / 4; if ((i + j) % 2) seg([bx2 + bq * .12, by2 + o2], [bx2 + bq * .88, by2 + o2]); else seg([bx2 + o2, by2 + bq * .12], [bx2 + o2, by2 + bq * .88]); } }
        break;
      }
      case 'kasumi': {      // e-gasumi (工霞): from the pattern dictionary (p.136, 「花菱に霞と秋草文様縫箔」). One mist is a cluster of
        // 3-4 thin outlined bands stacked close together, each row shifted a little; every other row is split at one point,
        // and short vertical strokes pass through the split to join the rows above and below (the shape of エ / 工).
        // The clusters lie loosely, with open ground between them.
        var seedK = 7, rk = function () { seedK = (seedK * 16807) % 2147483647; return seedK / 2147483647; };
        var bh = s * .16, rp = bh * 1.85;   // bands and gaps wide enough that the slime keeps them apart
        function pill(x0, x1, y) { if (x1 - x0 < bh * 1.2) return; c.beginPath(); c.moveTo(x0 + bh / 2, y - bh / 2); c.lineTo(x1 - bh / 2, y - bh / 2); c.arc(x1 - bh / 2, y, bh / 2, -Math.PI / 2, Math.PI / 2); c.lineTo(x0 + bh / 2, y + bh / 2); c.arc(x0 + bh / 2, y, bh / 2, Math.PI / 2, Math.PI * 1.5); c.stroke(); }
        function cluster(cx, cy, wc) {
          var nr = 3, gp = bh * 1.3, xs = cx + (rk() - .5) * wc * .3, y0 = cy - (nr - 1) * rp / 2, rows = [];
          for (var r = 0; r < nr; r++) { var off = (rk() - .5) * wc * .3, ln = wc * (r % 2 ? .95 : (.7 + rk() * .3)) * (r === nr - 1 ? .8 : 1); rows.push([cx + off - ln / 2, cx + off + ln / 2, y0 + r * rp]); }
          rows.forEach(function (R, r) {
            var x0 = Math.min(R[0], xs - gp * 1.5), x1 = Math.max(R[1], xs + gp * 1.5);
            if (r % 2) { pill(x0, xs - gp / 2, R[2]); pill(xs + gp / 2, x1, R[2]); } else pill(R[0], R[1], R[2]);
          });
          for (var r2 = 1; r2 < nr; r2 += 2) {   // the vertical strokes through the split, joining the rows above and below
            var ya = rows[r2 - 1][2] + bh / 2, yb = r2 + 1 < nr ? rows[r2 + 1][2] - bh / 2 : rows[r2][2] + bh / 2;
            seg([xs - gp * .28, ya], [xs - gp * .28, yb]); seg([xs + gp * .28, ya], [xs + gp * .28, yb]);
          }
        }
        var cw = s * 2.4, ch = GH / 2.55;
        for (j = -1; j < GH / ch + 1; j++) for (i = -1; i < GW / cw + 1; i++) {
          cluster(i * cw + (j & 1 ? cw / 2 : 0) + (rk() - .5) * cw * .35, j * ch + ch / 2 + (rk() - .5) * ch * .3, cw * (.6 + rk() * .25));
        }
        break;
      }
      case 'mandala': {     // the Diamond-realm grid: squares, each holding a large circle and five small ones in a cross
        var mq = GH / 2.05;
        for (j = -1; j < GH / mq + 1; j++) for (i = -1; i < GW / mq + 1; i++) {
          var mx3 = i * mq + mq / 2, my3 = j * mq + mq / 2 + (GH - Math.floor(GH / mq) * mq) / 2;
          c.strokeRect(mx3 - mq * .47, my3 - mq * .47, mq * .94, mq * .94); circle(mx3, my3, mq * .42);
          var rm = mq * .13;
          [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o3) { circle(mx3 + o3[0] * rm * 2.05, my3 + o3[1] * rm * 2.05, rm); });
          [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (o4) { circle(mx3 + o4[0] * rm * 1.75, my3 + o4[1] * rm * 1.75, rm * .42); });
        }
        break;
      }
      case 'marumon': {     // scattered roundels of a few sizes, each a ring within a ring
        var seedM = 11, rm = function () { seedM = (seedM * 16807) % 2147483647; return seedM / 2147483647; };
        var msp = s * .95;
        for (j = -1; j < GH / (msp * .86) + 1; j++) for (i = -1; i < GW / msp + 1; i++) { var mcx2 = i * msp + (j % 2 ? msp / 2 : 0) + (rm() - .5) * msp * .25, mcy2 = j * msp * .86 + (rm() - .5) * msp * .2, mr2 = msp * (.28 + rm() * .14); circle(mcx2, mcy2, mr2); circle(mcx2, mcy2, mr2 * .62); }
        break;
      }
      case 'shokko': { var a8 = s * .62, r8 = a8 / (2 * Math.cos(Math.PI / 8)); for (j = -1; j < GH / a8 + 2; j++) for (i = -1; i < GW / a8 + 2; i++) { var o = []; for (k = 0; k < 8; k++) { var an = Math.PI / 8 + k * Math.PI / 4; o.push([i * a8 + r8 * Math.cos(an), j * a8 + r8 * Math.sin(an)]); } poly(o, true); } break; }
    }
  }
  function blurToField(oc, GW, GH) {
    var oc2 = document.createElement('canvas'); oc2.width = GW; oc2.height = GH; var c2 = oc2.getContext('2d');
    c2.filter = 'blur(' + FIELD_BLUR + 'px)'; c2.drawImage(oc, 0, 0);
    var dd = c2.getImageData(0, 0, GW, GH).data, out = new Float32Array(GW * GH), mx2 = 0;
    for (var p = 0; p < GW * GH; p++) { out[p] = dd[4 * p + 3] / 255; if (out[p] > mx2) mx2 = out[p]; }
    if (mx2 > 0) for (p = 0; p < GW * GH; p++) out[p] = Math.min(1, out[p] / (mx2 * .55));   // lines and crossings pull alike (no clumps at the nodes)
    return out;
  }

  // ---------- the simulation (one instance for the stage, one per gallery tile) ----------
  function createSim(w, h, patternId, opts) {
    opts = opts || {};
    var GW = Math.floor(w / CS), GH = Math.floor(h / CS), N = GW * GH;
    var S = { w: w, h: h, GW: GW, GH: GH, occ: new Int32Array(N), T: new Float32Array(N), T2: new Float32Array(N), x: [], y: [], d: [], c: [], on: [], r: [], step: 0, phase: 1, morph: 0, fullAt: null, pattern: patternId, ink: opts.ink || null, onPhase: opts.onPhase || function () {} };
    // the edge fade and the corner softening (they keep the network from tracing a frame) are sized for the desktop area;
    // on a small area (phones) they shrink, so the pattern reaches the edges
    S.edgeK = Math.max(0.05, Math.min(1, (Math.min(GW, GH) - 160) / 64));
    S.pat = template(patternId, GW, GH);
    function indexPat() { var idx = [], val = []; for (var q = 0; q < N; q++) if (S.pat[q] > .02) { idx.push(q); val.push(S.pat[q]); } S.patIdx = Int32Array.from(idx); S.patVal = Float32Array.from(val); }
    indexPat();
    S.TH = new Float32Array(N);
    // same-komon: the particles themselves become the dots. Each particle heads for its nearest dot centre.
    function sameDots() {
      // Measured from a real same-komon stencil (Ise katagami): the whole cloth is covered with round holes,
      // laid along the concentric rings of fans. The fans overlap like seigaiha, so only the outer crescent of each shows.
      // Along an arc the holes are one pitch apart, the same as the gap between rings; a hole is about half the pitch across;
      // a fan's radius is about 20 pitches. The pitch here is set so that there is about one particle for every hole.
      var nA = 0; for (var a0 = 0; a0 < S.x.length; a0++) if (!(S.free && S.free[a0])) nA++;
      var pch = Math.max(2.4, Math.sqrt((GW - 3) * (GH - 3) / Math.max(1, nA)) * 1.04);
      var R = pch * 20, rows = [], fans = [];
      var seedD = 7, rr = function () { seedD = (seedD * 16807) % 2147483647; return seedD / 2147483647; };
      for (var j = -2; j < GH / (R * .5) + 3; j++) for (var i = -2; i < GW / (2 * R) + 2; i++) fans.push([i * 2 * R + (j & 1 ? R : 0), j * R * .5, j]);
      function owner(x, y) {   // the fan drawn last (lowest row) whose upper half-disc covers the point
        var best = null;
        for (var f = 0; f < fans.length; f++) { var F = fans[f]; if (y <= F[1] + 1e-6 && (x - F[0]) * (x - F[0]) + (y - F[1]) * (y - F[1]) <= R * R && (!best || F[2] > best[2])) best = F; }
        return best;
      }
      var out = [], HB = pch * .62, HW = Math.ceil(GW / HB) + 2, hash = {};
      function near(x, y) { var hx = (x / HB) | 0, hy = (y / HB) | 0; for (var yy = hy - 1; yy <= hy + 1; yy++) for (var xx = hx - 1; xx <= hx + 1; xx++) { var L = hash[yy * HW + xx]; if (!L) continue; for (var t = 0; t < L.length; t += 2) { var dx = L[t] - x, dy = L[t + 1] - y; if (dx * dx + dy * dy < pch * pch * .5) return true; } } return false; }
      function put(x, y) { var k = ((y / HB) | 0) * HW + ((x / HB) | 0); (hash[k] = hash[k] || []).push(x, y); out.push(x, y); }
      fans.forEach(function (F) {
        if (F[0] < -R || F[0] > GW + R || F[1] < -1 || F[1] > GH + R) return;
        for (var k = Math.round(R / pch); k >= 1; k--) {   // outer ring first, so the crescent edge is clean
          var r = k * pch, nd = Math.max(1, Math.round(Math.PI * r / pch));
          for (var m = 0; m <= nd; m++) {
            var an = Math.PI + Math.PI * m / nd, x = F[0] + r * Math.cos(an), y = F[1] + r * Math.sin(an);
            if (x < 1 || y < 1 || x > GW - 2 || y > GH - 2) continue;
            if (owner(x, y) !== F || near(x, y)) continue;
            // cut by hand with a round blade: each hole sits a little off the ideal point
            put(x + (rr() - .5) * pch * .12, y + (rr() - .5) * pch * .12);
          }
        }
      });
      S.pch = pch; S.dotR = pch * .26;   // hole diameter about half the pitch
      S.dotJ = new Float32Array(out.length / 2); for (var q = 0; q < S.dotJ.length; q++) S.dotJ[q] = .9 + rr() * .2;
      return out;
    }
    // ichimatsu: squares of two colours alternate (pattern dictionary p.22). The dark squares are stippled evenly with dots,
    // as many as there are particles, so each particle settles into one dot; the light squares stay open.
    function checkDots() {
      var nA = 0; for (var a0 = 0; a0 < S.x.length; a0++) if (!(S.free && S.free[a0])) nA++;
      var q = patternScale(GW, GH) * .42, pch = Math.max(2.4, Math.sqrt((GW - 3) * (GH - 3) * .5 / Math.max(1, nA)) * 1.04), out = [];
      var seedC = 13, rc = function () { seedC = (seedC * 16807) % 2147483647; return seedC / 2147483647; };
      for (var j = 0; j < GH / q + 1; j++) for (var i = 0; i < GW / q + 1; i++) {
        if ((i + j) % 2) continue;
        for (var y = j * q + pch * .6; y < (j + 1) * q - pch * .3; y += pch) for (var x = i * q + pch * .6; x < (i + 1) * q - pch * .3; x += pch) {
          var xx = x + (rc() - .5) * pch * .1, yy = y + (rc() - .5) * pch * .1;
          if (xx > 1 && yy > 1 && xx < GW - 2 && yy < GH - 2) out.push(xx, yy);
        }
      }
      S.pch = pch; S.dotR = pch * .3;
      S.dotJ = new Float32Array(out.length / 2); for (var k = 0; k < S.dotJ.length; k++) S.dotJ[k] = .92 + rc() * .16;
      return out;
    }
    S.dots = null; S.target = [];
    S.dotsFor = function () {
      if (!DOTP[S.pattern]) return null;
      if (!S.dots) {
        S.dots = S.pattern === 'samekomon' ? sameDots() : checkDots(); var D2 = S.dots, nd = D2.length / 2, B = 8, BW = Math.ceil(GW / B), BH = Math.ceil(GH / B);
        S.bucket = []; for (var bI = 0; bI < BW * BH; bI++) S.bucket.push([]);
        for (var q = 0; q < nd; q++) S.bucket[Math.min(BH - 1, (D2[2 * q + 1] / B) | 0) * BW + Math.min(BW - 1, (D2[2 * q] / B) | 0)].push(q);
        S.load = new Int32Array(nd); S.BW = BW; S.BH = BH; S.B = B;
        var agents = []; for (var a2 = 0; a2 < S.x.length; a2++) if (!(S.free && S.free[a2])) agents.push(a2);
        S.cap = 1;
        for (var k = agents.length - 1; k > 0; k--) { var r2 = (Math.random() * (k + 1)) | 0, tmp = agents[k]; agents[k] = agents[r2]; agents[r2] = tmp; }
        agents.forEach(function (a3) { S.assign(a3); });
      }
      return S.dots;
    };
    S.assign = function (a) {
      var D2 = S.dots, x = S.x[a], y = S.y[a], bx = Math.min(S.BW - 1, (x / S.B) | 0), by = Math.min(S.BH - 1, (y / S.B) | 0);
      for (var ring = 0; ring < Math.max(S.BW, S.BH); ring++) {
        var best = -1, bd = 1e18;
        for (var yy = by - ring; yy <= by + ring; yy++) for (var xx = bx - ring; xx <= bx + ring; xx++) {
          if (yy < 0 || xx < 0 || yy >= S.BH || xx >= S.BW || (Math.abs(yy - by) !== ring && Math.abs(xx - bx) !== ring)) continue;
          var L = S.bucket[yy * S.BW + xx];
          for (var t = 0; t < L.length; t++) { var q = L[t]; if (S.load[q] >= S.cap) continue; var dd = (D2[2 * q] - x) * (D2[2 * q] - x) + (D2[2 * q + 1] - y) * (D2[2 * q + 1] - y); if (dd < bd) { bd = dd; best = q; } }
        }
        if (best >= 0) { S.load[best]++; S.target[a] = 2 * best; return; }
      }
      if (S.cap < 64) { S.cap++; S.assign(a); } else S.target[a] = 0;   // all holes taken: allow one more per hole
    };
    S.seed = [Math.round(GW * .2), Math.round(GH * .55)];
    function add(i, j, dir) { var c = j * GW + i; if (S.occ[c]) return false; S.x.push(i + .5); S.y.push(j + .5); S.d.push(dir); S.c.push(c); S.occ[c] = S.x.length; return true; }
    var target = Math.round(N * .15), tries = 0;
    while (S.x.length < target && tries < target * 4) { tries++; var ii = (Math.random() * GW) | 0, jj = (Math.random() * GH) | 0; if (add(ii, jj, Math.atan2(jj - S.seed[1], ii - S.seed[0]) + rnd(-.7, .7))) { S.on.push(!!opts.allOn); S.r.push(Math.hypot(ii - S.seed[0], jj - S.seed[1])); } }
    S.reach = Math.hypot(Math.max(S.seed[0], GW - S.seed[0]), Math.max(S.seed[1], GH - S.seed[1]));

    S.setPhase = function (p) { S.phase = p; S.onPhase(p); };
    S.setPattern = function (id) { S.pattern = id; S.pat = template(id, GW, GH); indexPat(); S.dots = null; S.target = []; };
    S.tick = function () {
      var T = S.T, occ = S.occ, n = S.x.length, SO = 7, SA = Math.PI / 4, RA = Math.PI / 4, DEP = 5, DOTS = S.morph > 0 ? S.dotsFor() : null;
      function at(x, y) { var i = x | 0, j = y | 0; if (i < 0 || j < 0 || i >= GW || j >= GH) return -1; return T[j * GW + i]; }
      var front = S.reach * Math.min(1, S.step / (SPREAD_STEPS + 10)) + 4;      // the active zone reaches the far corner in about 1.7 s
      var start = (Math.random() * n) | 0;
      for (var m = 0; m < n; m++) {
        var a = (start + m) % n; if (!S.on[a]) { if (S.r[a] < front) S.on[a] = true; else continue; }
        var x = S.x[a], y = S.y[a], d = S.d[a];
        var F = at(x + lc(d) * SO, y + ls(d) * SO), L = at(x + lc(d - SA) * SO, y + ls(d - SA) * SO), R = at(x + lc(d + SA) * SO, y + ls(d + SA) * SO);
        if (F > L && F > R) { } else if (F < L && F < R) d += (Math.random() < .5 ? -1 : 1) * RA; else if (L > R) d -= RA; else if (R > L) d += RA;
        if (DOTS && Math.random() < 1 - Math.pow(1 - S.morph, 3)) {
          var tg = S.target[a]; if (tg === undefined) { S.assign(a); tg = S.target[a]; }
          var tx = DOTS[tg] - x, ty = DOTS[tg + 1] - y, dist = Math.hypot(tx, ty);
          d = dist > 1.1 ? Math.atan2(ty, tx) + rnd(-.15, .15) : rnd(0, TAU);   // close to its dot it keeps moving, but stays
          var hm = true;
        } else hm = false;
        var nx = x + lc(d), ny = y + ls(d), i = nx | 0, j = ny | 0;
        if (i < 0 || i >= GW) { S.d[a] = Math.PI - d + rnd(-.3, .3); continue; }            // the edge is a wall: bounce off it
        if (j < 0 || j >= GH) { S.d[a] = -d + rnd(-.3, .3); continue; }
        var c = j * GW + i;
        if (c !== S.c[a] && occ[c] && hm) { S.x[a] = nx; S.y[a] = ny; S.d[a] = d; continue; }
        if (c !== S.c[a] && occ[c]) { S.d[a] = rnd(0, TAU); continue; }                    // one particle per cell
        if (c !== S.c[a]) { occ[S.c[a]] = 0; occ[c] = a + 1; S.c[a] = c; }
        S.x[a] = nx; S.y[a] = ny; S.d[a] = d; T[c] += DEP;
      }
      var TUNE = DOTP[S.pattern] ? { gain: .001, decay: .75 } : {};
      if (S.morph > 0) { var P = S.pat, kk = (1 - Math.pow(1 - S.morph, 2.5)) * PULL *   /* ease-out: the shape shows early, then settles softly */ (TUNE.gain ? 1 + (TUNE.gain / PULL - 1) * S.morph : 1); var PI2 = S.patIdx, PV = S.patVal; for (var p = 0; p < PI2.length; p++) T[PI2[p]] += kk * PV[p]; }
      var T2 = S.T2, decay = TUNE.decay ? .9 + (TUNE.decay - .9) * S.morph : .9;
      var TH = S.TH;
      for (var y2 = 0; y2 < GH; y2++) {   // horizontal pass
        var o = y2 * GW; TH[o] = (T[o] + T[o + 1]) * .5;
        for (var x2 = 1; x2 < GW - 1; x2++) TH[o + x2] = (T[o + x2 - 1] + T[o + x2] + T[o + x2 + 1]) * (1 / 3);
        TH[o + GW - 1] = (T[o + GW - 2] + T[o + GW - 1]) * .5;
      }
      for (var x3 = 0; x3 < GW; x3++) T2[x3] = (TH[x3] + TH[x3 + GW]) * .5 * decay;   // vertical pass, with decay
      for (var y3 = 1; y3 < GH - 1; y3++) { var o2 = y3 * GW; for (var x4 = 0; x4 < GW; x4++) T2[o2 + x4] = (TH[o2 + x4 - GW] + TH[o2 + x4] + TH[o2 + x4 + GW]) * (decay / 3); }
      var oL = (GH - 1) * GW; for (var x5 = 0; x5 < GW; x5++) T2[oL + x5] = (TH[oL + x5 - GW] + TH[oL + x5]) * .5 * decay;
      // the walls hold little chemical, and the corners even less, so the network does not trace a frame
      for (var e = 0, eN = Math.max(1, Math.round(4 * S.edgeK)); e < eN; e++) { var f = 1 - (1 - .55) * (eN - e) / 4; for (var xe = 0; xe < GW; xe++) { T2[e * GW + xe] *= f; T2[(GH - 1 - e) * GW + xe] *= f; } for (var ye = 0; ye < GH; ye++) { T2[ye * GW + e] *= f; T2[ye * GW + GW - 1 - e] *= f; } }
      var CR = Math.max(4, Math.round(14 * S.edgeK)); for (var cy2 = 0; cy2 < CR; cy2++) for (var cx2 = 0; cx2 < CR; cx2++) { if (cx2 + cy2 >= CR) continue; var fc = .5 + .5 * (cx2 + cy2) / CR; T2[cy2 * GW + cx2] *= fc; T2[cy2 * GW + GW - 1 - cx2] *= fc; T2[(GH - 1 - cy2) * GW + cx2] *= fc; T2[(GH - 1 - cy2) * GW + GW - 1 - cx2] *= fc; }
      S.T = T2; S.T2 = T;
      S.step++;
      if (S.phase === 1 && S.step > SPREAD_STEPS) { S.fullAt = S.step; S.setPhase(2); }
      if (S.phase === 1 && S.step > 780 + 300 && S.step % 30 === 0) {
        var BX = 12, BY = 5, counts = new Int32Array(BX * BY);
        for (var z = 0; z < S.x.length; z++) counts[Math.min(BY - 1, (S.y[z] / GH * BY) | 0) * BX + Math.min(BX - 1, (S.x[z] / GW * BX) | 0)]++;
        var need = N / (BX * BY) * .07, ok = true; for (var u = 0; u < counts.length; u++) if (counts[u] < need) { ok = false; break; }
        if (ok) { S.fullAt = S.step; S.setPhase(2); }
      }
      if (S.phase === 2 && S.step - S.fullAt > 30) S.setPhase(3);           // a breath (0.25 s), then the pattern
      if (S.phase === 3) S.morph = Math.min(1, S.morph + (opts.morphRate || MORPH_RATE));
    };
    // fill the space at once and go straight to the pattern stage
    S.skip = function () {
      for (var q = 0; q < S.on.length; q++) S.on[q] = true;
      if (S.step < 1080) S.step = 1080;
      for (var t = 0; t < 150; t++) S.tick();
      if (S.phase < 3) { S.fullAt = S.step - 240; S.setPhase(3); }
    };
    S.draw = function (g, scale) {
      if (opts.renderer) { opts.renderer(g, S, scale || 1, CS); return; }   // PROTOTYPE: render variants
      scale = scale || 1; var k2 = CS * scale, W = S.w * scale, H = S.h * scale;
      var ink = S.ink || INK;   // one ink per sim, so a second copy can draw in white
      g.clearRect(0, 0, W, H); g.fillStyle = ink;
      var EB = 16 * scale * S.edgeK, bands = [[], [], [], []];
      for (var i = 0; i < S.x.length; i++) {
        if (!S.on[i]) continue;
        var px = S.x[i] * k2, py = S.y[i] * k2, ex = Math.min(px, W - px), ey = Math.min(py, H - py), e = Math.min(ex, ey, Math.hypot(ex, ey) * .55);
        bands[e >= EB ? 3 : Math.max(0, (e / EB * 3) | 0)].push(i);   // e can be a hair below 0 at the very edge
      }
      // What is drawn is lighter than what is simulated (owner, 12-01: thousands of tiny dots in clumps looked like a
      // swarm of insects, unsettling for people with trypophobia). The simulation keeps every particle, so the network
      // and the patterns form exactly as before; only one in SHOW is drawn, as a round dot in one of three sizes
      // (about 2 to 5px across), so the clumps read as a soft stipple rather than a crowd.
      var SHOW = 3;
      if (!S.sz || S.sz.length !== S.x.length) {
        var seedS = 11, rs = function () { seedS = (seedS * 16807) % 2147483647; return seedS / 2147483647; };
        S.sz = new Float32Array(S.x.length);
        for (var q0 = 0; q0 < S.sz.length; q0++) { var u = rs(); S.sz[q0] = u < .62 ? 0 : u < .9 ? 1 : 2; }
      }
      // three sizes; the larger a dot, the paler it is (as in a stipple, the big ones sit back)
      var SZ = [1, 1.4, 1.95], TONE = [1, .72, .45], dotR = Math.max(.85, .95 * scale);
      var PM = DOTP[S.pattern] ? Math.pow(1 - S.morph, 2.2) * .85 + .15 * (1 - S.morph) : 1;   // the loose particles fade quickly as the holes fill
      // While the pattern forms (owner, 12-04: too faint to read), the particles on its lines are drawn more often
      // (two in three instead of one in three) and darker, and those off the lines fade back. The pattern reads by
      // contrast, without drawing every particle (the 12-01 concern about dense clumps still holds off the lines).
      var LINE = !DOTP[S.pattern] && S.morph > 0, m = S.morph, P0 = S.pat;
      var ON_K = 1 + .7 * m, OFF_K = 1 - .55 * m;
      [.08, .2, .36, .55].forEach(function (al, b) {
        var L = bands[b];
        for (var sg = 0; sg < 3; sg++) {
          var rr = dotR * SZ[sg];
          for (var pass = 0; pass < (LINE ? 2 : 1); pass++) {   // pass 0: off the lines (or all), pass 1: on the lines
            g.globalAlpha = Math.min(.7, al * PM * TONE[sg] * (LINE ? (pass ? ON_K : OFF_K) : 1)); g.beginPath();
            for (var q = 0; q < L.length; q++) {
              var j = L[q]; if (S.sz[j] !== sg) continue;
              if (LINE) {
                var on = P0[S.c[j]] > .4;
                if (on !== !!pass) continue;
                if (on ? j % SHOW === 2 || (j % SHOW === 1 && m < .25) : j % SHOW) continue;   // on the lines: two in three
              } else if (j % SHOW) continue;
              var cx = S.x[j] * k2, cy = S.y[j] * k2; g.moveTo(cx + rr, cy); g.arc(cx, cy, rr, 0, TAU);
            }
            g.fill();
          }
        }
      });
      if (DOTP[S.pattern] && S.morph > 0 && S.dots) {   // each particle that has reached its hole becomes the hole
        var D2 = S.dots, nd2 = D2.length / 2, cnt = new Uint8Array(nd2), lim = Math.max(4, S.pch * S.pch * .8);
        for (var a4 = 0; a4 < S.x.length; a4++) { var tg2 = S.target[a4]; if (tg2 === undefined || (S.free && S.free[a4])) continue; var ddx = S.x[a4] - D2[tg2], ddy = S.y[a4] - D2[tg2 + 1]; if (ddx * ddx + ddy * ddy < lim) cnt[tg2 / 2] = 1; }
        g.fillStyle = ink;
        var NB = 4, paths = []; for (var bq = 0; bq < NB; bq++) paths.push(new Path2D());
        var edge = 14 * scale * S.edgeK, rad = S.dotR * k2;
        for (var q3 = 0; q3 < nd2; q3++) { if (!cnt[q3]) continue; var dxp = D2[2 * q3] * k2, dyp = D2[2 * q3 + 1] * k2, ee = Math.min(dxp, dyp, W - dxp, H - dyp), bi = Math.min(NB - 1, Math.floor(NB * ee / edge)); var rq = rad * S.dotJ[q3]; paths[bi].moveTo(dxp + rq, dyp); paths[bi].arc(dxp, dyp, rq, 0, TAU); }
        for (var bq2 = 0; bq2 < NB; bq2++) { g.globalAlpha = Math.min(1, S.morph * 1.3) * .9 * ((bq2 + 1) / NB); g.fill(paths[bq2]); }
      }
      var fade = S.phase === 1 ? 1 : Math.max(0, 1 - (S.step - S.fullAt) / 240);
      if (fade > 0 && !opts.allOn) { g.globalAlpha = fade; g.fillStyle = MIRU; g.beginPath(); g.arc(S.seed[0] * k2, S.seed[1] * k2, 3.6 * scale, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    };
    return S;
  }

// the patterns the hero cycles through (liked + the tea masters' fabrics)
export const HERO_PATTERN_IDS_ALL = PATTERNS.filter(function (q) { return q.g === 'liked' || q.g === 'chajin'; }).map(function (q) { return q.id; });
// PROTOTYPE (2026-12-14, owner: 「枠のある10に絞りたい」 on Figma 'ideas'): the hero rotates only the 10 framed patterns, starting with 青海波.
export const HERO_PATTERN_IDS = ['seigaiha', 'ichimatsu', 'komochi', 'shippo', 'samekomon', 'kuruwa', 'sankuzushi', 'kasumi', 'mandala', 'karakusa'];
export const HERO_FIRST = HERO_PATTERN_IDS[0];

/**
 * Start the hero on a canvas. Returns { next, show, destroy }.
 * onPhase(p): 1 spread, 2 fill, 3 pattern. onPattern(id): the pattern now forming.
 * opts.initial: the first pattern. opts.ink: the particle colour (default: the page's ink).
 * opts.formed: start with the space already filled, so the pattern forms at once (for a second view).
 */
export function mountHeroPatterns(canvas, opts) {
  opts = opts || {};
  var css = getComputedStyle(document.documentElement);
  INK = css.getPropertyValue('--ink').trim() || INK;
  var g = canvas.getContext('2d'), sim = null, current = opts.initial || HERO_FIRST, raf = 0, visible = true, alive = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Reduced motion: the steps still run (the still frame must show the pattern), but a few at a time across frames,
  // never in one block (1400 steps at once froze the page for ~2 s). The frame is drawn once, when they are done.
  var pending = 0, CHUNK = 24, stepAcc = 0;   // ~24 steps take ~35 ms: each frame stays under the 50 ms long-task line
  // Rest: once the pattern has settled, stop computing a moment later (saves battery; the motion ends), until it changes.
  var settledFrames = 0, resting = false, paused = false, REST_AFTER = 180;
  var seen = {};
  seen[current] = true;
  function onPhase(p) { opts.onPhase && opts.onPhase(p); }
  function wake() { settledFrames = 0; resting = false; }
  function start() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 10 || h < 10) return;
    var wasFormed = sim && sim.phase >= 3;   // a resize keeps a formed pattern formed (no 7 s spread again)
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim = createSim(w, h, current, { onPhase: onPhase, ink: opts.ink, renderer: opts.renderer });
    onPhase(1); opts.onPattern && opts.onPattern(current);
    if (opts.formed || wasFormed) sim.skip();
    wake();
    if (reduce) pending = 1400;
  }
  // another pattern: one not seen yet, at random, until all have been seen (then any but the current one);
  // the particles stay and re-form in a few seconds
  function next() {
    if (!sim) return;
    var unseen = HERO_PATTERN_IDS.filter(function (id) { return !seen[id]; });
    var pool = unseen.length ? unseen : HERO_PATTERN_IDS.filter(function (id) { return id !== current; });
    var id = pool[(Math.random() * pool.length) | 0];
    if (!unseen.length) { seen = {}; }
    seen[id] = true;
    current = id; sim.setPattern(id);
    if (sim.phase >= 3) sim.morph = Math.min(sim.morph, MORPH_SWITCH);
    opts.onPattern && opts.onPattern(id);
    wake();
    if (reduce) pending = 1000;
  }
  // a given pattern (to follow another view); nothing if it is already the one forming
  function show(id) {
    if (!sim || id === current) return;
    seen[id] = true;
    current = id; sim.setPattern(id);
    opts.onPattern && opts.onPattern(id);
    if (sim.phase >= 3) sim.morph = Math.min(sim.morph, MORPH_SWITCH);
    wake();
    if (reduce) pending = 1000;
  }
  function loop() {
    if (!alive) return;
    if (sim && visible && !paused) {
      if (reduce) {
        if (pending > 0) { var n = Math.min(CHUNK, pending); for (var k = 0; k < n; k++) sim.tick(); pending -= n; if (pending === 0) sim.draw(g); }
      } else if (!resting) {
        if (opts.stepsPerFrame) { stepAcc += opts.stepsPerFrame; while (stepAcc >= 1) { sim.tick(); stepAcc -= 1; } } else { sim.tick(); sim.tick(); }   // two steps a frame: the pattern reads by about 6 s (PROTOTYPE: opts.stepsPerFrame)
        sim.draw(g);
        if (sim.phase >= 3 && sim.morph >= 1) { if (++settledFrames > REST_AFTER) resting = true; }
      }
    }
    raf = requestAnimationFrame(loop);
  }
  start(); raf = requestAnimationFrame(loop);
  // run only while the hero is on screen
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }) : null;
  if (io) io.observe(canvas);
  // restart when the drawn size changes: width, height (the area has a max height in dvh, so phone toolbars and
  // short windows change only the height) or pixel ratio; once the resizing has stopped, not on every frame of it
  var lastW = canvas.clientWidth, lastH = canvas.clientHeight, lastD = window.devicePixelRatio || 1, rt = 0;
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function () {
    var w = canvas.clientWidth, h = canvas.clientHeight, d = window.devicePixelRatio || 1;
    if (Math.abs(w - lastW) <= 2 && Math.abs(h - lastH) <= 2 && d === lastD) return;
    clearTimeout(rt);
    rt = setTimeout(function () { lastW = canvas.clientWidth; lastH = canvas.clientHeight; lastD = window.devicePixelRatio || 1; if (alive) start(); }, 150);
  }) : null;
  if (ro) ro.observe(canvas);
  return {
    next: next,
    show: show,
    // stop and resume the motion (a visible control lets people pause it: WCAG 2.2.2)
    setPaused: function (p) { paused = !!p; if (!paused) wake(); },
    destroy: function () { alive = false; clearTimeout(rt); cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); }
  };
}


/**
 * A small specimen of a pattern, drawn as a cut stencil (katagami): the pattern in white on black,
 * from the same lines the particles follow. size is in CSS px; the canvas is sized for the screen.
 */
export function drawSpecimen(canvas, id, size) {
  var dpr = Math.min(3, window.devicePixelRatio || 1), px = Math.round(size * dpr);
  canvas.width = px; canvas.height = px;
  var ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, px, px);
  // a stage of 560 x 228 cells, shown at 0.24 px per cell at 40px, so a few repeats fit in the square.
  // The scale grows with the size: the drawing (about 55px tall at 40px) must cover the whole square at any size,
  // or a large specimen shows only its top-left part.
  var s = size / 40, GW = 560, GH = 228, k = 0.24 * s * dpr, lineK = (0.7 * dpr * Math.sqrt(s)) / (1.3 * k);
  ctx.save(); ctx.translate(-6 * s * dpr, -6 * s * dpr); ctx.scale(k, k);
  if (id === 'ichimatsu') {   // two-colour squares: fill every other one
    var q = GH / 2.3 * 0.42; ctx.fillStyle = '#fff';
    for (var j = 0; j < 6; j++) for (var i = 0; i < 6; i++) if ((i + j) % 2 === 0) ctx.fillRect(i * q, j * q, q, q);
  } else {
    // white lines; widths kept fine at this scale; erasing (seigaiha, oribe) still erases
    var proxy = new Proxy(ctx, {
      get: function (t, key) { var v = t[key]; return typeof v === 'function' ? v.bind(t) : v; },
      set: function (t, key, v) {
        if (key === 'lineWidth') t.lineWidth = v * lineK;
        else if (key === 'strokeStyle' || key === 'fillStyle') t[key] = '#fff';
        else t[key] = v;
        return true;
      },
    });
    drawPattern(proxy, id, GW, GH);
  }
  ctx.restore();
  // the black stencil paper under the cut-out
  ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = INK; ctx.fillRect(0, 0, px, px);
  ctx.globalCompositeOperation = 'source-over';
  // register holes (hoshi) in the four corners
  ctx.fillStyle = '#fff'; var r = 1.1 * dpr, m = 5 * dpr;
  [[m, m], [px - m, m], [m, px - m], [px - m, px - m]].forEach(function (pt) { ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2); ctx.fill(); });
}
