import React, { useCallback, useEffect, useRef } from 'react';
import { useThemeSettings } from '../../context/ThemeSettingsContext';
import { mixRgbCss } from '../../utils/colors';
import {
  clamp,
  stepStretchIndicator,
  type StretchIndicatorState,
} from '../../utils/physics';
import { TAU, buildKnobPath, getShapeRadii } from '../../utils/shapes';

export interface StretchTabOption {
  id: string;
  label: string;
}

interface StretchTabsCanvasProps {
  tabs: StretchTabOption[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  compact?: boolean;
}

const MUTED_RGB: [number, number, number] = [132, 160, 160];
const FG_RGB: [number, number, number] = [230, 242, 242];

export const StretchTabsCanvas: React.FC<StretchTabsCanvasProps> = ({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  compact = false,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { settings, accentRgb, darkRgb, reducedMotion } = useThemeSettings();

  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );

  const indRef = useRef<StretchIndicatorState>({
    L: 0,
    R: 60,
    vl: 0,
    vr: 0,
    tl: 0,
    tr: 60,
    dir: 1,
  });

  const stateRef = useRef({
    activeIdx,
    settings,
    accentRgb,
    darkRgb,
    reducedMotion,
    ready: false,
    topY: 6,
    btnH: compact ? 40 : 46,
    clock: 0,
  });

  stateRef.current.settings = settings;
  stateRef.current.accentRgb = accentRgb;
  stateRef.current.darkRgb = darkRgb;
  stateRef.current.reducedMotion = reducedMotion;

  const measureTarget = useCallback(
    (idx: number, snap: boolean) => {
      const btn = btnRefs.current[idx];
      if (!btn) return;
      const ind = indRef.current;
      const oldCenter = (ind.L + ind.R) / 2;
      const newCenter = btn.offsetLeft + btn.offsetWidth / 2;
      ind.dir = newCenter >= oldCenter ? 1 : -1;
      ind.tl = btn.offsetLeft;
      ind.tr = btn.offsetLeft + btn.offsetWidth;
      stateRef.current.topY = btn.offsetTop;
      stateRef.current.btnH = btn.offsetHeight;
      if (snap || !stateRef.current.ready) {
        ind.L = ind.tl;
        ind.R = ind.tr;
        ind.vl = 0;
        ind.vr = 0;
        stateRef.current.ready = true;
      }
    },
    []
  );

  useEffect(() => {
    stateRef.current.activeIdx = activeIdx;
    measureTarget(activeIdx, false);
  }, [activeIdx, tabs.length, measureTarget]);

  useEffect(() => {
    const onResize = () => measureTarget(stateRef.current.activeIdx, true);
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize).catch(() => {});
    }
    const t = window.setTimeout(onResize, 30);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(t);
    };
  }, [measureTarget]);

  useEffect(() => {
    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();

    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      st.clock += dt * st.settings.speed;
      stepStretchIndicator(
        indRef.current,
        dt,
        st.settings.speed,
        0.7,
        st.reducedMotion
      );

      const w = root.clientWidth;
      const h = root.clientHeight;
      if (!w || !h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const ind = indRef.current;
      const L = ind.L;
      const R = ind.R;
      const top = st.topY;
      const bh = st.btnH;
      const cx = (L + R) / 2;
      const wI = Math.max(R - L, 4);
      const activeBtn = btnRefs.current[st.activeIdx];
      const tabW = activeBtn ? activeBtn.offsetWidth || wI : wI;
      const accent = `rgb(${st.accentRgb.join(',')})`;
      const tabStyle = st.settings.tabStyle;

      if (tabStyle === 'pill') {
        const rad = Math.min(bh / 2, wI / 2);
        ctx.beginPath();
        ctx.moveTo(L + rad, top);
        ctx.lineTo(R - rad, top);
        ctx.arc(R - rad, top + rad, rad, -Math.PI / 2, 0);
        ctx.lineTo(R, top + bh - rad);
        ctx.arc(R - rad, top + bh - rad, rad, 0, Math.PI / 2);
        ctx.lineTo(L + rad, top + bh);
        ctx.arc(L + rad, top + bh - rad, rad, Math.PI / 2, Math.PI);
        ctx.lineTo(L, top + rad);
        ctx.arc(L + rad, top + rad, rad, Math.PI, Math.PI * 1.5);
        ctx.closePath();
        ctx.fillStyle = accent;
        ctx.fill();
      } else if (tabStyle === 'shape') {
        const Rm = bh * 0.14;
        const sx = clamp(wI / Math.max(1, tabW), 0.7, 2);
        const sy = 1 / Math.sqrt(sx);
        ctx.save();
        ctx.translate(cx, top + bh * 0.22);
        ctx.scale(sx, sy);
        ctx.fillStyle = accent;
        ctx.fill(
          buildKnobPath(
            0,
            0,
            Rm,
            (cx / Math.max(1, bh)) * 0.9 + st.clock * 0.6,
            getShapeRadii(st.settings.shape)
          )
        );
        ctx.restore();
      } else {
        const y0 = top + bh - bh * 0.14;
        let x0 = L + tabW * 0.14;
        let x1 = R - tabW * 0.14;
        if (x1 - x0 < 4) {
          x0 = cx - 2;
          x1 = cx + 2;
        }
        const motion = Math.min(3, (Math.abs(ind.vl) + Math.abs(ind.vr)) * 0.006);
        const A = st.reducedMotion ? 0 : (2 + motion) * st.settings.amp;
        ctx.lineWidth = Math.max(2.5, bh * 0.07);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = accent;
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 3) {
          const f = (x - x0) / Math.max(1, x1 - x0);
          const yy =
            y0 +
            Math.sin(((x - x0) / (bh * 0.55)) * TAU - st.clock * 5) *
              A *
              Math.sin(Math.PI * f);
          if (x === x0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.lineTo(x1, y0);
        ctx.stroke();
      }

      btnRefs.current.forEach((b) => {
        if (!b) return;
        const bc = b.offsetLeft + b.offsetWidth / 2;
        const kf = clamp(1 - Math.abs(cx - bc) / Math.max(1, b.offsetWidth * 0.65), 0, 1);
        b.style.color = mixRgbCss(
          MUTED_RGB,
          tabStyle === 'pill' ? st.darkRgb : FG_RGB,
          kf
        );
      });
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

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    let dir = 0;
    if (e.key === 'ArrowRight') dir = 1;
    else if (e.key === 'ArrowLeft') dir = -1;
    else return;
    e.preventDefault();
    const nextIdx = (idx + dir + tabs.length) % tabs.length;
    onChange(tabs[nextIdx].id);
    btnRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      ref={rootRef}
      role="tablist"
      aria-label={ariaLabel}
      className="relative flex p-[5px] rounded-full bg-[rgb(20,34,37)] border border-[#1b2c2e] w-full overflow-x-auto no-scrollbar"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      {tabs.map((tab, idx) => {
        const selected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={`relative z-[1] flex-1 min-w-fit px-3 border-0 rounded-full bg-transparent font-medium whitespace-nowrap shrink-0 cursor-pointer touch-manipulation select-none ${
              compact ? 'h-[40px] text-[0.84rem]' : 'h-[46px] text-[0.9rem]'
            } ${
              settings.tabStyle === 'shape'
                ? 'pt-3'
                : settings.tabStyle === 'line'
                  ? 'pb-1.5'
                  : ''
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
