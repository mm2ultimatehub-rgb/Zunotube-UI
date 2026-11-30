import React, { useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import {
  KNOB_OFF_RGB,
  LIQUID_CONTAINER_RGB,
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

interface SoftSelectionCanvasProps {
  kind: 'checkbox' | 'radio';
  checked: boolean;
  mixed?: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}

const SQ_RADII = getShapeRadii('sq');

export const SoftSelectionCanvas: React.FC<SoftSelectionCanvasProps> = ({
  kind,
  checked,
  mixed = false,
  onChange,
  label,
  description,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const stateRef = useRef({
    kind,
    checked,
    mixed,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    spring: { x: checked || mixed ? 1 : 0, v: 0 },
    ind: mixed ? 1 : 0,
    press: 0,
    pt: 0,
    spin: 0,
  });

  stateRef.current.kind = kind;
  stateRef.current.checked = checked;
  stateRef.current.mixed = mixed;
  stateRef.current.settings = settings;
  stateRef.current.accentRgb = accentRgb;
  stateRef.current.darkRgb = darkRgb;
  stateRef.current.reducedMotion = reducedMotion;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const drawCheck = (
      cx: number,
      cy: number,
      R: number,
      prog: number,
      alpha: number,
      color: string
    ) => {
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
      ctx.lineWidth = R * 0.22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    };

    let rafId = 0;
    let last = performance.now();

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      const sp = st.settings.speed;
      const target = st.checked || st.mixed ? 1 : 0;
      const indTarget = st.mixed ? 1 : 0;

      stepSpring(st.spring, target, dt, 200, 0.55, sp, st.reducedMotion);
      if (st.reducedMotion) {
        st.ind = indTarget;
      } else {
        st.ind += (indTarget - st.ind) * Math.min(1, dt * 14 * sp);
      }
      st.press += (st.pt - st.press) * Math.min(1, dt * 16);
      st.spin += dt * sp * 0.9 * clamp(st.spring.x, 0, 1);

      const S = cv.clientWidth || 38;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(S * dpr);
      if (cv.width !== cw || cv.height !== cw) {
        cv.width = cw;
        cv.height = cw;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, S, S);

      const cx = S / 2;
      const cy = S / 2;
      const s = st.spring.x;
      const sc = clamp(s, 0, 1);
      const pr = 1 - 0.08 * st.press;
      const shape = getShapeRadii(st.settings.shape);

      if (st.kind === 'radio') {
        const Rr = S * 0.4 * pr;
        ctx.beginPath();
        ctx.arc(cx, cy, Rr, 0, TAU);
        ctx.fillStyle = `rgb(${LIQUID_CONTAINER_RGB.join(',')})`;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = mixRgbCss(KNOB_OFF_RGB, st.accentRgb, sc);
        ctx.stroke();
        if (s > 0.01) {
          const Rin = S * 0.2 * clamp(s, 0, 1.3) * pr;
          ctx.fillStyle = `rgb(${st.accentRgb.join(',')})`;
          ctx.fill(
            buildKnobPath(
              cx,
              cy,
              Rin,
              st.spin,
              blendRadii(CIRCLE_RADII, shape, sc)
            )
          );
        }
      } else {
        const R = S * 0.4 * pr * (0.94 + 0.06 * clamp(s, 0, 1.3));
        const path = buildKnobPath(
          cx,
          cy,
          R,
          (1 - sc) * (-Math.PI / 2),
          blendRadii(SQ_RADII, shape, sc)
        );
        ctx.fillStyle = mixRgbCss(LIQUID_CONTAINER_RGB, st.accentRgb, sc);
        ctx.fill(path);
        if (sc < 0.98) {
          ctx.lineWidth = 2;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = rgbaCss(KNOB_OFF_RGB, 0.9 * (1 - sc));
          ctx.stroke(path);
        }
        const dark = `rgb(${st.darkRgb.join(',')})`;
        drawCheck(
          cx,
          cy,
          S * 0.36,
          clamp((s - 0.25) / 0.75, 0, 1),
          (1 - st.ind) * sc,
          dark
        );
        if (st.ind > 0.01) {
          ctx.save();
          ctx.globalAlpha = st.ind * sc;
          ctx.lineWidth = S * 0.09;
          ctx.lineCap = 'round';
          ctx.strokeStyle = dark;
          ctx.beginPath();
          ctx.moveTo(cx - S * 0.15, cy);
          ctx.lineTo(cx + S * 0.15, cy);
          ctx.stroke();
          ctx.restore();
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

  return (
    <button
      type="button"
      role={kind}
      aria-checked={mixed ? 'mixed' : checked}
      onClick={onChange}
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
      className="flex items-center gap-3.5 w-full py-2.5 border-0 border-t border-[#1b2c2e] first:border-t-0 bg-transparent text-left cursor-pointer touch-manipulation min-h-[48px]"
    >
      <span className="shrink-0 w-[38px] h-[38px]">
        <canvas ref={canvasRef} className="block w-full h-full" />
      </span>
      <span className="min-w-0 flex flex-col gap-0.5">
        <span className="text-[0.96rem] font-medium text-[#e6f2f2]">{label}</span>
        {description && (
          <span className="text-[0.82rem] text-[#84a0a0]">{description}</span>
        )}
      </span>
    </button>
  );
};
