import React from 'react';
import { ArrowLeft, Headphones, PictureInPicture2, Play } from 'lucide-react';
import type { PlaylistItem, VideoItem } from '../data/catalog';
import { MediaArtwork } from './MediaArtwork';
import { VideoCard } from './VideoCard';

interface PlaylistViewProps {
  playlist: PlaylistItem;
  videos: VideoItem[];
  onBack: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onOpenChannel: (channelId: string) => void;
  onAddToQueue: (video: VideoItem) => void;
  onPlayAll: (videos: VideoItem[], mode: 'watch' | 'background' | 'popup') => void;
}

export const PlaylistView: React.FC<PlaylistViewProps> = ({
  playlist,
  videos,
  onBack,
  onSelectVideo,
  onOpenChannel,
  onAddToQueue,
  onPlayAll,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 pt-3 pb-24">
      <div className="mb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.86rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>
      </div>

      <div className="p-4 rounded-[18px] bg-[rgb(37,20,24)] border border-[#382126] flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
        <div className="w-full sm:w-[190px] aspect-video rounded-[12px] overflow-hidden border border-[#382126] shrink-0">
          <MediaArtwork hue={playlist.hue} motif={1} seed={playlist.videoIds.length * 9} />
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <span className="micro-label">Oynatma listesi</span>
          <h1 className="font-display font-semibold text-[1.4rem] text-[#f4eeee] leading-tight">
            {playlist.title}
          </h1>
          <span className="text-[0.85rem] text-[#aa999e] tabular-nums">
            {playlist.author} · {videos.length} video
          </span>

          {videos.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onPlayAll(videos, 'background')}
                className="inline-flex items-center gap-2 h-[38px] px-3.5 rounded-full bg-[#100b0d] border border-[#382126] text-[#f4eeee] text-[0.83rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
              >
                <Headphones className="w-4 h-4 text-[var(--accent)]" />
                <span>Arka Plan</span>
              </button>
              <button
                type="button"
                onClick={() => onPlayAll(videos, 'watch')}
                className="inline-flex items-center gap-2 h-[38px] px-4 rounded-full bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.83rem] whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Tümünü Oynat</span>
              </button>
              <button
                type="button"
                onClick={() => onPlayAll(videos, 'popup')}
                className="inline-flex items-center gap-2 h-[38px] px-3.5 rounded-full bg-[#100b0d] border border-[#382126] text-[#f4eeee] text-[0.83rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
              >
                <PictureInPicture2 className="w-4 h-4 text-[var(--accent)]" />
                <span>Açılır Pencere</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {videos.length === 0 ? (
        <p className="text-[0.9rem] text-[#aa999e] py-6 border-t border-[#382126]">
          Bu oynatma listesinde henüz video yok.
        </p>
      ) : (
        <div className="flex flex-col">
          {videos.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              layout="row"
              onSelect={onSelectVideo}
              onChannelClick={onOpenChannel}
              onAddToQueue={onAddToQueue}
            />
          ))}
        </div>
      )}
    </div>
  );
};
