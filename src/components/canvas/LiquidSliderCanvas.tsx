import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import {
  LIGHT_STROKE_CSS,
  LIQUID_CONTAINER_RGB,
  rgbaCss,
} from '../../utils/colors';
import { clamp, stepSpring } from '../../utils/physics';
import {
  CIRCLE_RADII,
  TAU,
  blendRadii,
  buildKnobPath,
  getShapeRadii,
} from '../../utils/shapes';

interface LiquidSliderCanvasProps {
  value: number; // 0..1
  onChange: (next: number) => void;
  onCommit?: (next: number) => void;
  ariaLabel: string;
  live?: boolean;
  heightClass?: string;
  vertical?: boolean;
}

function pillPath(L: number, T: number): Path2D {
  const p = new Path2D();
  const r = T / 2;
  p.moveTo(r, 0);
  p.lineTo(L - r, 0);
  p.arc(L - r, r, r, -Math.PI / 2, Math.PI / 2);
  p.lineTo(r, T);
  p.arc(r, r, r, Math.PI / 2, Math.PI * 1.5);
  p.closePath();
  return p;
}

function wavePath(
  T: number,
  edge: number,
  amp: number,
  phase: number,
  tilt: number
): Path2D {
  const p = new Path2D();
  const step = Math.max(2, T / 10);
  p.moveTo(-4, -4);
  p.lineTo(edge + Math.sin(phase) * amp - (T / 2 + 4) * tilt, -4);
  for (let y = 0; y <= T + step; y += step) {
    p.lineTo(
      edge + Math.sin((y / T) * TAU * 1.2 + phase) * amp + (y - T / 2) * tilt,
      y
    );
  }
  p.lineTo(-4, T + 4);
  p.closePath();
  return p;
}

export const LiquidSliderCanvas: React.FC<LiquidSliderCanvasProps> = ({
  value,
  onChange,
  onCommit,
  ariaLabel,
  live = false,
  heightClass = 'h-[40px]',
  vertical = false,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stateRef = useRef({
    target: clamp(value, 0, 1),
    spring: { x: clamp(value, 0, 1), v: 0 },
    press: 0,
    pt: 0,
    drag: false,
    clock: 0,
    live,
    vertical,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
  });

  if (!stateRef.current.drag) {
    stateRef.current.target = clamp(value, 0, 1);
  }
  stateRef.current.live = live;
  stateRef.current.vertical = vertical;
  stateRef.current.settings = settings;
  stateRef.current.accentRgb = accentRgb;
  stateRef.current.darkRgb = darkRgb;
  stateRef.current.reducedMotion = reducedMotion;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      const sp = st.settings.speed;
      st.clock += dt * sp;
      stepSpring(st.spring, st.target, dt, 260, 0.5, sp, st.reducedMotion);
      st.press += (st.pt - st.press) * Math.min(1, dt * 14);

      const w = cv.clientWidth || 240;
      const h = cv.clientHeight || 40;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      const L = st.vertical ? h : w;
      const T = st.vertical ? w : h;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (st.vertical) {
        ctx.translate(0, h);
        ctx.rotate(-Math.PI / 2);
      }

      const v = clamp(st.spring.x, -0.04, 1.04);
      const track = pillPath(L, T);
      const kx = T / 2 + (L - T) * v;
      const ky = T / 2;
      const edge = kx + (v - 0.5) * T;
      const motion = st.reducedMotion
        ? 0
        : Math.min(1.2, Math.abs(st.spring.v) * 0.9);
      const liveBoost = st.live ? 0.22 : 0;
      const amp = T * 0.07 * st.settings.amp * (0.22 + motion + liveBoost);
      const tilt = st.reducedMotion
        ? 0
        : clamp(-st.spring.v * 0.1 * st.settings.amp, -0.5, 0.5);

      ctx.fillStyle = `rgb(${LIQUID_CONTAINER_RGB.join(',')})`;
      ctx.fill(track);
      ctx.save();
      ctx.clip(track);
      ctx.fillStyle = rgbaCss(st.accentRgb, 0.4);
      ctx.fill(wavePath(T, edge - T * 0.08, amp * 1.1, st.clock * 2.2, tilt * 0.8));
      ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
      ctx.fill(wavePath(T, edge, amp, -st.clock * 3.1 + 1.2, tilt));
      ctx.restore();

      const R = T * 0.34 * (1 + 0.12 * st.press);
      const morph = st.settings.shape === 'circ' ? 0 : 0.25 + 0.75 * st.press;
      const radii = blendRadii(
        CIRCLE_RADII,
        getShapeRadii(st.settings.shape),
        morph
      );
      const knob = buildKnobPath(kx, ky, R, v * TAU * 1.25, radii);
      ctx.fillStyle = `rgb(${st.darkRgb.join(',')})`;
      ctx.fill(knob);
      ctx.lineWidth = Math.max(1.5, T * 0.04);
      ctx.strokeStyle = LIGHT_STROKE_CSS;
      ctx.stroke(knob);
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

  const valueFromPointer = (clientX: number, clientY: number): number => {
    const el = rootRef.current;
    if (!el) return stateRef.current.target;
    const r = el.getBoundingClientRect();
    const L = vertical ? r.height : r.width;
    const T = vertical ? r.width : r.height;
    const pos = vertical ? r.bottom - clientY : clientX - r.left;
    return clamp((pos - T / 2) / Math.max(1, L - T), 0, 1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stateRef.current.drag = true;
    stateRef.current.pt = 1;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const next = valueFromPointer(e.clientX, e.clientY);
    stateRef.current.target = next;
    onChange(next);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.drag) return;
    const next = valueFromPointer(e.clientX, e.clientY);
    stateRef.current.target = next;
    onChange(next);
  };

  const handlePointerEnd = () => {
    if (!stateRef.current.drag) return;
    stateRef.current.drag = false;
    stateRef.current.pt = 0;
    if (onCommit) onCommit(stateRef.current.target);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      next = clamp(stateRef.current.target + 0.05, 0, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      next = clamp(stateRef.current.target - 0.05, 0, 1);
    } else if (e.key === 'PageUp') {
      next = clamp(stateRef.current.target + 0.1, 0, 1);
    } else if (e.key === 'PageDown') {
      next = clamp(stateRef.current.target - 0.1, 0, 1);
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = 1;
    }
    if (next !== null) {
      e.preventDefault();
      stateRef.current.target = next;
      onChange(next);
      if (onCommit) onCommit(next);
    }
  };

  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamp(value, 0, 1) * 100)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={`relative block w-full ${heightClass} rounded-full cursor-pointer select-none ${
        vertical ? 'touch-none' : 'touch-pan-y'
      }`}
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  );
};
