import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import { clamp, stepSpring } from '../../utils/physics';
import { SHAPE_DEFS, blendRadii, buildKnobPath } from '../../utils/shapes';

interface SoftStepperCanvasProps {
  value: number;
  min: number;
  max: number;
  stepAmount: number;
  onChange: (next: number) => void;
  formatValue?: (val: number) => string;
  ariaLabel: string;
}

export const SoftStepperCanvas: React.FC<SoftStepperCanvasProps> = ({
  value,
  min,
  max,
  stepAmount,
  onChange,
  formatValue = (v) => `${v.toFixed(2).replace('.', ',')}x`,
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stepIndex = Math.round((value - min) / stepAmount);
  const stateRef = useRef({
    value,
    stepIndex,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    spring: { x: stepIndex, v: 0 },
    pop: { x: 0, v: 0 },
  });

  if (stateRef.current.stepIndex !== stepIndex) {
    stateRef.current.pop.v += 8;
  }
  stateRef.current.value = value;
  stateRef.current.stepIndex = stepIndex;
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
    const L = SHAPE_DEFS.length;
    const mod = (i: number) => ((i % L) + L) % L;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      stepSpring(
        st.spring,
        st.stepIndex,
        dt,
        170,
        0.45,
        st.settings.speed,
        st.reducedMotion
      );
      stepSpring(st.pop, 0, dt, 260, 0.35, st.settings.speed, st.reducedMotion);

      const w = cv.clientWidth || 64;
      const h = cv.clientHeight || 56;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const idx = Math.floor(st.spring.x);
      const f = st.spring.x - idx;
      const smoothF = f * f * (3 - 2 * f);
      const arr = blendRadii(
        SHAPE_DEFS[mod(idx)].r,
        SHAPE_DEFS[mod(idx + 1)].r,
        smoothF
      );
      const sc = 1 + 0.08 * st.pop.x;

      ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
      ctx.fill(buildKnobPath(w / 2, h / 2, Math.min(w, h) * 0.42 * sc, st.spring.x, arr));

      ctx.fillStyle = `rgb(${st.darkRgb.join(',')})`;
      ctx.font = `600 ${Math.round(h * 0.28 * sc)}px "Space Grotesk", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatValue(st.value), w / 2, h / 2 + 1);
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
  }, [formatValue]);

  const adjust = (dir: -1 | 1) => {
    const next = clamp(
      Math.round((value + dir * stepAmount) * 100) / 100,
      min,
      max
    );
    if (next !== value) {
      onChange(next);
    }
  };

  return (
    <div
      className="inline-flex items-center gap-2 shrink-0"
      role="group"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={() => adjust(-1)}
        disabled={value <= min}
        aria-label={`${ariaLabel} azalt`}
        className="w-10 h-10 rounded-full border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.06)] text-[#e6f2f2] flex items-center justify-center text-lg cursor-pointer disabled:opacity-30 disabled:cursor-default touch-manipulation"
      >
        −
      </button>
      <div className="w-[64px] h-[54px] shrink-0">
        <canvas ref={canvasRef} className="block w-full h-full" aria-hidden="true" />
      </div>
      <button
        type="button"
        onClick={() => adjust(1)}
        disabled={value >= max}
        aria-label={`${ariaLabel} artır`}
        className="w-10 h-10 rounded-full border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.06)] text-[#e6f2f2] flex items-center justify-center text-lg cursor-pointer disabled:opacity-30 disabled:cursor-default touch-manipulation"
      >
        +
      </button>
    </div>
  );
};
