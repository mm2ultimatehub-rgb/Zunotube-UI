export const TAU = Math.PI * 2;
export const SHAPE_POINTS = 120;

export type ShapeId =
  | 'burst'
  | 'sun'
  | 'pent'
  | 'hex'
  | 'sq'
  | 'tri'
  | 'pill'
  | 'circ';

export interface ShapeDef {
  id: ShapeId;
  name: string;
  r: Float32Array;
}

export function smoothRadii(arr: Float32Array, sigma: number): Float32Array {
  if (sigma < 0.1) return arr;
  const n = arr.length;
  const rad = Math.ceil(3 * sigma);
  const w: number[] = [];
  let sum = 0;
  for (let d = -rad; d <= rad; d++) {
    const v = Math.exp((-d * d) / (2 * sigma * sigma));
    w.push(v);
    sum += v;
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let d = -rad; d <= rad; d++) {
      acc += arr[((i + d) % n + n) % n] * w[d + rad];
    }
    out[i] = acc / sum;
  }
  return out;
}

export function polyRadius(sides: number, angle: number, offset = 0): number {
  const tp = angle + Math.PI / 2 + offset;
  const seg = TAU / sides;
  const phi = (((tp % seg) + seg) % seg) - seg / 2;
  return Math.cos(Math.PI / sides) / Math.cos(phi);
}

export function buildShapeRadii(
  fn: (t: number) => number,
  sigma: number,
  targetMean: number,
  n = SHAPE_POINTS
): Float32Array {
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    raw[i] = fn((i / n) * TAU);
  }
  const arr = smoothRadii(raw, sigma);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += arr[i];
  const scale = targetMean / (sum / n);
  for (let i = 0; i < n; i++) arr[i] *= scale;
  return arr;
}

export const CIRCLE_RADII = (() => {
  const c = new Float32Array(SHAPE_POINTS);
  for (let i = 0; i < SHAPE_POINTS; i++) c[i] = 0.92;
  return c;
})();

export const SHAPE_DEFS: ShapeDef[] = [
  {
    id: 'burst',
    name: 'Yumuşak yıldız',
    r: buildShapeRadii((t) => 1 + 0.1 * Math.cos(10 * t), 0, 0.92),
  },
  {
    id: 'sun',
    name: 'Güneş',
    r: buildShapeRadii((t) => 1 + 0.14 * Math.cos(8 * t), 0, 0.92),
  },
  {
    id: 'pent',
    name: 'Beşgen',
    r: buildShapeRadii((t) => polyRadius(5, t, 0), 5.5, 0.92),
  },
  {
    id: 'hex',
    name: 'Altıgen',
    r: buildShapeRadii((t) => polyRadius(6, t, 0), 4.5, 0.92),
  },
  {
    id: 'sq',
    name: 'Kare',
    r: buildShapeRadii((t) => polyRadius(4, t, Math.PI / 4), 5.5, 0.92),
  },
  {
    id: 'tri',
    name: 'Üçgen',
    r: buildShapeRadii((t) => polyRadius(3, t, 0), 7, 0.88),
  },
  {
    id: 'pill',
    name: 'Hap',
    r: buildShapeRadii((t) => {
      const a = 0.74;
      const b = 1;
      const p = 3.2;
      const c = Math.abs(Math.cos(t)) / a;
      const s = Math.abs(Math.sin(t)) / b;
      return Math.pow(Math.pow(c, p) + Math.pow(s, p), -1 / p);
    }, 0, 0.88),
  },
  {
    id: 'circ',
    name: 'Daire',
    r: CIRCLE_RADII,
  },
];

export function getShapeRadii(id: ShapeId): Float32Array {
  const found = SHAPE_DEFS.find((d) => d.id === id);
  return found ? found.r : SHAPE_DEFS[0].r;
}

export function blendRadii(
  a: Float32Array,
  b: Float32Array,
  t: number
): Float32Array {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) {
    out[i] = a[i] + (b[i] - a[i]) * t;
  }
  return out;
}

export function buildKnobPath(
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  radii: Float32Array
): Path2D {
  const p = new Path2D();
  const n = radii.length;
  for (let i = 0; i < n; i++) {
    const r = radii[i] / 0.92;
    const ang = (i / n) * TAU + rotation;
    const x = cx + Math.cos(ang) * radius * r;
    const y = cy + Math.sin(ang) * radius * r;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

export function shapeClipPolygon(radii: Float32Array, scalePercent = 45): string {
  const pts: string[] = [];
  const n = radii.length;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const r = radii[i] / 0.92;
    const x = (50 + Math.cos(a) * r * scalePercent).toFixed(2);
    const y = (50 + Math.sin(a) * r * scalePercent).toFixed(2);
    pts.push(`${x}% ${y}%`);
  }
  return `polygon(${pts.join(',')})`;
}
