/**
 * PROTOTYPE (layout E) — the life cycle as a real Physarum agent simulation (Jones 2010, "Characteristics of
 * pattern formation and evolution in approximations of Physarum transport networks", Artificial Life 16(2)).
 *
 * Agents move on a trail map: each senses the trail ahead-left / ahead / ahead-right (sensor angle SA, offset SO),
 * turns toward the strongest (rotation RA), steps, deposits; the map diffuses (3x3 mean) and decays. The shapes
 * are what the agents make. The life cycle is staged only by what the agents are held to:
 *   spores     six tight clusters (each agent pulled back to its spore)
 *   amoebae    two clusters loosen and crawl apart; the others join them
 *   fusion     the two are pulled together into one body
 *   plasmodium a front sweeps out from the body as a fan; agents inside it are let go and, at Jones' network
 *              density, self-organise into a transport network behind the front, while the rest stay as the body
 */

type V = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

export type PhysarumOptions = { duration?: number; reduce?: boolean; at?: number; onDone?: () => void };

// fan of the plasmodium (from the origin; screen coords, negative angle = up)
const FAN_A0 = -1.66, FAN_A1 = 0.12;

export function mountPhysarum(canvas: HTMLCanvasElement, opts: PhysarumOptions = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const S = 200; // simulation grid (cells across the frame)
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const css = canvas.clientWidth || 120;
  canvas.width = Math.round(css * dpr); canvas.height = Math.round(css * dpr);
  const off = document.createElement('canvas'); off.width = S; off.height = S;
  const octx = off.getContext('2d')!;
  const img = octx.createImageData(S, S);
  const D = opts.duration ?? 7200;
  const STEPS_PER_SEC = 110;
  const rand = rng(23);

  // Jones (2010) parameters (scaled to this grid)
  const SA = (45 * Math.PI) / 180, RA = (45 * Math.PI) / 180, SO = 7, SS = 1, DEP = 3, DECAY = 0.86;
  const NA = 2600, NREL = 1350; // agents in all; how many are let go into the network
  const ax = new Float32Array(NA), ay = new Float32Array(NA), ah = new Float32Array(NA);
  const home = new Uint8Array(NA), released = new Uint8Array(NA);
  let trail = new Float32Array(S * S), tmp = new Float32Array(S * S);
  const toG = (p: V): V => [(p[0] + 1) * S / 2, (p[1] + 1) * S / 2];
  const spores: V[] = ([[-0.16, -0.18], [0.06, -0.28], [0.2, -0.06], [-0.02, 0.02], [-0.24, 0.06], [0.12, 0.16]] as V[]).map(toG);
  for (let i = 0; i < NA; i++) {
    home[i] = i % spores.length;
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 4.5;
    ax[i] = spores[home[i]][0] + Math.cos(a) * r; ay[i] = spores[home[i]][1] + Math.sin(a) * r; ah[i] = rand() * Math.PI * 2;
  }
  const ORIGIN = toG([-0.42, 0.42]);
  const REACH = 1.12 * S / 2; // how far the front goes (cells)
  const inFrame = (x: number, y: number) => Math.hypot(x - S / 2, y - S / 2) < S * 0.47;
  const at = (x: number, y: number) => { const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= S || j >= S ? 0 : trail[j * S + i]; };
  let nReleased = 0;

  const step = (u: number) => {
    const pAm = ease(seg(u, 0.13, 0.3)), pFu = ease(seg(u, 0.33, 0.47)), pNet = seg(u, 0.5, 1);
    const A0 = spores[1], B0 = spores[4];
    const Aw = toG([0.3, -0.12]), Bw = toG([-0.34, 0.14]);
    const meet: V = [ORIGIN[0] + 5, ORIGIN[1] - 5];
    const A: V = [lerp(lerp(A0[0], Aw[0], pAm), meet[0] + 6, pFu), lerp(lerp(A0[1], Aw[1], pAm), meet[1], pFu)];
    const B: V = [lerp(lerp(B0[0], Bw[0], pAm), meet[0] - 6, pFu), lerp(lerp(B0[1], Bw[1], pAm), meet[1], pFu)];
    const roam = lerp(3, 11, pAm) * (1 - 0.25 * pFu);
    // the front: release agents into the part of the fan it has reached (area-proportional)
    if (pNet > 0) {
      const R = lerp(10, REACH, Math.pow(pNet, 0.75));
      const want = Math.round(NREL * Math.min(1, Math.pow(R / REACH, 2)) * Math.min(1, pNet * 1.6));
      for (let i = 0; i < NA && nReleased < want; i++) {
        if (released[i]) continue;
        released[i] = 1; nReleased++;
        // half leave from the body itself, heading into the fan (this draws the trunk that joins body and network)
        if (nReleased % 2 === 0) { ah[i] = FAN_A0 + rand() * (FAN_A1 - FAN_A0); continue; }
        for (let k = 0; k < 8; k++) {
          const ang = FAN_A0 + rand() * (FAN_A1 - FAN_A0), r = R * Math.sqrt(lerp(0.15, 1, rand()));
          const x = ORIGIN[0] + Math.cos(ang) * r, y = ORIGIN[1] + Math.sin(ang) * r;
          if (inFrame(x, y)) { ax[i] = x; ay[i] = y; ah[i] = rand() * Math.PI * 2; break; }
        }
      }
    }
    for (let i = 0; i < NA; i++) {
      const h = ah[i];
      const f = at(ax[i] + Math.cos(h) * SO, ay[i] + Math.sin(h) * SO);
      const l = at(ax[i] + Math.cos(h - SA) * SO, ay[i] + Math.sin(h - SA) * SO);
      const r = at(ax[i] + Math.cos(h + SA) * SO, ay[i] + Math.sin(h + SA) * SO);
      if (f < l && f < r) ah[i] += (rand() < 0.5 ? -1 : 1) * RA;
      else if (l > r) ah[i] -= RA;
      else if (r > l) ah[i] += RA;
      if (!released[i]) {
        // still part of a cell: pulled back toward its centre when it strays
        let cx: number, cy: number;
        if (pAm < 0.02) { cx = spores[home[i]][0]; cy = spores[home[i]][1]; }
        else {
          const toA = home[i] % 2 === 0; cx = toA ? A[0] : B[0]; cy = toA ? A[1] : B[1];
          if (pAm < 1) { const s = spores[home[i]]; cx = lerp(s[0], cx, pAm); cy = lerp(s[1], cy, pAm); }
        }
        const dx = cx - ax[i], dy = cy - ay[i];
        if (Math.hypot(dx, dy) > roam) { let dh = Math.atan2(dy, dx) - ah[i]; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); ah[i] += dh * 0.5; }
      }
      const nx = ax[i] + Math.cos(ah[i]) * SS, ny = ay[i] + Math.sin(ah[i]) * SS;
      if (!inFrame(nx, ny)) { ah[i] = rand() * Math.PI * 2; continue; }
      ax[i] = nx; ay[i] = ny;
      trail[(ny | 0) * S + (nx | 0)] += DEP;
    }
    for (let j = 0; j < S; j++) {
      const j0 = j > 0 ? j - 1 : 0, j1 = j < S - 1 ? j + 1 : S - 1;
      for (let i = 0; i < S; i++) {
        const i0 = i > 0 ? i - 1 : 0, i1 = i < S - 1 ? i + 1 : S - 1;
        const sum = trail[j0 * S + i0] + trail[j0 * S + i] + trail[j0 * S + i1] + trail[j * S + i0] + trail[j * S + i] + trail[j * S + i1] + trail[j1 * S + i0] + trail[j1 * S + i] + trail[j1 * S + i1];
        tmp[j * S + i] = (sum / 9) * DECAY;
      }
    }
    const t = trail; trail = tmp; tmp = t;
  };

  const draw = () => {
    const data = img.data;
    for (let k = 0, p = 0; k < S * S; k++, p += 4) {
      const j = (k / S) | 0, i = k % S;
      const inside = Math.hypot(i + 0.5 - S / 2, j + 0.5 - S / 2) < S * 0.48;
      const v = inside ? clamp(trail[k] / 8) : 0;
      const a = v < 0.16 ? 0 : clamp((v - 0.16) / 0.3) ** 0.9;
      data[p] = 255; data[p + 1] = 255; data[p + 2] = 255; data[p + 3] = Math.round(a * 240);
    }
    octx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  };

  for (let w = 0; w < 24; w++) step(0); // pre-warm: the first frame already shows the spores
  let done = 0;
  const total = Math.round((D / 1000) * STEPS_PER_SEC);
  const advanceTo = (n: number) => { while (done < n) { step(done / total); done++; } };
  if (opts.reduce) { advanceTo(total); draw(); return () => {}; }
  if (opts.at !== undefined) { advanceTo(Math.round(clamp(opts.at) * total)); draw(); return () => {}; }
  let raf = 0, start = 0, stopped = false;
  const tick = (now: number) => {
    if (stopped) return;
    if (!start) start = now;
    const target = Math.min(total, Math.round(((now - start) / 1000) * STEPS_PER_SEC));
    advanceTo(Math.min(target, done + 5));
    draw();
    if (done < total) raf = requestAnimationFrame(tick); else opts.onDone?.();
  };
  raf = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(raf); };
}
