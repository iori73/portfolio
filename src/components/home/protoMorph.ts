/**
 * PROTOTYPE — one abstract organism that transforms through the slime mold's life cycle, drawn as an implicit
 * surface (signed distance fields joined with a smooth minimum) on a small canvas. Nothing is swapped: the same
 * field changes shape — spores swell into crawling amoebae, two of them flow together, and the merged body
 * thins into a branching network that spreads toward the upper right.
 *
 * Why SDF + smooth-min (not SVG path morphing): fusion has to look like two bodies actually merging (a neck
 * forms and fills in), and the network has to grow out of the body. Path tweening only blends outlines.
 */

type V = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
function smin(a: number, b: number, k: number) {
  if (k <= 1e-4) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function capsule(px: number, py: number, ax: number, ay: number, bx: number, by: number, r: number) {
  const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
  const L = bax * bax + bay * bay || 1e-6;
  const h = clamp((pax * bax + pay * bay) / L);
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}

// a deterministic little RNG so every visit looks the same
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

type Branch = { a: V; b: V; r0: number; r1: number; t0: number; t1: number };

const ORIGIN: V = [-0.4, 0.42];
const R_MAX = 0.88; // keep the whole network inside the round frame

// fan of the plasmodium: angles (from ORIGIN, screen coords: negative = up) and reach
const FAN_A0 = -1.66, FAN_A1 = 0.12, REACH = 1.08;

function buildNetwork(): Branch[] {
  const rand = rng(11);
  const rings = [0.17, 0.31, 0.45, 0.59, 0.73, 0.87, 1.0];
  const pts: { p: V; ring: number; ang: number }[] = [];
  rings.forEach((r, ri) => {
    const n = Math.max(2, Math.round(3 + ri * 1.6));
    for (let i = 0; i < n; i++) {
      const ang = FAN_A0 + (FAN_A1 - FAN_A0) * ((i + 0.5 + (rand() - 0.5) * 0.6) / n);
      const rr = r * (0.94 + rand() * 0.12);
      const p: V = [ORIGIN[0] + Math.cos(ang) * rr, ORIGIN[1] + Math.sin(ang) * rr];
      if (Math.hypot(p[0], p[1]) < R_MAX) pts.push({ p, ring: ri, ang });
    }
  });
  const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const fromO = (a: V) => dist(a, ORIGIN);
  const out: Branch[] = [];
  const thick = (ri: number) => 0.012 + 0.05 * Math.pow(1 - ri / rings.length, 2);
  // tree edges: each point to its nearest point one ring in (ring 0 to the origin)
  for (const q of pts) {
    const inner = q.ring === 0 ? [{ p: ORIGIN, ring: -1, ang: 0 }] : pts.filter((o) => o.ring === q.ring - 1);
    let best = inner[0];
    for (const o of inner) if (dist(o.p, q.p) < dist(best.p, q.p)) best = o;
    out.push({ a: best.p, b: q.p, r0: thick(q.ring - 0.5), r1: thick(q.ring), t0: fromO(best.p), t1: fromO(q.p) });
  }
  // cross links within a ring (the mesh), most of them
  for (let ri = 1; ri < rings.length; ri++) {
    const row = pts.filter((o) => o.ring === ri).sort((a, b) => a.ang - b.ang);
    for (let i = 0; i + 1 < row.length; i++) {
      if (rand() < 0.72 && dist(row[i].p, row[i + 1].p) < 0.3) {
        out.push({ a: row[i].p, b: row[i + 1].p, r0: 0.009, r1: 0.009, t0: Math.max(fromO(row[i].p), fromO(row[i + 1].p)), t1: Math.max(fromO(row[i].p), fromO(row[i + 1].p)) + 0.08 });
      }
    }
  }
  return out;
}

export type MorphOptions = { duration?: number; reduce?: boolean; at?: number; onDone?: () => void };

/** Draws into `canvas` (square). Returns a stop function. */
export function mountMorph(canvas: HTMLCanvasElement, opts: MorphOptions = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  // the field is evaluated per pixel: 1.25x is sharp enough for soft organic edges and keeps 60 fps
  const dpr = Math.min(1.25, window.devicePixelRatio || 1);
  const css = canvas.clientWidth || 120;
  const N = Math.round(css * dpr);
  canvas.width = N; canvas.height = N;
  const img = ctx.createImageData(N, N);
  const net = buildNetwork();
  const D = opts.duration ?? 6200; // ms for the whole life cycle

  // spores: a loose cluster
  const spores: V[] = [[-0.16, -0.18], [0.06, -0.28], [0.2, -0.06], [-0.02, 0.02], [-0.24, 0.06], [0.12, 0.16]];

  /** the field at (x, y) for life-cycle time u in [0, 1] (negative = inside) */
  const field = (x: number, y: number, u: number, time: number) => {
    // phases
    const pAmoeba = ease(seg(u, 0.16, 0.38));   // spores swell, two become amoebae, the rest dissolve
    const pFuse = ease(seg(u, 0.42, 0.6));      // the two flow together
    const pNet = ease(seg(u, 0.6, 1.0));        // the merged body thins into a network
    let d = 1e9;
    // amoeba centres: from spores 1 and 4, crawl apart, then come together near the fan's origin
    const A0 = spores[1], B0 = spores[4];
    const Aw: V = [0.3, -0.12], Bw: V = [-0.34, 0.16];
    const meet: V = [ORIGIN[0] + 0.02, ORIGIN[1] - 0.02];
    const ax = lerp(lerp(A0[0], Aw[0], pAmoeba), meet[0] + 0.07, pFuse), ay = lerp(lerp(A0[1], Aw[1], pAmoeba), meet[1] - 0.03, pFuse);
    const bx = lerp(lerp(B0[0], Bw[0], pAmoeba), meet[0] - 0.07, pFuse), by = lerp(lerp(B0[1], Bw[1], pAmoeba), meet[1] + 0.03, pFuse);
    const ang = Math.atan2(y - ay, x - ax), angB = Math.atan2(y - by, x - bx);
    // pseudopods: a slow, moving wobble of the outline, strongest as amoebae, calmer as they fuse
    const wob = 0.32 * pAmoeba * (1 - 0.6 * pFuse) * (1 - pNet);
    const rA = lerp(0.075, 0.17, pAmoeba) * (1 + wob * (0.55 * Math.sin(3 * ang + time * 1.3) + 0.35 * Math.sin(5 * ang - time * 0.9 + 1)));
    const rB = lerp(0.075, 0.16, pAmoeba) * (1 + wob * (0.55 * Math.sin(3 * angB - time * 1.1 + 2) + 0.35 * Math.sin(4 * angB + time * 0.8)));
    // the merged body shrinks back toward the origin as the network takes over
    const body = 1 - 0.6 * pNet;
    const dA = Math.hypot(x - ax, y - ay) - rA * body;
    const dB = Math.hypot(x - bx, y - by) - rB * body;
    d = smin(dA, dB, lerp(0.02, 0.22, pFuse));
    // the other spores: shrink away as the two amoebae emerge
    const sporeR = 0.062 * (1 - pAmoeba);
    if (sporeR > 0.003) {
      for (let i = 0; i < spores.length; i++) {
        if (i === 1 || i === 4) continue;
        const s = spores[i];
        d = Math.min(d, Math.hypot(x - s[0], y - s[1]) - sporeR * (1 + 0.04 * Math.sin(time * 2 + i)));
      }
    }
    // the network grows out of the body: a front sweeps outward, veins fill in behind it
    if (pNet > 0) {
      const R = pNet * (REACH + 0.06);
      let dn = 1e9;
      for (const s of net) {
        if (s.t0 > R) continue;
        const g = s.t1 > s.t0 ? clamp((R - s.t0) / (s.t1 - s.t0)) : 1;
        const ex = s.a[0] + (s.b[0] - s.a[0]) * g, ey = s.a[1] + (s.b[1] - s.a[1]) * g;
        // veins thicken a little as they age (flow strengthens used tubes)
        const age = clamp((R - s.t1) / 0.3);
        const r = lerp(s.r0, s.r1, g) * (0.55 + 0.45 * age);
        // skip tubes that cannot matter here (bounding box farther than the current distance + the blend)
        const lb = Math.max(Math.min(s.a[0], ex) - x, x - Math.max(s.a[0], ex), Math.min(s.a[1], ey) - y, y - Math.max(s.a[1], ey), 0) - r;
        if (lb > dn + 0.02) continue;
        dn = smin(dn, capsule(x, y, s.a[0], s.a[1], ex, ey, r), 0.02);
      }
      // the advancing front: a thin sheet along the growth radius, inside the fan, fading as growth ends
      const dx = x - ORIGIN[0], dy = y - ORIGIN[1], rr = Math.hypot(dx, dy), aa = Math.atan2(dy, dx);
      const angOut = Math.max(FAN_A0 - aa, aa - FAN_A1, 0) * rr;
      const band = Math.abs(rr - R + 0.02) - 0.028 * (1 - pNet * 0.85);
      if (pNet < 0.98 && Math.hypot(x, y) < R_MAX) dn = smin(dn, Math.max(band, angOut), 0.03);
      d = smin(d, dn, 0.05);
    }
    return d;
  };

  const px = 2 / N; // one pixel in field units ([-1, 1] across the canvas)
  const draw = (u: number, time: number) => {
    const data = img.data;
    let k = 0;
    for (let j = 0; j < N; j++) {
      const y = -1 + (j + 0.5) * px;
      for (let i = 0; i < N; i++, k += 4) {
        const x = -1 + (i + 0.5) * px;
        if (x * x + y * y > 0.96) { data[k + 3] = 0; continue; }
        // gentle domain warp: straight segments bend like living tubes; it drifts slowly over time
        const wx = x + 0.028 * Math.sin(6.3 * y + 1.7 + time * 0.35) + 0.012 * Math.sin(13.1 * y - 0.4);
        const wy = y + 0.028 * Math.sin(5.7 * x - 0.9 - time * 0.3) + 0.012 * Math.sin(11.7 * x + 2.2);
        const d = field(wx, wy, u, time);
        // anti-aliased fill
        const a = clamp(0.5 - d / (px * 1.1));
        data[k] = 255; data[k + 1] = 255; data[k + 2] = 255; data[k + 3] = Math.round(a * 235);
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  if (opts.reduce) { draw(1, 0); return () => {}; }
  if (opts.at !== undefined) { draw(clamp(opts.at), opts.at * D / 1000); return () => {}; }
  let raf = 0, start = 0, stopped = false;
  const tick = (now: number) => {
    if (stopped) return;
    if (!start) start = now;
    const el = now - start;
    const u = clamp(el / D);
    draw(u, el / 1000);
    if (u < 1) raf = requestAnimationFrame(tick);
    else opts.onDone?.();
  };
  raf = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(raf); };
}
