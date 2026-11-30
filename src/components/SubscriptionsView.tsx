import React, { useState } from 'react';
import { Laptop, Layers, Plus, TrendingUp } from 'lucide-react';
import type { ChannelGroup, ChannelItem } from '../data/catalog';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { formatCountTr } from '../utils/format';
import { getShapeRadii, shapeClipPolygon } from '../utils/shapes';
import { MediaArtwork } from './MediaArtwork';

interface SubscriptionsViewProps {
  channels: ChannelItem[];
  subscribedChannelIds: string[];
  groups: ChannelGroup[];
  onOpenCreateGroup: () => void;
  onOpenChannel: (channelId: string) => void;
  onToggleSubscribe: (channelId: string) => void;
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({
  channels,
  subscribedChannelIds,
  groups,
  onOpenCreateGroup,
  onOpenChannel,
  onToggleSubscribe,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const { settings } = useThemeSettings();
  const avatarClip = shapeClipPolygon(getShapeRadii(settings.shape), 46);

  const subscribedChannels = channels.filter((ch) =>
    subscribedChannelIds.includes(ch.id)
  );

  const activeGroup = groups.find((g) => g.id === selectedGroupId);
  const visibleChannels = activeGroup
    ? subscribedChannels.filter((ch) => activeGroup.channelIds.includes(ch.id))
    : subscribedChannels;

  return (
    <div className="flex flex-col gap-6">
      {/* Kanal Grupları (matching screenshot 01) */}
      <section aria-label="Kanal grupları" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="micro-label">Kanal Grupları</span>
          <span className="text-[0.78rem] text-[#aa999e] tabular-nums">
            {groups.length + 1} grup
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="flex items-center gap-3 h-[54px] px-4 rounded-[14px] border border-dashed border-[#aa999e]/50 bg-transparent text-[#f4eeee] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer text-left"
          >
            <Plus className="w-5 h-5 shrink-0" />
            <span className="font-display font-semibold text-[0.9rem] tracking-wide uppercase">
              Yeni Grup
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedGroupId('all')}
            aria-pressed={selectedGroupId === 'all'}
            className={`flex items-center gap-3 h-[54px] px-4 rounded-[14px] border text-left cursor-pointer ${
              selectedGroupId === 'all'
                ? 'bg-[rgba(var(--accent-rgb),0.14)] border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[rgb(37,20,24)] border-[#382126] text-[#f4eeee]'
            }`}
          >
            <Layers className="w-5 h-5 shrink-0" />
            <span className="font-display font-medium text-[0.94rem] truncate">
              Tümü ({subscribedChannels.length})
            </span>
          </button>

          {groups.map((grp, i) => {
            const active = selectedGroupId === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroupId(grp.id)}
                aria-pressed={active}
                className={`flex items-center gap-3 h-[54px] px-4 rounded-[14px] border text-left cursor-pointer ${
                  active
                    ? 'bg-[rgba(var(--accent-rgb),0.14)] border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[rgb(37,20,24)] border-[#382126] text-[#f4eeee]'
                }`}
              >
                {i % 2 === 0 ? (
                  <Laptop className="w-5 h-5 shrink-0" />
                ) : (
                  <TrendingUp className="w-5 h-5 shrink-0" />
                )}
                <span className="font-display font-medium text-[0.94rem] truncate">
                  {grp.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Abonelikler Listesi */}
      <section aria-label="Abone olunan kanallar" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="micro-label">
            {activeGroup ? `${activeGroup.name} Kanalları` : 'Abonelikler'}
          </span>
          <span className="text-[0.78rem] text-[#aa999e] tabular-nums">
            {visibleChannels.length} kanal
          </span>
        </div>

        {visibleChannels.length === 0 ? (
          <p className="text-[0.9rem] text-[#aa999e] py-6 border-t border-[#382126]">
            Bu grupta henüz abone olunan kanal yok.
          </p>
        ) : (
          <div className="flex flex-col">
            {visibleChannels.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between gap-3 py-3 border-t border-[#382126] last:border-b"
              >
                <button
                  type="button"
                  onClick={() => onOpenChannel(ch.id)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 bg-transparent border-0 p-0 text-left cursor-pointer group"
                >
                  <div
                    className="w-12 h-12 shrink-0 overflow-hidden bg-[rgb(37,20,24)]"
                    style={{ clipPath: avatarClip }}
                  >
                    <MediaArtwork hue={ch.hue} motif={ch.motif} seed={41} />
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <span className="font-display font-semibold text-[0.98rem] text-[#f4eeee] group-hover:text-[var(--accent)] truncate">
                      {ch.name}
                    </span>
                    <span className="text-[0.82rem] text-[#aa999e] tabular-nums">
                      {formatCountTr(ch.subscribers)} abone
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSubscribe(ch.id)}
                  className="h-[36px] px-3.5 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#aa999e] hover:text-[#f4eeee] hover:border-[var(--accent)] text-[0.8rem] whitespace-nowrap cursor-pointer"
                >
                  Abonelikten Çık
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
