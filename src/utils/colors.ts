export type RgbTuple = [number, number, number];
export type HslTuple = [number, number, number];

export const COLOR_PRESETS: Array<{ hex: string; name: string }> = [
  { hex: '#a3f0f0', name: 'Turkuaz' },
  { hex: '#ffb454', name: 'Turuncu' },
  { hex: '#ff9db8', name: 'Pembe' },
  { hex: '#9ccaff', name: 'Mavi' },
  { hex: '#a6f0a6', name: 'Yeşil' },
  { hex: '#cdb4ff', name: 'Mor' },
];

export const TRACK_OFF_RGB: RgbTuple = [27, 44, 46];
export const KNOB_OFF_RGB: RgbTuple = [132, 160, 160];
export const LIQUID_CONTAINER_RGB: RgbTuple = [20, 34, 37];
export const LIGHT_STROKE_CSS = 'rgba(230,242,242,0.92)';

export function hexToRgb(hex: string): RgbTuple {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) {
    return [163, 240, 240];
  }
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHsl(r: number, g: number, b: number): HslTuple {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const l = (mx + mn) / 2;
  let h = 0;
  let s = 0;
  const d = mx - mn;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (mx === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

export function hslToRgb(h: number, s: number, l: number): RgbTuple {
  const hn = (((h % 360) + 360) % 360) / 360;
  const f = (p: number, q: number, tRaw: number): number => {
    let t = tRaw;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(f(p, q, hn + 1 / 3) * 255),
    Math.round(f(p, q, hn) * 255),
    Math.round(f(p, q, hn - 1 / 3) * 255),
  ];
}

/**
 * Computes the matching dark tone for icons/text sitting on top of the accent color:
 * same hue, saturation * 1.35 (clamped to 1), lightness 14%.
 */
export function computeDarkTone(accentHex: string): RgbTuple {
  const [r, g, b] = hexToRgb(accentHex);
  const [h, s] = rgbToHsl(r, g, b);
  return hslToRgb(h, Math.min(1, s * 1.35), 0.14);
}

export function mixRgbCss(a: RgbTuple, b: RgbTuple, t: number): string {
  const cl = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * cl)},${Math.round(
    a[1] + (b[1] - a[1]) * cl
  )},${Math.round(a[2] + (b[2] - a[2]) * cl)})`;
}

export function rgbaCss(c: RgbTuple, alpha: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}
