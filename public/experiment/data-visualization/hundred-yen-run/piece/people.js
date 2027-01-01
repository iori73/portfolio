// 働く人を真上から描く。体は「背中、肩、袖」を1つの形として塗り、関節ごとの部品は重ねない
// Working people seen from straight above. Back, shoulders and sleeves are painted as one shape, never as parts laid over each other.
// 単位：肩幅 ≒ .7。頭は前(+y)へ出る。手首の位置は親の座標で渡す / shoulders are about .7 wide, the head leans towards +y, wrists are given in the parent's coordinates
const PEOPLE = (() => {
  const mix = (a, b, k) => a + (b - a) * k, hyp = Math.hypot;
  const SKIN = ['#dba883', '#ecc3a2', '#b98360'];
  // 太さの変わる腕の輪郭。向きはいつも同じにして、重ねても穴があかない / outline of a limb of changing width, always wound the same way so that shapes can be joined
  const area = (P) => P.reduce((a, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return a + x * v - u * y; }, 0), wound = (P) => (area(P) > 0 ? P : P.slice().reverse());
  const tube = (C, w0, cap = [1, 1]) => { const L = [], Q = [], n = C.length - 1; C.forEach(([x, y], i) => { const A = C[Math.max(0, i - 1)], B = C[Math.min(n, i + 1)], d = hyp(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / d, ny = (B[0] - A[0]) / d, w = w0(i / n) / 2; L.push([x + nx * w, y + ny * w]); Q.push([x - nx * w, y - ny * w]); });
    const end = (p, q, w, k) => { const d = hyp(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / d * w * k, p[1] + (p[1] - q[1]) / d * w * k]; }; return wound([end(C[0], C[1], w0(0) / 2, cap[0]), ...L, end(C[n], C[n - 1], w0(1) / 2, cap[1]), ...Q.reverse()]); };
  // ひじは外へ張る。肩から手首までの長さに合わせて曲がる / the elbow goes outwards and bends as far as the reach needs
  const arm = (s, [hx, hy], a = .35, b = .35) => { const S = [s * .255, -.015], dx = hx - S[0], dy = hy - S[1], D = hyp(dx, dy) || .01, k = Math.max(1, D / (a + b) * 1.015), A = a * k, B = b * k, u = (A * A - B * B + D * D) / (2 * D), v = Math.sqrt(Math.max(0, A * A - u * u)) * .8, m = s > 0 ? 1 : -1, E = [S[0] + dx * u / D + m * dy / D * v, S[1] + dy * u / D - m * dx / D * v];
    const p1 = [mix(S[0], E[0], .84), mix(S[1], E[1], .84)], p2 = [mix(hx, E[0], .84), mix(hy, E[1], .84)]; return Array.from({ length: 15 }, (_, i) => { const t = i / 14, q = 1 - t; return [0, 1].map((j) => q * q * q * S[j] + 3 * q * q * t * p1[j] + 3 * q * t * t * p2[j] + t * t * t * [hx, hy][j]); }); };
  const cut = (C, a, b, n = 9) => Array.from({ length: n }, (_, i) => { const t = mix(a, b, i / (n - 1)) * (C.length - 1), j = Math.min(C.length - 2, Math.floor(t)); return [0, 1].map((m) => mix(C[j][m], C[j + 1][m], t - j)); });
  const side = (C, off) => C.map(([x, y], i) => { const A = C[Math.max(0, i - 1)], B = C[Math.min(C.length - 1, i + 1)], d = hyp(B[0] - A[0], B[1] - A[1]) || 1; return [x - (B[1] - A[1]) / d * off, y + (B[0] - A[0]) / d * off]; });
  const shape = (K, parts) => { const p = new Path2D(); for (const q of parts) p.addPath(K.curve(q)); return p; };

  // 手：手首が原点、指は +x。th は親指の側。手のひらと指を1つの形で塗ってから、指の間だけ線を入れる / a hand: wrist at the origin, fingers along +x, thumb on side th
  function hand(K, pose, th, [c, l, d]) { const { fill, inside, vein, R } = K, fl = [[.082, .03], [.1, .034], [.094, .032], [.072, .028]], f = [], gap = [];
    const palm = wound([[-.03, -.036], [.02, -.044], [.07, -.054], [.105, -.05], [.118, 0], [.105, .05], [.07, .054], [.02, .044], [-.03, .036]]); let thumb;
    if (pose === 'flat') { fl.forEach(([len, w], i) => { const v = th * (.04 - i * .0265), a = th * (.16 - i * .11); f.push(tube([[.085, v], [.1 + len * .5, v + a * len * .45], [.1 + len, v + a * len * .8]], (t) => w * (1 - .22 * t), [.5, 1])); if (i) gap.push([[.1, v + th * .013], [.1 + len * .55, v + th * .015 + a * len * .5]]); }); thumb = tube([[.03, th * .03], [.065, th * .07], [.115, th * .088]], (t) => .038 - .01 * t); }
    else { fl.forEach(([, w], i) => { const v = th * (.04 - i * .027); f.push(tube([[.075, v], [.105, v], [.13 - (i === 3 ? .012 : 0), v * .96]], () => w * .98, [.5, .8])); if (i) gap.push([[.085, v + th * .0135], [.142, v + th * .0135]]); }); thumb = tube([[.03, th * .034], [.075, th * .068], [.125, th * .058]], (t) => .04 - .008 * t); }
    const p = shape(K, [palm, thumb, ...f]); fill(p, c); inside(p, () => { K.many(5, () => K.dry(R(0, .12), R(-.04, .03), .1, .025, R(-.2, .2), l, .55)); vein([[-.02, .034], [.05, .05], [.11, .046]], .02, d, .4); }); for (const q of gap) vein([q[0], [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], q[1]], .0085, d, .85); vein([[.045, th * .047], [.07, th * .052], [.095, th * .05]], .007, d, .6); }

  // 頭：帽子や手ぬぐいで役を分ける。つばは顔の側 / heads: caps and towels tell people apart; the peak is on the face side
  const HEAD = {
    cap(K, [c, l, d], hair) { const { fill, curve, inside, vein, blob, dry, R, many, oval } = K; for (const s of [-1, 1]) fill(oval(.022, .034, s * .122, .0), SKIN[0]); fill(blob(.113, .118, .04, 14), hair);
      const brim = curve([[-.108, .06], [-.118, .135], [-.075, .205], [0, .226], [.075, .205], [.118, .135], [.108, .06], [0, .1]]); fill(brim, d); inside(brim, () => many(8, () => dry(R(-.1, .1), R(.1, .21), .12, .03, R(-.2, .2), c, .45)));
      const p = curve([[-.118, .03], [-.112, -.05], [-.062, -.098], [0, -.108], [.062, -.098], [.112, -.05], [.118, .03], [.09, .1], [0, .128], [-.09, .1]]); fill(p, c); inside(p, () => { many(16, () => dry(R(-.1, .02), R(-.1, .08), .11, .035, R(-.6, .2), l, .5)); many(7, () => dry(R(.05, .12), R(-.06, .1), .1, .03, 1.4, d, .5)); }); for (const a of [-2.6, -1.57, -.54, .5, 2.64]) vein([[0, 0], [Math.cos(a) * .05, Math.sin(a) * .055], [Math.cos(a) * .108, Math.sin(a) * .112]], .006, d, .75); fill(oval(.011, .011, 0, 0), d); },
    towel(K, [c, l, d], hair) { const { fill, curve, inside, vein, blob, oval, many, R } = K; fill(blob(.085, .05, .03, 12), SKIN[0]); K.at(0, .118, 0, () => { fill(curve([[-.07, -.04], [-.045, .02], [-.014, .03], [0, .052], [.014, .03], [.045, .02], [.07, -.04]]), SKIN[0]); }); for (const s of [-1, 1]) fill(oval(.02, .032, s * .124, .012), SKIN[2]);
      const p = blob(.115, .128, .03, 16); fill(p, hair); inside(p, () => many(44, (i, k) => { const a = k * 6.283 + R(-.1, .1), r = R(.08, .13); vein([[.01, -.03], [Math.cos(a + .25) * r * .5, -.03 + Math.sin(a + .25) * r * .5], [Math.cos(a) * r, Math.sin(a) * r]], .007, i % 3 ? '#4a423e' : '#17130f', .55); }));
      const ring = (r) => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.283 + 1.57; return [Math.cos(a) * r, Math.sin(a) * r * 1.1]; }); K.vein([...ring(.112)], .05, c, 1); K.vein([...ring(.112)], .036, c, 1); many(17, (i) => { const a = i / 17 * 6.283; vein([[Math.cos(a) * .096, Math.sin(a) * .106], [Math.cos(a + .13) * .112, Math.sin(a + .13) * .123], [Math.cos(a + .2) * .128, Math.sin(a + .2) * .14]], .008, d, .8); }); K.at(.02, -.13, 0, () => { fill(curve([[0, 0], [-.05, -.035], [-.085, -.03], [-.06, .005]]), l); fill(curve([[0, 0], [.05, -.045], [.08, -.03], [.045, .005]]), c); fill(oval(.02, .017), d); }); },
    hat(K, [c, l, d]) { const { fill, curve, inside, vein, blob, many, dry, R } = K, b = curve([[-.17, .01], [-.15, -.12], [-.08, -.2], [0, -.215], [.08, -.2], [.15, -.12], [.17, .01], [.13, .125], [0, .17], [-.13, .125]]); fill(b, d); inside(b, () => many(18, () => dry(R(-.15, .15), R(-.19, .15), .14, .04, R(-.5, .5), c, .5)));
      const p = blob(.112, .122, .02, 16); fill(p, c); inside(p, () => many(18, () => dry(R(-.1, .05), R(-.1, .09), .12, .04, -.5, l, .5))); for (const a of [-2.3, -.85, 1.57]) vein([[0, 0], [Math.cos(a) * .06, Math.sin(a) * .06], [Math.cos(a) * .112, Math.sin(a) * .12]], .008, d, .8); },
    wool(K, [c, l, d]) { const { fill, inside, vein, blob, many, oval } = K; fill(oval(.03, .04, 0, .125), SKIN[0]); const p = blob(.124, .134, .03, 18); fill(p, c); inside(p, () => { many(26, (i, k) => { const a = k * 6.283; vein([[Math.cos(a) * .02, Math.sin(a) * .02], [Math.cos(a) * .07, Math.sin(a) * .075], [Math.cos(a) * .135, Math.sin(a) * .145]], .013, i % 2 ? l : d, .65); }); }); fill(blob(.022, .022, .1, 9), d); },
  };

  // wear=[中,明,暗] sleeve=袖の終わり(0〜1)、skin=手の色、long=ゴム手袋の長さ、gear='apron'|'bib' / garment tones, where the sleeve ends, hand colour, glove length, apron or bib overalls
  function person(K, x, y, rot, { wear, head = 'cap', cap, hair = '#2b2522', to, pose = ['flat', 'flat'], sleeve = .86, skin = SKIN, glove = 0, gear, gearCol = ['#2c4a66', '#40617f', '#1e3549'], size = 1.1, back = .3, turn = [0, 0], look = 0 }) {
    const c = Math.cos(rot), s = Math.sin(rot), local = ([a, b]) => { const u = (a - x) / size, v = (b - y) / size; return [u * c + v * s, -u * s + v * c]; };
    K.at(x, y, rot, () => { const { fill, inside, vein, many, dry, R, pick, curve } = K, [m, l, d] = wear, H = to.map(local), arms = H.map((h, i) => arm(i ? 1 : -1, h));
      const torso = wound([[-.33, -.03], [-.335, -.1], [-.3, -.17], [-.25, -back * .82], [-.15, -back - .03], [0, -back - .05], [.15, -back - .03], [.25, -back * .82], [.3, -.17], [.335, -.1], [.33, -.03], [.25, .09], [.12, .135], [0, .145], [-.12, .135], [-.25, .09]]);
      // 袖：肩で太く、ひじで少しふくらみ、袖口で細い / the sleeve: full at the shoulder, a little loose at the elbow, narrow at the cuff
      const SW = (t) => mix(.218, .134, Math.min(1, t * 1.1)) + .018 * Math.exp(-(((t - .5) / .13) ** 2)), sl = arms.map((C) => tube(cut(C, 0, sleeve, 13), (t) => SW(t * sleeve), [.3, .12])), cloth = shape(K, [torso, ...sl]);
      // 台に落ちる薄い影 / a faint shadow on what lies below
      const sx = (.035 * c + .05 * s), sy = (-.035 * s + .05 * c); K.at(sx, sy, 0, () => { for (const C of arms) fill(curve(tube(cut(C, .45, 1, 9), (t) => mix(.13, .09, t))), '#4a4034', .16); });
      // 前腕と手 / forearms and hands
      arms.forEach((C, i) => { const f = tube(cut(C, sleeve - .1, 1, 8), (t) => mix(.112, .074, t), [.2, .2]), p = curve(f), q = glove ? skin : SKIN; fill(p, q[0]); inside(p, () => { const a = cut(C, sleeve - .1, 1, 8); many(7, (j) => vein(side(a, R(-.03, .012)), .012, q[1], .5)); vein(side(a, .036), .024, q[2], .5); });
        const e = C.at(-1), b = C.at(-3), an = Math.atan2(e[1] - b[1], e[0] - b[0]) + turn[i]; K.at(e[0], e[1], an, () => hand(K, pose[i], i ? 1 : -1, glove ? skin : SKIN)); });
      // 服を1枚の形として塗る / the garment as one painted shape
      fill(cloth, m); inside(cloth, () => {
        many(30, () => dry(R(-.3, .3), R(-back, .1), .26, .07, R(-.25, .25), pick([l, m, l, d]), .38));
        vein([[-.3, -back * .7], [-.16, -back - .01], [0, -back - .03], [.16, -back - .01], [.3, -back * .7]], .075, d, .5); vein([[-.02, -.1], [-.005, -.2], [0, -back]], .012, d, .45);
        arms.forEach((C, i) => { const a = cut(C, .04, sleeve, 12), t = i ? 1 : -1; many(9, () => { const k = R(0, .7); vein(side(cut(C, k * sleeve, (k + .3) * sleeve, 6), R(-.07, .05)), .022, pick([l, l, m]), .45); }); vein(side(a, .068 * (c > 0 ? 1 : -1)), .042, d, .55);
          // しわ：わきと、ひじの内側に集まる / folds gather at the armpit and inside the elbow
          const E = C[7], I = (C[0][0] + C[14][0]) / 2 - E[0], J = (C[0][1] + C[14][1]) / 2 - E[1], n = hyp(I, J) || 1, ix = I / n, iy = J / n; for (const r of [-.5, 0, .5]) vein([[E[0] + ix * .07 - iy * r * .05, E[1] + iy * .07 + ix * r * .05], [E[0] + ix * .02 - iy * r * .1, E[1] + iy * .02 + ix * r * .1], [E[0] - ix * .035 - iy * r * .17, E[1] - iy * .035 + ix * r * .17]], .011, d, .8);
          vein([[t * .225, .1], [t * .235, .02], [t * .215, -.07]], .012, d, .6); vein([[t * .2, .09], [t * .15, .02], [t * .12, -.04]], .012, d, .4);
          // 袖口 / the cuff
          const z = cut(C, sleeve - .075, sleeve, 3), w = SW(sleeve); vein([side(z, -w * .56)[0], z[0], side(z, w * .56)[0]], .01, d, .75); }); });
      if (gear) { const [gm, gl, gd] = gearCol, band = (P, w) => { const q = curve(tube(P, () => w, [.1, .1])); fill(curve(tube(side(P, .008), () => w * 1.15, [.1, .1])), gd, .6); fill(q, gm); inside(q, () => vein(side(P, -w * .18), w * .4, gl, .6)); };
        if (gear === 'apron') { inside(cloth, () => { band([[-.19, .1], [-.13, -.06], [0, -.16], [.14, -back * .8], [.2, -back - .03]], .038); band([[.19, .1], [.13, -.06], [0, -.16], [-.14, -back * .8], [-.2, -back - .03]], .038); }); }
        else { inside(cloth, () => { const q = curve([[-.3, -back * .74], [-.17, -back * .6], [0, -back * .56], [.17, -back * .6], [.3, -back * .74], [.3, -back - .1], [-.3, -back - .1]]); fill(q, gm); inside(q, () => many(9, () => dry(R(-.2, .2), R(-back - .05, -back * .6), .2, .05, 0, pick([gl, gd]), .45))); band([[-.17, .11], [-.15, -.04], [-.1, -back * .62]], .05); band([[.17, .11], [.15, -.04], [.1, -back * .62]], .05); }); } }
      // 頭の落とす影、えり、頭 / the head's shade on the shoulders, collar, head
      inside(cloth, () => fill(K.oval(.135, .14, sx * .9, .055 + sy * .9), d, .55)); vein([[-.1, .02], [-.075, -.055], [0, -.085], [.075, -.055], [.1, .02]], .035, l, .95); K.at(0, .075, look, () => HEAD[head](K, cap, hair)); }, size); }
  return { person, hand };
})();
