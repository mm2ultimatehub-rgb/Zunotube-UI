import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Flame,
  ListVideo,
  Radio,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { SERVICES, type ServiceId } from '../data/catalog';
import { SoftLoaderCanvas } from './canvas/SoftLoaderCanvas';

export type NavDestination =
  | 'whats-new'
  | 'trending'
  | 'subscriptions'
  | 'library'
  | 'downloads'
  | 'history';

interface NavigationDrawerProps {
  open: boolean;
  onClose: () => void;
  activeDestination: NavDestination;
  onSelectDestination: (dest: NavDestination) => void;
  activeService: ServiceId | 'all';
  onSelectService: (service: ServiceId | 'all') => void;
  downloadCount: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  open,
  onClose,
  activeDestination,
  onSelectDestination,
  activeService,
  onSelectService,
  downloadCount,
}) => {
  const [servicesExpanded, setServicesExpanded] = useState(true);

  if (!open) return null;

  const currentServiceName =
    activeService === 'all'
      ? 'Tüm Servisler'
      : SERVICES.find((s) => s.id === activeService)?.name || 'YouTube';

  const navItems: Array<{
    id: NavDestination;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    { id: 'whats-new', label: 'Yenilikler', icon: <Radio className="w-5 h-5" /> },
    { id: 'trending', label: 'Trendler', icon: <Flame className="w-5 h-5" /> },
    { id: 'subscriptions', label: 'Abonelikler', icon: <Users className="w-5 h-5" /> },
    { id: 'library', label: 'Oynatma Listeleri', icon: <ListVideo className="w-5 h-5" /> },
    {
      id: 'downloads',
      label: 'İndirilenler',
      icon: <Download className="w-5 h-5" />,
      count: downloadCount,
    },
    { id: 'history', label: 'Geçmiş', icon: <Clock className="w-5 h-5" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Gezinme menüsü"
        className="relative z-10 w-[min(84vw,320px)] h-full bg-[#0b1214] border-r border-[#1b2c2e] flex flex-col overflow-y-auto animate-soft-in"
      >
        <div className="p-5 bg-[rgb(20,34,37)] border-b border-[#1b2c2e]">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <SoftLoaderCanvas size={42} withContainer />
              <div className="flex flex-col">
                <span className="font-display font-semibold text-[1.2rem] text-[#e6f2f2]">
                  DalgaTüp
                </span>
                <span className="text-[0.78rem] text-[#84a0a0]">
                  Özgür medya akışı
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Menüyü kapat"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#84a0a0] hover:text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setServicesExpanded((p) => !p)}
            aria-expanded={servicesExpanded}
            className="w-full flex items-center justify-between py-2.5 px-3 rounded-[12px] bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-[0.9rem] font-medium text-[#e6f2f2]">
              <Tv className="w-4 h-4 text-[var(--accent)]" />
              <span>{currentServiceName}</span>
            </span>
            {servicesExpanded ? (
              <ChevronUp className="w-4 h-4 text-[#84a0a0]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#84a0a0]" />
            )}
          </button>
        </div>

        {servicesExpanded && (
          <div className="py-2 px-3 border-b border-[#1b2c2e] bg-[rgba(20,34,37,0.45)]">
            <span className="block px-2 py-1.5 micro-label">Servisler</span>
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectService('all');
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[0.9rem] text-left cursor-pointer ${
                  activeService === 'all'
                    ? 'text-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)] font-semibold'
                    : 'text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.05)]'
                }`}
              >
                <span>Tüm Servisler</span>
                <span className="text-[0.76rem] text-[#84a0a0]">Birleşik</span>
              </button>
              {SERVICES.map((svc) => {
                const active = activeService === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      onSelectService(svc.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[0.9rem] text-left cursor-pointer ${
                      active
                        ? 'text-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)] font-semibold'
                        : 'text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.05)]'
                    }`}
                  >
                    <span>{svc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <nav aria-label="Ana bölümler" className="p-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = activeDestination === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectDestination(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-3 rounded-[12px] text-[0.94rem] text-left cursor-pointer ${
                  active
                    ? 'bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)] font-semibold'
                    : 'text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.05)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-[0.8rem] text-[#84a0a0] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </div>
  );
};
