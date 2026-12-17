// PROTOTYPE (not for main): a tiny canvas recorder that writes SVG instead of pixels, so the hand-painted data
// pictures can go to Figma as editable vectors (owner: 「imageじゃなくてvectorで再現して」).
//
// Turn it on with ?vector=1. Components then make their canvases with makeCanvas() and paths with makePath(): in
// vector mode those return recorders, otherwise the real thing. The recorder covers only what the three pictures use:
// paths (move/line/quadratic/bezier/arc/rect/close), fill and stroke, fillRect, fillText, save/restore, transforms,
// clip, globalAlpha, multiply blending, radial gradients, and drawImage of another recorder (a pre-painted sprite).
// Pixel work (getImageData / putImageData — the paper grain) is ignored: vectors get plain paper.

export const isVectorMode = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('vector');

const f = (n: number) => (Math.round(n * 100) / 100).toString();
type M = [number, number, number, number, number, number];
const mul = (A: M, B: M): M => [
  A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5],
];
const mstr = (m: M) => `matrix(${m.map(f).join(' ')})`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

let norm: CanvasRenderingContext2D | null = null;
/** any CSS colour → [#rrggbb, alpha] (the browser does the parsing) */
function color(c: string): [string, number] {
  if (!norm) norm = document.createElement('canvas').getContext('2d');
  norm!.fillStyle = '#000'; norm!.fillStyle = c;
  const v = String(norm!.fillStyle);
  if (v.startsWith('#')) return [v, 1];
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (!m) return ['#000000', 1];
  const [r, g, b, a = '1'] = m[1].split(',').map((x) => x.trim());
  const hex = '#' + [r, g, b].map((x) => Number(x).toString(16).padStart(2, '0')).join('');
  return [hex, Number(a)];
}

let uid = 0;

/** a Path2D that also remembers itself as SVG path data */
export class RecPath {
  d: string[] = [];
  real: Path2D | null;
  constructor(real = true) { this.real = real ? new Path2D() : null; }
  moveTo(x: number, y: number) { this.d.push(`M${f(x)} ${f(y)}`); this.real?.moveTo(x, y); }
  lineTo(x: number, y: number) { this.d.push(`L${f(x)} ${f(y)}`); this.real?.lineTo(x, y); }
  quadraticCurveTo(a: number, b: number, x: number, y: number) { this.d.push(`Q${f(a)} ${f(b)} ${f(x)} ${f(y)}`); this.real?.quadraticCurveTo(a, b, x, y); }
  bezierCurveTo(a: number, b: number, c: number, e: number, x: number, y: number) { this.d.push(`C${f(a)} ${f(b)} ${f(c)} ${f(e)} ${f(x)} ${f(y)}`); this.real?.bezierCurveTo(a, b, c, e, x, y); }
  rect(x: number, y: number, w: number, h: number) { this.d.push(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`); this.real?.rect(x, y, w, h); }
  arc(cx: number, cy: number, r: number, a0: number, a1: number, ccw = false) {
    this.real?.arc(cx, cy, r, a0, a1, ccw);
    let sweep = a1 - a0;
    if (!ccw && sweep < 0) sweep += Math.PI * 2;
    if (ccw && sweep > 0) sweep -= Math.PI * 2;
    if (Math.abs(sweep) >= Math.PI * 2 - 1e-6) sweep = ccw ? -Math.PI * 2 + 1e-4 : Math.PI * 2 - 1e-4;
    const n = Math.max(2, Math.ceil(Math.abs(sweep) / 0.4));
    for (let k = 0; k <= n; k++) {
      const a = a0 + (sweep * k) / n, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      this.d.push(`${k === 0 && !this.d.length ? 'M' : 'L'}${f(x)} ${f(y)}`);
    }
  }
  // ellipse (rotated), as polyline points like arc — the want-to-read crowns draw their tree-ring strokes with it
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) {
    this.real?.ellipse(cx, cy, rx, ry, rot, a0, a1, ccw);
    let sweep = a1 - a0;
    if (!ccw && sweep < 0) sweep += Math.PI * 2;
    if (ccw && sweep > 0) sweep -= Math.PI * 2;
    const n = Math.max(2, Math.ceil(Math.abs(sweep) / 0.3)), cr = Math.cos(rot), sr = Math.sin(rot);
    for (let k = 0; k <= n; k++) {
      const a = a0 + (sweep * k) / n, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
      this.d.push(`${k === 0 ? (this.d.length ? 'L' : 'M') : 'L'}${f(cx + ex * cr - ey * sr)} ${f(cy + ex * sr + ey * cr)}`);
    }
  }
  closePath() { this.d.push('Z'); this.real?.closePath(); }
  toString() { return this.d.join(''); }
}

export const makePath = (): Path2D => (isVectorMode() ? (new RecPath(false) as unknown as Path2D) : new Path2D());

type St = { m: M; fill: string | Grad; stroke: string; lw: number; cap: string; dash: number[]; alpha: number; font: string; align: string; base: string; blend: string; groups: number };
type Grad = { __grad: true; id: string; def: string; stops: [number, string][]; addColorStop: (o: number, c: string) => void };

/** the recorder: the bits of CanvasRenderingContext2D the pictures call */
export class SvgCtx {
  out: string[] = [];
  defs: string[] = [];
  st: St = { m: [1, 0, 0, 1, 0, 0], fill: '#000', stroke: '#000', lw: 1, cap: 'butt', dash: [], alpha: 1, font: '10px sans-serif', align: 'start', base: 'alphabetic', blend: 'source-over', groups: 0 };
  stack: St[] = [];
  path = new RecPath(false);
  canvas: { width: number; height: number };
  constructor(w: number, h: number) { this.canvas = { width: w, height: h }; }

  set fillStyle(v: string | Grad) { this.st.fill = v; } get fillStyle() { return this.st.fill as string; }
  set strokeStyle(v: string) { this.st.stroke = v; } get strokeStyle() { return this.st.stroke; }
  set lineWidth(v: number) { this.st.lw = v; } get lineWidth() { return this.st.lw; }
  set lineCap(v: string) { this.st.cap = v; } get lineCap() { return this.st.cap; }
  /** dotted lines (the planting lines): written out as stroke-dasharray */
  setLineDash(v: number[]) { this.st.dash = [...v]; } getLineDash() { return this.st.dash; }
  set lineJoin(_: string) {}
  set globalAlpha(v: number) { this.st.alpha = v; } get globalAlpha() { return this.st.alpha; }
  set font(v: string) { this.st.font = v; } get font() { return this.st.font; }
  set textAlign(v: string) { this.st.align = v; } get textAlign() { return this.st.align; }
  set textBaseline(v: string) { this.st.base = v; } get textBaseline() { return this.st.base; }
  set globalCompositeOperation(v: string) { this.st.blend = v; } get globalCompositeOperation() { return this.st.blend; }
  set imageSmoothingEnabled(_: boolean) {}

  save() { this.stack.push({ ...this.st, m: [...this.st.m] as M, dash: [...this.st.dash], groups: 0 }); }
  restore() { for (let i = 0; i < this.st.groups; i++) this.out.push('</g>'); const s = this.stack.pop(); if (s) this.st = s; }
  setTransform(a: number | DOMMatrix, b = 0, c = 0, d = 1, e = 0, g = 0) {
    this.st.m = typeof a === 'number' ? [a, b, c, d, e, g] : [a.a, a.b, a.c, a.d, a.e, a.f];
  }
  resetTransform() { this.st.m = [1, 0, 0, 1, 0, 0]; }
  getTransform() { const m = this.st.m; return new DOMMatrix([m[0], m[1], m[2], m[3], m[4], m[5]]); }
  transform(a: number, b: number, c: number, d: number, e: number, g: number) { this.st.m = mul(this.st.m, [a, b, c, d, e, g]); }
  translate(x: number, y: number) { this.transform(1, 0, 0, 1, x, y); }
  scale(x: number, y: number) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(a: number) { const c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); }

  beginPath() { this.path = new RecPath(false); }
  moveTo(x: number, y: number) { this.path.moveTo(x, y); }
  lineTo(x: number, y: number) { this.path.lineTo(x, y); }
  quadraticCurveTo(a: number, b: number, x: number, y: number) { this.path.quadraticCurveTo(a, b, x, y); }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) { this.path.bezierCurveTo(a, b, c, d, x, y); }
  arc(cx: number, cy: number, r: number, a0: number, a1: number, ccw?: boolean) { this.path.arc(cx, cy, r, a0, a1, ccw); }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw?: boolean) { this.path.ellipse(cx, cy, rx, ry, rot, a0, a1, ccw); }
  rect(x: number, y: number, w: number, h: number) { this.path.rect(x, y, w, h); }
  closePath() { this.path.closePath(); }

  private paint(kind: 'fill' | 'stroke') {
    const s = this.st;
    if (kind === 'fill' && typeof s.fill === 'object') return `fill="url(#${s.fill.id})"${s.alpha < 1 ? ` fill-opacity="${f(s.alpha)}"` : ''}`;
    const [hex, a] = color(kind === 'fill' ? (s.fill as string) : s.stroke);
    const op = a * s.alpha;
    if (kind === 'fill') return `fill="${hex}"${op < 1 ? ` fill-opacity="${f(op)}"` : ''}`;
    return `fill="none" stroke="${hex}" stroke-width="${f(s.lw)}"${s.cap !== 'butt' ? ` stroke-linecap="${s.cap}"` : ''}${s.dash.length ? ` stroke-dasharray="${s.dash.map(f).join(' ')}"` : ''}${op < 1 ? ` stroke-opacity="${f(op)}"` : ''}`;
  }
  private blend() { return this.st.blend === 'multiply' ? ' style="mix-blend-mode:multiply"' : ''; }
  fill(p?: Path2D | string) {
    const path = p && typeof p !== 'string' ? (p as unknown as RecPath) : this.path;
    const d = path.toString(); if (!d) return;
    this.out.push(`<path d="${d}" transform="${mstr(this.st.m)}" ${this.paint('fill')}${this.blend()}/>`);
  }
  stroke(p?: Path2D) {
    const path = p ? (p as unknown as RecPath) : this.path;
    const d = path.toString(); if (!d) return;
    this.out.push(`<path d="${d}" transform="${mstr(this.st.m)}" ${this.paint('stroke')}${this.blend()}/>`);
  }
  fillRect(x: number, y: number, w: number, h: number) {
    this.out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" transform="${mstr(this.st.m)}" ${this.paint('fill')}/>`);
  }
  clearRect() {}
  clip(p?: Path2D) {
    const path = p ? (p as unknown as RecPath) : this.path, id = `vc${++uid}`;
    this.defs.push(`<clipPath id="${id}"><path d="${path}" transform="${mstr(this.st.m)}"/></clipPath>`);
    this.out.push(`<g clip-path="url(#${id})">`); this.st.groups++;
  }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): CanvasGradient {
    const id = `vg${++uid}`, m = this.st.m, stops: [number, string][] = [], defs = this.defs;
    const g: Grad = {
      __grad: true, id, def: '', stops,
      addColorStop(o, c) {
        stops.push([o, c]);
        const at = `cx="${f(x1)}" cy="${f(y1)}" r="${f(r1)}" fx="${f(x0)}" fy="${f(y0)}" fr="${f(r0)}" gradientUnits="userSpaceOnUse" gradientTransform="${mstr(m)}"`;
        const body = stops.map(([oo, cc]) => { const [h, a] = color(cc); return `<stop offset="${f(oo)}" stop-color="${h}"${a < 1 ? ` stop-opacity="${f(a)}"` : ''}/>`; }).join('');
        const html = `<radialGradient id="${id}" ${at}>${body}</radialGradient>`;
        const i = defs.findIndex((d) => d.includes(`id="${id}"`));
        if (i >= 0) defs[i] = html; else defs.push(html);
      },
    };
    return g as unknown as CanvasGradient;
  }
  measureText(t: string) { if (!norm) norm = document.createElement('canvas').getContext('2d'); norm!.font = this.st.font; return norm!.measureText(t); }
  fillText(t: string, x: number, y: number) {
    const anchor = this.st.align === 'center' ? 'middle' : this.st.align === 'right' || this.st.align === 'end' ? 'end' : 'start';
    const base = this.st.base === 'middle' ? 'central' : this.st.base === 'top' ? 'hanging' : 'alphabetic';
    const fm = this.st.font.match(/(\d+(?:\.\d+)?)px\s+(.+)$/), weight = /\b(500|600|700|bold)\b/.exec(this.st.font)?.[1];
    this.out.push(`<text x="${f(x)}" y="${f(y)}" transform="${mstr(this.st.m)}" font-size="${fm ? fm[1] : 10}" font-family="${esc(fm ? fm[2] : 'sans-serif')}"${weight ? ` font-weight="${weight}"` : ''} text-anchor="${anchor}" dominant-baseline="${base}" ${this.paint('fill')}>${esc(t)}</text>`);
  }
  /** a named group: becomes a named layer in Figma (the SVG id is the layer name) */
  private ids = new Map<string, number>();
  private gid(name: string) { const n = (this.ids.get(name) ?? 0) + 1; this.ids.set(name, n); return esc(n > 1 ? `${name} ${n}` : name); }
  beginGroup(name: string) { this.out.push(`<g id="${this.gid(name)}">`); }
  endGroup() { this.out.push('</g>'); }
  drawImage(img: CanvasImageSource | VecCanvas, ...a: number[]) {
    if (!(img instanceof VecCanvas)) return; // real bitmaps (grain) are left out of the vectors
    const [dx, dy, dw = img.width, dh = img.height] = a.length >= 8 ? a.slice(4) : a;
    const m = mul(this.st.m, [dw / img.width, 0, 0, dh / img.height, dx, dy]);
    this.defs.push(...img.ctx.defs);
    const id = (img.name ? ` id="${this.gid(img.name)}"` : '') + (img.attrs ?? '');
    this.out.push(`<g${id} transform="${mstr(m)}"${this.st.alpha < 1 ? ` opacity="${f(this.st.alpha)}"` : ''}>${img.ctx.out.join('')}</g>`);
  }
  getImageData(_x: number, _y: number, w: number, h: number) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; }
  createImageData(w: number, h: number) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; }
  putImageData() {}

  svg(w = this.canvas.width, h = this.canvas.height) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(this.canvas.width)} ${f(this.canvas.height)}"><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`;
  }
}

/** a stand-in for an offscreen canvas that records instead of painting */
export class VecCanvas {
  width: number; height: number; ctx: SvgCtx;
  /** layer name for this drawing when it is placed with drawImage */
  name?: string;
  /** extra attributes for that group (already escaped), e.g. data-title for hover in vector mode */
  attrs?: string;
  constructor(w = 300, h = 150) { this.width = w; this.height = h; this.ctx = new SvgCtx(w, h); }
  getContext() { this.ctx.canvas = { width: this.width, height: this.height }; return this.ctx as unknown as CanvasRenderingContext2D; }
}

/** an offscreen canvas: a recorder in vector mode, a real <canvas> otherwise */
export function makeCanvas(w = 300, h = 150): HTMLCanvasElement {
  if (isVectorMode()) return new VecCanvas(w, h) as unknown as HTMLCanvasElement;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

/** run draw() inside a named group when recording vectors; a plain call on a real canvas */
export function layer(g: CanvasRenderingContext2D, name: string, draw: () => void) {
  const v = g as unknown as Partial<SvgCtx>;
  if (typeof v.beginGroup === 'function') { v.beginGroup(name); draw(); v.endGroup!(); } else draw();
}
export const escAttr = (s: string) => esc(s);
