export interface SpringState {
  x: number;
  v: number;
}

export interface StretchIndicatorState {
  L: number;
  R: number;
  vl: number;
  vr: number;
  tl: number;
  tr: number;
  dir: 1 | -1;
}

export function clamp(x: number, min: number, max: number): number {
  return x < min ? min : x > max ? max : x;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutBack(x: number): number {
  const t = clamp(x, 0, 1);
  const c1 = 1.1;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function stepSpring(
  state: SpringState,
  target: number,
  dt: number,
  stiffness = 200,
  dampingRatio = 0.55,
  speed = 1,
  reducedMotion = false
): void {
  if (reducedMotion) {
    state.x = target;
    state.v = 0;
    return;
  }
  const kk = stiffness * speed * speed;
  const cc = 2 * Math.sqrt(kk) * dampingRatio;
  const substeps = 3;
  const h = dt / substeps;
  for (let i = 0; i < substeps; i++) {
    state.v += ((target - state.x) * kk - state.v * cc) * h;
    state.x += state.v * h;
  }
  if (Math.abs(target - state.x) < 0.0004 && Math.abs(state.v) < 0.01) {
    state.x = target;
    state.v = 0;
  }
}

export function stepStretchIndicator(
  ind: StretchIndicatorState,
  dt: number,
  speed = 1,
  stretch = 0.7,
  reducedMotion = false
): void {
  if (reducedMotion) {
    ind.L = ind.tl;
    ind.R = ind.tr;
    ind.vl = 0;
    ind.vr = 0;
    return;
  }
  const fastK = 320 * speed * speed;
  const slowK = fastK * (1 - 0.75 * clamp(stretch, 0.2, 1));
  const kr = ind.dir > 0 ? fastK : slowK;
  const kl = ind.dir > 0 ? slowK : fastK;
  const zr = ind.dir > 0 ? 0.55 : 0.8;
  const zl = ind.dir > 0 ? 0.8 : 0.55;
  const substeps = 3;
  const h = dt / substeps;
  for (let i = 0; i < substeps; i++) {
    ind.vr += ((ind.tr - ind.R) * kr - ind.vr * 2 * Math.sqrt(kr) * zr) * h;
    ind.R += ind.vr * h;
    ind.vl += ((ind.tl - ind.L) * kl - ind.vl * 2 * Math.sqrt(kl) * zl) * h;
    ind.L += ind.vl * h;
  }
}
