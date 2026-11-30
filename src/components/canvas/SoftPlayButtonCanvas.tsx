import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import { clamp, stepSpring } from '../../utils/physics';
import { buildKnobPath, getShapeRadii } from '../../utils/shapes';

interface SoftPlayButtonCanvasProps {
  playing: boolean;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
}

export const SoftPlayButtonCanvas: React.FC<SoftPlayButtonCanvasProps> = ({
  playing,
  onClick,
  size = 'md',
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stateRef = useRef({
    playing,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    morph: { x: playing ? 1 : 0, v: 0 },
    press: 0,
    pt: 0,
    spin: 0,
  });

  stateRef.current.playing = playing;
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
      if (st.playing && !st.reducedMotion) {
        st.spin += dt * sp * 0.9;
      }
      stepSpring(
        st.morph,
        st.playing ? 1 : 0,
        dt,
        200,
        0.55,
        sp,
        st.reducedMotion
      );
      st.press += (st.pt - st.press) * Math.min(1, dt * 16);

      const w = cv.clientWidth || 56;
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

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.46 * (1 - 0.07 * st.press);
      const pm = clamp(st.morph.x, -0.1, 1.1);
      const u = R * 0.34;
      const playAlpha = clamp(1 - pm, 0, 1);
      const pauseAlpha = clamp(pm, 0, 1);

      ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
      ctx.fill(
        buildKnobPath(cx, cy, R, st.spin, getShapeRadii(st.settings.shape))
      );

      ctx.fillStyle = `rgb(${st.darkRgb.join(',')})`;
      if (playAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = playAlpha;
        ctx.translate(cx + u * 0.12, cy);
        const s = 1 - pm * 0.4;
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(-u * 0.7, -u);
        ctx.lineTo(u * 1.05, 0);
        ctx.lineTo(-u * 0.7, u);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (pauseAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = pauseAlpha;
        const s2 = 0.6 + 0.4 * pauseAlpha;
        ctx.fillRect(
          cx - u * 0.8 * s2,
          cy - u * 0.95 * s2,
          u * 0.55 * s2,
          u * 1.9 * s2
        );
        ctx.fillRect(
          cx + u * 0.25 * s2,
          cy - u * 0.95 * s2,
          u * 0.55 * s2,
          u * 1.9 * s2
        );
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

  const dim =
    size === 'lg'
      ? 'w-[74px] h-[74px]'
      : size === 'sm'
        ? 'w-[46px] h-[46px]'
        : 'w-[58px] h-[58px]';

  return (
    <button
      type="button"
      aria-label={ariaLabel || (playing ? 'Duraklat' : 'Oynat')}
      onClick={onClick}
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
      className={`relative block ${dim} shrink-0 p-0 border-0 bg-transparent rounded-full cursor-pointer touch-manipulation select-none`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </button>
  );
};
