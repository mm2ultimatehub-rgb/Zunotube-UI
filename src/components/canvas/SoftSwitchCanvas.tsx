import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import {
  KNOB_OFF_RGB,
  LIQUID_CONTAINER_RGB,
  TRACK_OFF_RGB,
  mixRgbCss,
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

interface SoftSwitchCanvasProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  size?: 'sm' | 'md' | 'lg';
}

function buildPillPath(w: number, h: number): Path2D {
  const p = new Path2D();
  const r = h / 2;
  p.moveTo(r, 0);
  p.lineTo(w - r, 0);
  p.arc(w - r, r, r, -Math.PI / 2, Math.PI / 2);
  p.lineTo(r, h);
  p.arc(r, r, r, Math.PI / 2, Math.PI * 1.5);
  p.closePath();
  return p;
}

function buildWavePath(h: number, edge: number, amp: number, phase: number): Path2D {
  const p = new Path2D();
  const step = Math.max(2, h / 10);
  p.moveTo(-4, -4);
  p.lineTo(edge + Math.sin(phase) * amp, -4);
  for (let y = 0; y <= h + step; y += step) {
    p.lineTo(edge + Math.sin((y / h) * TAU * 1.2 + phase) * amp, y);
  }
  p.lineTo(-4, h + 4);
  p.closePath();
  return p;
}

export const SoftSwitchCanvas: React.FC<SoftSwitchCanvasProps> = ({
  checked,
  onChange,
  ariaLabel,
  ariaLabelledBy,
  size = 'sm',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stateRef = useRef({
    checked,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    spring: { x: checked ? 1 : 0, v: 0 },
    press: 0,
    pt: 0,
    spin: 0,
    clock: 0,
  });

  stateRef.current.checked = checked;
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
      const target = st.checked ? 1 : 0;
      const sp = st.settings.speed;
      st.clock += dt * sp;
      stepSpring(st.spring, target, dt, 200, 0.55, sp, st.reducedMotion);
      st.press += (st.pt - st.press) * Math.min(1, dt * 16);
      st.spin += dt * sp * 1.1 * clamp(st.spring.x, 0, 1);

      const w = cv.clientWidth || 60;
      const h = cv.clientHeight || 34;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const s = st.spring.x;
      const sc = clamp(s, 0, 1);
      const track = buildPillPath(w, h);
      const R = h * 0.38 * (0.7 + 0.3 * clamp(s, 0, 1.1)) * (1 - 0.1 * st.press);
      const kx = h / 2 + (w - h) * clamp(s, -0.04, 1.06);
      const ky = h / 2;
      const rot = s * 2 + st.spin;
      const shapeArr = blendRadii(
        CIRCLE_RADII,
        getShapeRadii(st.settings.shape),
        sc
      );
      const knob = buildKnobPath(kx, ky, R, rot, shapeArr);

      if (st.settings.style === 'shape') {
        ctx.fillStyle = mixRgbCss(TRACK_OFF_RGB, st.accentRgb, sc);
        ctx.fill(track);
        ctx.fillStyle = mixRgbCss(
          KNOB_OFF_RGB,
          st.darkRgb,
          clamp(sc * 1.3 - 0.15, 0, 1)
        );
        ctx.fill(knob);
      } else {
        ctx.fillStyle = `rgb(${LIQUID_CONTAINER_RGB.join(',')})`;
        ctx.fill(track);
        ctx.save();
        ctx.clip(track);
        const edge = -h * 0.4 + (w + h * 0.8) * sc;
        const amp = h * 0.16 * st.settings.amp * Math.sin(Math.PI * sc);
        ctx.fillStyle = rgbaCss(st.accentRgb, 0.4);
        ctx.fill(buildWavePath(h, edge + h * 0.1, amp * 1.1, st.clock * 2.2));
        const front = buildWavePath(h, edge, amp, -st.clock * 3.1 + 1.2);
        ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
        ctx.fill(front);
        ctx.fillStyle = `rgb(${KNOB_OFF_RGB.join(',')})`;
        ctx.fill(knob);
        ctx.save();
        ctx.clip(front);
        ctx.fillStyle = `rgb(${st.darkRgb.join(',')})`;
        ctx.fill(knob);
        ctx.restore();
        ctx.restore();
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

  const sizeClass =
    size === 'lg'
      ? 'w-[120px] h-[60px]'
      : size === 'md'
        ? 'w-[74px] h-[40px]'
        : 'w-[60px] h-[34px]';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onClick={() => onChange(!checked)}
      onPointerDown={() => {
        stateRef.current.pt = 1;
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
      className={`relative block shrink-0 p-0 border-0 bg-transparent rounded-full cursor-pointer touch-manipulation select-none min-h-[44px] flex items-center justify-center`}
    >
      <span className={`block ${sizeClass}`}>
        <canvas ref={canvasRef} className="block w-full h-full" />
      </span>
    </button>
  );
};
