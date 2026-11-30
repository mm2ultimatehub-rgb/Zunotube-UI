import React, { useState } from 'react';
import { ArrowLeft, Headphones, PictureInPicture2, Play } from 'lucide-react';
import type { ChannelItem, PlaylistItem, VideoItem } from '../data/catalog';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { formatCountTr } from '../utils/format';
import { getShapeRadii, shapeClipPolygon } from '../utils/shapes';
import { MediaArtwork } from './MediaArtwork';
import { VideoCard } from './VideoCard';
import { StretchTabsCanvas } from './canvas/StretchTabsCanvas';

interface ChannelViewProps {
  channel: ChannelItem;
  videos: VideoItem[];
  playlists: PlaylistItem[];
  isSubscribed: boolean;
  onBack: () => void;
  onToggleSubscribe: (channelId: string) => void;
  onSelectVideo: (video: VideoItem) => void;
  onPlayAll: (videos: VideoItem[], mode: 'watch' | 'background' | 'popup') => void;
  onAddToQueue: (video: VideoItem) => void;
  onSelectPlaylist: (playlist: PlaylistItem) => void;
}

export const ChannelView: React.FC<ChannelViewProps> = ({
  channel,
  videos,
  playlists,
  isSubscribed,
  onBack,
  onToggleSubscribe,
  onSelectVideo,
  onPlayAll,
  onAddToQueue,
  onSelectPlaylist,
}) => {
  const [tab, setTab] = useState<'videos' | 'shorts' | 'live' | 'playlists'>('videos');
  const { settings } = useThemeSettings();
  const avatarClip = shapeClipPolygon(getShapeRadii(settings.shape), 46);

  const filteredVideos = videos.filter((v) => {
    if (tab === 'shorts') return v.kind === 'short';
    if (tab === 'live') return v.kind === 'live';
    return v.kind === 'video';
  });

  const displayVideos =
    tab === 'videos' && filteredVideos.length === 0 ? videos : filteredVideos;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-3 pb-24">
      <div className="mb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-[rgb(20,34,37)] border border-[#1b2c2e] text-[#e6f2f2] text-[0.86rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>
      </div>

      {/* Banner */}
      <div className="relative h-[130px] sm:h-[175px] rounded-[18px] overflow-hidden bg-[rgb(20,34,37)] border border-[#1b2c2e]">
        <MediaArtwork hue={channel.hue} motif={channel.motif} seed={52} />
      </div>

      {/* Avatar + Channel Meta */}
      <div className="flex flex-wrap items-center justify-between gap-4 -mt-8 px-3 mb-4 relative z-[1]">
        <div className="flex items-end gap-3.5 min-w-0">
          <div
            className="w-[76px] h-[76px] shrink-0 overflow-hidden bg-[rgb(20,34,37)] border-2 border-[#0b1214]"
            style={{ clipPath: avatarClip }}
          >
            <MediaArtwork hue={channel.hue} motif={channel.motif} seed={99} />
          </div>
          <div className="pt-8 min-w-0">
            <h1 className="font-display font-semibold text-[1.45rem] text-[#e6f2f2] leading-tight truncate">
              {channel.name}
            </h1>
            <p className="text-[0.84rem] text-[#84a0a0] tabular-nums">
              {channel.handle} · {formatCountTr(channel.subscribers)} abone
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSubscribe(channel.id)}
          aria-pressed={isSubscribed}
          className={`h-[42px] px-5 rounded-full font-display font-semibold text-[0.88rem] whitespace-nowrap cursor-pointer ${
            isSubscribed
              ? 'bg-[rgb(20,34,37)] border border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--accent)] text-[var(--accent-dark)] border border-transparent'
          }`}
        >
          {isSubscribed ? 'Abone Olundu' : 'Abone Ol'}
        </button>
      </div>

      <p className="text-[0.9rem] text-[#84a0a0] mb-4 px-1">
        {channel.description}
      </p>

      <div className="mb-4">
        <StretchTabsCanvas
          ariaLabel="Kanal sekmeleri"
          compact
          activeId={tab}
          onChange={(id) =>
            setTab(id as 'videos' | 'shorts' | 'live' | 'playlists')
          }
          tabs={[
            { id: 'videos', label: 'Videolar' },
            { id: 'shorts', label: 'Kısa' },
            { id: 'live', label: 'Canlı' },
            { id: 'playlists', label: 'Oynatma Listeleri' },
          ]}
        />
      </div>

      {/* Play All Strip (matching screenshot 08) */}
      {videos.length > 0 && tab !== 'playlists' && (
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => onPlayAll(videos, 'background')}
            className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-full bg-[rgb(20,34,37)] border border-[#1b2c2e] text-[#e6f2f2] text-[0.84rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
          >
            <Headphones className="w-4 h-4 text-[var(--accent)]" />
            <span>Arka Plan</span>
          </button>
          <button
            type="button"
            onClick={() => onPlayAll(videos, 'watch')}
            className="inline-flex items-center gap-2 h-[40px] px-4 rounded-full bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.84rem] whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Tümünü Oynat</span>
          </button>
          <button
            type="button"
            onClick={() => onPlayAll(videos, 'popup')}
            className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-full bg-[rgb(20,34,37)] border border-[#1b2c2e] text-[#e6f2f2] text-[0.84rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
          >
            <PictureInPicture2 className="w-4 h-4 text-[var(--accent)]" />
            <span>Açılır Pencere</span>
          </button>
        </div>
      )}

      {tab === 'playlists' ? (
        <div className="flex flex-col">
          {playlists.length === 0 ? (
            <p className="text-[0.9rem] text-[#84a0a0] py-6 border-t border-[#1b2c2e]">
              Bu kanal için kayıtlı oynatma listesi bulunmuyor.
            </p>
          ) : (
            playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => onSelectPlaylist(pl)}
                className="flex items-center justify-between gap-3 py-3.5 border-t border-[#1b2c2e] last:border-b bg-transparent text-left cursor-pointer hover:text-[var(--accent)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[104px] aspect-video rounded-[10px] overflow-hidden bg-[rgb(20,34,37)] border border-[#1b2c2e] shrink-0">
                    <MediaArtwork hue={pl.hue} motif={2} seed={pl.videoIds.length * 13} />
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <span className="font-display font-semibold text-[0.96rem] text-[#e6f2f2] truncate">
                      {pl.title}
                    </span>
                    <span className="text-[0.82rem] text-[#84a0a0] tabular-nums">
                      {pl.videoIds.length} video
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      ) : displayVideos.length === 0 ? (
        <p className="text-[0.9rem] text-[#84a0a0] py-6 border-t border-[#1b2c2e]">
          Bu sekmede henüz içerik yok.
        </p>
      ) : (
        <div className="flex flex-col">
          {displayVideos.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              layout="row"
              onSelect={onSelectVideo}
              onAddToQueue={onAddToQueue}
            />
          ))}
        </div>
      )}
    </div>
  );
};
