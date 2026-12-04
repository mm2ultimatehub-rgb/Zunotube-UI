import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  computeDarkTone,
  hexToRgb,
  type RgbTuple,
} from '../utils/colors';
import type { ShapeId } from '../utils/shapes';

export type ControlStyle = 'shape' | 'liquid';
export type TabIndicatorStyle = 'pill' | 'shape' | 'line';

export interface YumusakSettings {
  style: ControlStyle;
  tabStyle: TabIndicatorStyle;
  shape: ShapeId;
  color: string;
  speed: number;
  amp: number;
}

const STORAGE_KEY = 'zunotube-motion-settings';

const DEFAULT_SETTINGS: YumusakSettings = {
  style: 'shape',
  tabStyle: 'pill',
  shape: 'burst',
  color: '#ff4b55',
  speed: 1,
  amp: 1,
};

interface ThemeSettingsContextValue {
  settings: YumusakSettings;
  updateSettings: (patch: Partial<YumusakSettings>) => void;
  accentRgb: RgbTuple;
  darkRgb: RgbTuple;
  reducedMotion: boolean;
}

const ThemeSettingsContext = createContext<ThemeSettingsContextValue | null>(null);

export const ThemeSettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<YumusakSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<YumusakSettings>;
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onChange = () => setReducedMotion(mq.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    } catch {
      return undefined;
    }
  }, []);

  const accentRgb = useMemo(() => hexToRgb(settings.color), [settings.color]);
  const darkRgb = useMemo(() => computeDarkTone(settings.color), [settings.color]);

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--accent', settings.color);
    root.setProperty('--accent-rgb', accentRgb.join(','));
    root.setProperty('--accent-dark', `rgb(${darkRgb.join(',')})`);
  }, [settings.color, accentRgb, darkRgb]);

  const updateSettings = (patch: Partial<YumusakSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <ThemeSettingsContext.Provider
      value={{ settings, updateSettings, accentRgb, darkRgb, reducedMotion }}
    >
      {children}
    </ThemeSettingsContext.Provider>
  );
};

export function useThemeSettings(): ThemeSettingsContextValue {
  const ctx = useContext(ThemeSettingsContext);
  if (!ctx) {
    throw new Error('useThemeSettings must be used inside ThemeSettingsProvider');
  }
  return ctx;
}
