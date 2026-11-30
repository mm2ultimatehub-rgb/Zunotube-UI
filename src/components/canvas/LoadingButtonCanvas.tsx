import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import {
  LIQUID_CONTAINER_RGB,
  mixRgbCss,
  rgbaCss,
} from '../../utils/colors';
import { clamp, easeInOutCubic, lerp } from '../../utils/physics';
import {
  CIRCLE_RADII,
  TAU,
  blendRadii,
  buildKnobPath,
  getShapeRadii,
} from '../../utils/shapes';

interface LoadingButtonCanvasProps {
  label: string;
  doneLabel?: string;
  isDone?: boolean;
  onComplete: () => void;
  ariaLabel?: string;
  durationSec?: number;
  widthClass?: string;
  heightClass?: string;
}

const FG_RGB: [number, number, number] = [230, 242, 242];

function pillPath(cx: number, cy: number, pw: number, ph: number): Path2D {
  const p = new Path2D();
  const r = ph / 2;
  const x = cx - pw / 2;
  const y = cy - ph / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + pw - r, y);
  p.arc(x + pw - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  p.lineTo(x + r, y + ph);
  p.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  p.closePath();
  return p;
}

function wavePath(T: number, edge: number, amp: number, phase: number): Path2D {
  const p = new Path2D();
  const step = Math.max(2, T / 10);
  p.moveTo(-4, -4);
  p.lineTo(edge + Math.sin(phase) * amp, -4);
  for (let y = 0; y <= T + step; y += step) {
    p.lineTo(edge + Math.sin((y / T) * TAU * 1.2 + phase) * amp, y);
  }
  p.lineTo(-4, T + 4);
  p.closePath();
  return p;
}

function drawCheck(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  prog: number,
  alpha: number,
  color: string
) {
  const P: Array<[number, number]> = [
    [-0.36, 0.02],
    [-0.1, 0.28],
    [0.38, -0.24],
  ];
  const l1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
  const l2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]);
  const d = clamp(prog, 0, 1) * (l1 + l2);
  if (d <= 0.001 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(cx + P[0][0] * R, cy + P[0][1] * R);
  if (d <= l1) {
    const f = d / l1;
    ctx.lineTo(
      cx + (P[0][0] + (P[1][0] - P[0][0]) * f) * R,
      cy + (P[0][1] + (P[1][1] - P[0][1]) * f) * R
    );
  } else {
    ctx.lineTo(cx + P[1][0] * R, cy + P[1][1] * R);
    const f = (d - l1) / l2;
    ctx.lineTo(
      cx + (P[1][0] + (P[2][0] - P[1][0]) * f) * R,
      cy + (P[1][1] + (P[2][1] - P[1][1]) * f) * R
    );
  }
  ctx.lineWidth = R * 0.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

export const LoadingButtonCanvas: React.FC<LoadingButtonCanvasProps> = ({
  label,
  doneLabel = 'İndirildi',
  isDone = false,
  onComplete,
  ariaLabel,
  durationSec = 2.0,
  widthClass = 'w-[126px]',
  heightClass = 'h-[48px]',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const stateRef = useRef({
    phase: 0, // 0 ready, 1 squish, 2 loading, 3 collect, 4 checkmark, 5 expand
    t: 0,
    press: 0,
    pt: 0,
    clock: 0,
    label,
    doneLabel,
    isDone,
    durationSec,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
  });

  stateRef.current.label = label;
  stateRef.current.doneLabel = doneLabel;
  stateRef.current.isDone = isDone;
  stateRef.current.durationSec = durationSec;
  stateRef.current.settings = settings;
  stateRef.current.accentRgb = accentRgb;
  stateRef.current.darkRgb = darkRgb;
  stateRef.current.reducedMotion = reducedMotion;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const SQ = 0.35;
    const CO = 0.38;
    const DONE = 1.1;
    const EX = 0.45;

    const phaseDuration = (ph: number, dur: number): number => {
      if (ph === 1) return SQ;
      if (ph === 2) return dur;
      if (ph === 3) return CO;
      if (ph === 4) return DONE;
      return EX;
    };

    let rafId = 0;
    let last = performance.now();

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      const sp = st.settings.speed;
      st.clock += dt * sp;
      st.press += (st.pt - st.press) * Math.min(1, dt * 16);

      if (st.phase !== 0) {
        st.t += dt * sp;
        const dur = phaseDuration(st.phase, st.durationSec);
        if (st.t >= dur) {
          if (st.phase === 3) {
            onCompleteRef.current();
          }
          if (st.phase === 5) {
            st.phase = 0;
            st.t = 0;
          } else {
            st.phase += 1;
            st.t = 0;
          }
        }
      }

      const W = cv.clientWidth || 126;
      const H = cv.clientHeight || 48;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(W * dpr);
      const ch = Math.round(H * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2;
      const bh = Math.round(H * 0.78);
      const lw = Math.max(4, bh * 0.17);
      const lineMode = st.settings.style === 'shape';
      const Tt = lineMode ? lw : bh;
      const ph = st.phase;
      const dur = phaseDuration(ph, st.durationSec);
      const u = ph === 0 ? 0 : clamp(st.t / dur, 0, 1);
      const e = easeInOutCubic(u);
      const accent = `rgb(${st.accentRgb.join(',')})`;
      const dark = `rgb(${st.darkRgb.join(',')})`;
      const fsz = Math.max(12, bh * 0.36);
      const curLabel = st.isDone ? st.doneLabel : st.label;

      const drawText = (txt: string, x: number, y: number, sz: number, col: string, alpha: number) => {
        if (alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `600 ${Math.round(sz)}px "Space Grotesk", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = col;
        ctx.fillText(txt, x, y + 0.5);
        ctx.restore();
      };

      if (ph === 0) {
        const sc = 1 - 0.05 * st.press;
        ctx.fillStyle = st.isDone ? `rgb(${LIQUID_CONTAINER_RGB.join(',')})` : accent;
        ctx.fill(pillPath(cx, cy, (W - 4) * sc, bh * sc));
        if (st.isDone) {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = rgbaCss(st.accentRgb, 0.55);
          ctx.stroke(pillPath(cx, cy, (W - 4) * sc, bh * sc));
        }
        drawText(curLabel, cx, cy, fsz * sc, st.isDone ? accent : dark, 1);
      } else if (ph === 1) {
        const h1 = lerp(bh, Tt, e);
        ctx.fillStyle = lineMode
          ? rgbaCss(st.accentRgb, lerp(1, 0.25, e))
          : mixRgbCss(st.accentRgb, LIQUID_CONTAINER_RGB, e);
        ctx.fill(pillPath(cx, cy, W - 4, h1));
        drawText(curLabel, cx, cy, fsz, dark, clamp(1 - e * 2.2, 0, 1));
      } else if (ph === 2) {
        const ep = -(Math.cos(Math.PI * u) - 1) / 2;
        const pct = `${Math.round(ep * 100)}%`;
        const env = clamp(u / 0.1, 0, 1) * clamp((1 - u) / 0.1, 0, 1);
        if (lineMode) {
          const x0 = cx - (W - 4) / 2 + lw / 2;
          const x1 = cx + (W - 4) / 2 - lw / 2;
          const xe = x0 + (x1 - x0) * ep;
          const Aw = (st.reducedMotion ? 0 : bh * 0.18 * st.settings.amp) * env;
          const len = bh * 2;
          const phs = st.clock * 4;
          const gap = lw * 1.6 * clamp(ep * 15, 0, 1);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = lw;
          if (xe + gap < x1) {
            ctx.strokeStyle = rgbaCss(st.accentRgb, 0.25);
            ctx.beginPath();
            ctx.moveTo(xe + gap, cy + bh * 0.18);
            ctx.lineTo(x1, cy + bh * 0.18);
            ctx.stroke();
          }
          if (xe > x0 + 0.5) {
            ctx.strokeStyle = accent;
            ctx.beginPath();
            for (let xx = x0; xx <= xe; xx += 3) {
              const ampFade =
                Aw *
                clamp((xx - x0) / (len * 0.8), 0, 1) *
                clamp((xe - xx) / (len * 0.5), 0, 1);
              const yy = cy + bh * 0.18 + Math.sin(((xx - x0) / len) * TAU - phs) * ampFade;
              if (xx === x0) ctx.moveTo(xx, yy);
              else ctx.lineTo(xx, yy);
            }
            ctx.lineTo(xe, cy + bh * 0.18);
            ctx.stroke();
          }
          drawText(pct, cx, cy - bh * 0.25, bh * 0.36, rgbaCss(FG_RGB, 0.95), 1);
        } else {
          ctx.save();
          ctx.translate(cx - (W - 4) / 2, cy - bh / 2);
          const track = pillPath((W - 4) / 2, bh / 2, W - 4, bh);
          ctx.fillStyle = `rgb(${LIQUID_CONTAINER_RGB.join(',')})`;
          ctx.fill(track);
          ctx.clip(track);
          const edge = -bh * 0.4 + (W - 4 + bh * 0.8) * ep;
          const A = (st.reducedMotion ? 0 : bh * 0.16 * st.settings.amp) * Math.sin(Math.PI * ep);
          ctx.fillStyle = rgbaCss(st.accentRgb, 0.4);
          ctx.fill(wavePath(bh, edge - bh * 0.08, A * 1.1, st.clock * 2.2));
          const front = wavePath(bh, edge, A, -st.clock * 3.1 + 1.2);
          ctx.fillStyle = accent;
          ctx.fill(front);
          drawText(pct, (W - 4) / 2, bh / 2, bh * 0.38, rgbaCss(FG_RGB, 0.95), 1);
          ctx.clip(front);
          drawText(pct, (W - 4) / 2, bh / 2, bh * 0.38, dark, 1);
          ctx.restore();
        }
      } else if (ph === 3) {
        ctx.fillStyle = accent;
        ctx.fill(pillPath(cx, cy, lerp(W - 4, bh, e), lerp(Tt, bh, e)));
      } else if (ph === 4) {
        const t = st.t;
        const m = easeInOutCubic(clamp(t / 0.32, 0, 1));
        const pop = 1 + 0.18 * Math.sin(clamp(t / 0.48, 0, 1) * Math.PI);
        const R = (bh / 2) * (1 + 0.08 * m) * pop;
        const radii = blendRadii(CIRCLE_RADII, getShapeRadii(st.settings.shape), m);
        ctx.fillStyle = accent;
        ctx.fill(buildKnobPath(cx, cy, R, t * 0.8, radii));
        drawCheck(ctx, cx, cy, bh / 2, easeInOutCubic(clamp((t - 0.12) / 0.4, 0, 1)), 1, dark);
      } else {
        if (u < 0.2) {
          const m5 = 1 - Math.min(1, u * 5);
          const radii = blendRadii(CIRCLE_RADII, getShapeRadii(st.settings.shape), m5);
          ctx.fillStyle = accent;
          ctx.fill(buildKnobPath(cx, cy, (bh / 2) * (1 + 0.08 * m5), st.t * 0.8, radii));
          drawCheck(ctx, cx, cy, bh / 2, 1, m5, dark);
        } else {
          const e5 = easeInOutCubic(clamp((u - 0.2) / 0.8, 0, 1));
          ctx.fillStyle = st.isDone
            ? mixRgbCss(st.accentRgb, LIQUID_CONTAINER_RGB, e5)
            : accent;
          ctx.fill(pillPath(cx, cy, lerp(bh, W - 4, e5), bh));
          drawText(
            curLabel,
            cx,
            cy,
            fsz,
            st.isDone ? accent : dark,
            clamp((e5 - 0.5) * 2, 0, 1)
          );
        }
      }
    };

    const loop = () => {
      frame();
      rafId = requestAnimationFrame(loop);
    };
    frame();
    rafId = requestAnimationFrame(loop);
    const iv = window.setInterval(() => {
      if (performance.now() - last > 120) frame();
    }, 50);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(iv);
    };
  }, []);

  const handleClick = () => {
    const st = stateRef.current;
    if (st.phase !== 0) return;
    if (st.reducedMotion) {
      onCompleteRef.current();
      return;
    }
    st.phase = 1;
    st.t = 0;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel || (isDone ? doneLabel : label)}
      onPointerDown={() => {
        if (stateRef.current.phase === 0) stateRef.current.pt = 1;
      }}
      onPointerUp={() => {
        stateRef.current.pt = 0;
      }}
      onPointerLeave={() => {
        stateRef.current.pt = 0;
      }}
      onPointerCancel={() => {
        stateRef.current.pt = 0;
      }}
      className={`relative block ${widthClass} ${heightClass} p-0 border-0 bg-transparent rounded-full cursor-pointer touch-manipulation select-none shrink-0`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </button>
  );
};
