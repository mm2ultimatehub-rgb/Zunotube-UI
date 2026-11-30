import React, { useEffect, useRef } from 'react';
import { TAU } from '../utils/shapes';
import { useThemeSettings } from '../context/ThemeSettingsContext';

interface MediaArtworkProps {
  hue: number;
  motif: number;
  seed?: number;
  title?: string;
  playing?: boolean;
  progress?: number;
  animated?: boolean;
  className?: string;
}

function makeRng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export const MediaArtwork: React.FC<MediaArtworkProps> = ({
  hue,
  motif,
  seed = 3,
  playing = false,
  progress = 0,
  animated = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { accentRgb, reducedMotion, settings } = useThemeSettings();
  const stateRef = useRef({ hue, motif, seed, playing, progress, animated, accentRgb, reducedMotion, speed: settings.speed });
  stateRef.current = { hue, motif, seed, playing, progress, animated, accentRgb, reducedMotion, speed: settings.speed };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let clock = progress * 4;
    let last = performance.now();

    const draw = (time: number) => {
      const cur = stateRef.current;
      const w = cv.clientWidth || 320;
      const h = cv.clientHeight || 180;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (cv.width !== tw || cv.height !== th) {
        cv.width = tw;
        cv.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Deep matte background tinted with video hue
      ctx.fillStyle = `hsl(${cur.hue}, 38%, 12%)`;
      ctx.fillRect(0, 0, w, h);

      // Flat geometric color blocks (phone-friendly, no blur)
      const rng = makeRng(cur.seed + cur.motif * 7);
      const drift = cur.animated && cur.playing && !cur.reducedMotion ? time * 0.45 : 0;

      ctx.fillStyle = `hsla(${(cur.hue + 28) % 360}, 58%, 26%, 0.72)`;
      ctx.beginPath();
      ctx.arc(
        w * (0.28 + 0.06 * Math.cos(drift)),
        h * (0.45 + 0.06 * Math.sin(drift * 0.8)),
        Math.min(w, h) * 0.44,
        0,
        TAU
      );
      ctx.fill();

      ctx.fillStyle = `hsla(${(cur.hue + 64) % 360}, 62%, 34%, 0.55)`;
      ctx.beginPath();
      ctx.arc(
        w * (0.76 - 0.05 * Math.sin(drift * 0.9)),
        h * (0.58 + 0.05 * Math.cos(drift)),
        Math.min(w, h) * 0.36,
        0,
        TAU
      );
      ctx.fill();

      // Motif geometry
      ctx.strokeStyle = `rgba(${cur.accentRgb[0]}, ${cur.accentRgb[1]}, ${cur.accentRgb[2]}, 0.35)`;
      ctx.fillStyle = `rgba(${cur.accentRgb[0]}, ${cur.accentRgb[1]}, ${cur.accentRgb[2]}, 0.22)`;
      ctx.lineWidth = Math.max(1.5, h * 0.014);

      if (cur.motif % 6 === 0) {
        for (let k = 1; k <= 4; k++) {
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.56, Math.min(w, h) * 0.13 * k + Math.sin(drift + k) * 3, 0, TAU);
          ctx.stroke();
        }
      } else if (cur.motif % 6 === 1) {
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          for (let px = 0; px <= w; px += Math.max(4, w / 28)) {
            const py =
              h * (0.24 + 0.13 * k) +
              Math.sin((px / w) * TAU * 1.6 + k * 0.8 + drift * 2) * (h * 0.06);
            if (px === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      } else if (cur.motif % 6 === 2) {
        ctx.beginPath();
        ctx.arc(w * 0.62, h * 0.55, Math.min(w, h) * 0.32, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.28 + Math.cos(drift) * 6, h * 0.34, Math.min(w, h) * 0.1, 0, TAU);
        ctx.fill();
      } else if (cur.motif % 6 === 3) {
        for (let k = -4; k < 10; k++) {
          ctx.beginPath();
          const off = (drift * 18) % (w * 0.14);
          ctx.moveTo(k * w * 0.14 + off, h);
          ctx.lineTo(k * w * 0.14 + off + w * 0.35, 0);
          ctx.stroke();
        }
      } else if (cur.motif % 6 === 4) {
        const sp = Math.max(14, w / 9);
        for (let gx = sp / 2; gx < w; gx += sp) {
          for (let gy = sp / 2; gy < h; gy += sp) {
            const r = 1.6 + (rng() > 0.75 ? 1.2 : 0);
            ctx.beginPath();
            ctx.arc(gx, gy, r, 0, TAU);
            ctx.fill();
          }
        }
      } else {
        for (let k = 1; k <= 4; k++) {
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.96, Math.min(w, h) * 0.18 * k, Math.PI, TAU);
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (stateRef.current.animated && stateRef.current.playing) {
        clock += dt * stateRef.current.speed;
      }
      draw(clock);
      if (stateRef.current.animated && stateRef.current.playing && !stateRef.current.reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    draw(clock);
    if (animated && playing && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
    const onResize = () => draw(clock);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [hue, motif, seed, playing, animated, accentRgb, reducedMotion, settings.speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full h-full ${className}`}
    />
  );
};
