import React, { useEffect, useRef } from 'react';
import {
  useThemeSettings,
  type ControlStyle,
  type TabIndicatorStyle,
} from '../context/ThemeSettingsContext';
import { COLOR_PRESETS } from '../utils/colors';
import { SHAPE_DEFS } from '../utils/shapes';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLButtonElement | null>;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  open,
  onClose,
  anchorRef,
}) => {
  const { settings, updateSettings } = useThemeSettings();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        anchorRef?.current?.focus();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        (!anchorRef?.current || !anchorRef.current.contains(target))
      ) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      id="settings-panel"
      role="dialog"
      aria-label="Görünüm ve hareket ayarları"
      className="absolute top-14 right-4 z-50 w-[min(calc(100vw-32px),350px)] p-4 rounded-[18px] bg-[rgba(14,24,26,0.94)] border border-[rgba(255,255,255,0.14)] shadow-[0_18px_50px_rgba(0,0,0,0.55)] flex flex-col gap-4 animate-soft-in"
    >
      <div className="flex flex-col gap-2">
        <span className="micro-label">Kontrol stili</span>
        <div className="flex p-[3px] rounded-[12px] bg-[rgba(255,255,255,0.06)] gap-[3px]">
          {(
            [
              { val: 'shape', label: 'Şekil dönüşü' },
              { val: 'liquid', label: 'Sıvı dolum' },
            ] as Array<{ val: ControlStyle; label: string }>
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              aria-pressed={settings.style === opt.val}
              onClick={() => updateSettings({ style: opt.val })}
              className={`flex-1 py-2 px-2.5 border-0 rounded-[9px] text-[0.88rem] whitespace-nowrap cursor-pointer transition-colors ${
                settings.style === opt.val
                  ? 'bg-[rgba(255,255,255,0.16)] text-[#e6f2f2]'
                  : 'bg-transparent text-[#84a0a0] hover:text-[#e6f2f2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="micro-label">Sekme göstergesi</span>
        <div className="flex p-[3px] rounded-[12px] bg-[rgba(255,255,255,0.06)] gap-[3px]">
          {(
            [
              { val: 'pill', label: 'Akan hap' },
              { val: 'shape', label: 'Şekil' },
              { val: 'line', label: 'Dalgalı çizgi' },
            ] as Array<{ val: TabIndicatorStyle; label: string }>
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              aria-pressed={settings.tabStyle === opt.val}
              onClick={() => updateSettings({ tabStyle: opt.val })}
              className={`flex-1 py-2 px-2 border-0 rounded-[9px] text-[0.84rem] whitespace-nowrap cursor-pointer transition-colors ${
                settings.tabStyle === opt.val
                  ? 'bg-[rgba(255,255,255,0.16)] text-[#e6f2f2]'
                  : 'bg-transparent text-[#84a0a0] hover:text-[#e6f2f2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="micro-label">Şekiller</span>
        <div className="flex flex-wrap gap-2">
          {SHAPE_DEFS.map((d) => {
            const active = settings.shape === d.id;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateSettings({ shape: d.id })}
                className={`py-1.5 px-3 rounded-full border text-[0.83rem] whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[rgba(255,255,255,0.16)] text-[#e6f2f2] border-[rgba(255,255,255,0.3)]'
                    : 'bg-transparent text-[#84a0a0] border-[rgba(255,255,255,0.14)] hover:text-[#e6f2f2]'
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="micro-label">Renk</span>
        <div className="flex flex-wrap gap-2.5 items-center">
          {COLOR_PRESETS.map((preset) => {
            const active =
              settings.color.toLowerCase() === preset.hex.toLowerCase();
            return (
              <button
                key={preset.hex}
                type="button"
                aria-label={preset.name}
                aria-pressed={active}
                onClick={() => updateSettings({ color: preset.hex })}
                style={{ backgroundColor: preset.hex }}
                className={`w-[30px] h-[30px] rounded-full p-0 border-2 cursor-pointer ${
                  active
                    ? 'border-white shadow-[0_0_0_2px_rgba(255,255,255,0.25)]'
                    : 'border-transparent'
                }`}
              />
            );
          })}
          <label className="inline-flex items-center gap-2 text-[0.82rem] text-[#84a0a0] cursor-pointer">
            <span>Kendi rengin</span>
            <input
              type="color"
              value={settings.color}
              onChange={(e) => updateSettings({ color: e.target.value })}
              aria-label="Kendi rengin"
              className="w-[34px] h-[30px] p-0 border border-[rgba(255,255,255,0.14)] rounded-[8px] bg-transparent cursor-pointer"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="micro-label">Dalga yüksekliği</span>
          <span className="text-[0.8rem] text-[#84a0a0] tabular-nums">
            {settings.amp.toFixed(1).replace('.', ',')}
          </span>
        </div>
        <input
          type="range"
          min="0.3"
          max="1.8"
          step="0.1"
          value={settings.amp}
          aria-label="Dalga yüksekliği"
          onChange={(e) =>
            updateSettings({ amp: parseFloat(e.target.value) || 1 })
          }
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="micro-label">Hız</span>
          <span className="text-[0.8rem] text-[#84a0a0] tabular-nums">
            {settings.speed.toFixed(1).replace('.', ',')}x
          </span>
        </div>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={settings.speed}
          aria-label="Animasyon hızı"
          onChange={(e) =>
            updateSettings({ speed: parseFloat(e.target.value) || 1 })
          }
          className="w-full"
        />
      </div>
    </div>
  );
};
