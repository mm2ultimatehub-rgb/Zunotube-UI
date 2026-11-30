import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import { easeOutBack } from '../../utils/physics';
import { SHAPE_DEFS, TAU, blendRadii, buildKnobPath } from '../../utils/shapes';

interface SoftLoaderCanvasProps {
  size?: number;
  withContainer?: boolean;
  active?: boolean;
}

const MORPH_SEQUENCE = SHAPE_DEFS.filter((d) =>
  ['burst', 'pent', 'pill', 'sun', 'hex', 'sq'].includes(d.id)
);

export const SoftLoaderCanvas: React.FC<SoftLoaderCanvasProps> = ({
  size = 44,
  withContainer = true,
  active = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stateRef = useRef({
    active,
    withContainer,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    acc: 0,
  });

  stateRef.current.active = active;
  stateRef.current.withContainer = withContainer;
  stateRef.current.settings = settings;
  stateRef.current.accentRgb = accentRgb;
  stateRef.current.darkRgb = darkRgb;
  stateRef.current.reducedMotion = reducedMotion;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const STEP = 0.8;
    const MOVE = 0.55;
    let rafId = 0;
    let last = performance.now();

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;

      const st = stateRef.current;
      if (st.active && !st.reducedMotion) {
        st.acc += dt * st.settings.speed;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(size * dpr);
      if (cv.width !== cw || cv.height !== cw) {
        cv.width = cw;
        cv.height = cw;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const L = MORPH_SEQUENCE.length;
      const stepIdx = Math.floor(st.acc / STEP);
      const local = st.acc - stepIdx * STEP;
      const s = local < MOVE ? easeOutBack(local / MOVE) : 1;
      const A = MORPH_SEQUENCE[stepIdx % L].r;
      const B = MORPH_SEQUENCE[(stepIdx + 1) % L].r;
      const rot = st.acc * 0.9 + (stepIdx + Math.min(s, 1)) * 0.55;

      const cx = size / 2;
      const cy = size / 2;
      const Rc = size * 0.46;
      const Rs = Rc * 0.68;

      if (st.withContainer) {
        ctx.fillStyle = `rgb(${st.darkRgb.join(',')})`;
        ctx.beginPath();
        ctx.arc(cx, cy, Rc, 0, TAU);
        ctx.fill();
      }

      ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
      ctx.fill(buildKnobPath(cx, cy, Rs, rot, blendRadii(A, B, s)));
    };

    const loop = () => {
      frame();
      rafId = requestAnimationFrame(loop);
    };
    frame();
    rafId = requestAnimationFrame(loop);
    const iv = window.setInterval(() => {
      if (performance.now() - last > 120) frame();
    }, 60);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(iv);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="block shrink-0"
      aria-hidden="true"
    />
  );
};
