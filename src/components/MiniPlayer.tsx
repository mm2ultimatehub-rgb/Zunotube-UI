import React from 'react';
import { ListVideo, X } from 'lucide-react';
import type { VideoItem } from '../data/catalog';
import { formatDuration } from '../utils/format';
import { MediaArtwork } from './MediaArtwork';
import { SoftPlayButtonCanvas } from './canvas/SoftPlayButtonCanvas';

interface MiniPlayerProps {
  video: VideoItem;
  playing: boolean;
  positionSec: number;
  backgroundMode: boolean;
  onTogglePlay: () => void;
  onOpenWatch: () => void;
  onOpenQueue: () => void;
  onClose: () => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  video,
  playing,
  positionSec,
  backgroundMode,
  onTogglePlay,
  onOpenWatch,
  onOpenQueue,
  onClose,
}) => {
  const ratio =
    video.durationSec > 0
      ? Math.min(1, Math.max(0, positionSec / video.durationSec))
      : 0;

  return (
    <div
      role="region"
      aria-label="Alt mini oynatıcı"
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#0e181a] border-t border-[#382126] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="h-[3px] w-full bg-[#382126]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-150"
          style={{ width: `${Math.round(ratio * 100)}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-3 h-[56px] flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onOpenWatch}
          aria-label={`${video.title} izleme ekranını aç`}
          className="flex items-center gap-2.5 min-w-0 flex-1 bg-transparent border-0 p-0 text-left cursor-pointer"
        >
          <div className="w-[70px] h-[40px] rounded-[8px] overflow-hidden shrink-0 bg-[rgb(37,20,24)] border border-[#382126]">
            <MediaArtwork
              hue={video.hue}
              motif={video.motif}
              seed={video.durationSec}
              playing={playing}
              progress={ratio}
              animated
            />
          </div>
          <div className="min-w-0 flex flex-col">
            <span className="font-display font-semibold text-[0.88rem] text-[#f4eeee] truncate">
              {video.title}
            </span>
            <span className="text-[0.76rem] text-[#aa999e] truncate tabular-nums">
              {backgroundMode ? 'Arka plan · ' : ''}
              {video.channelName} · {formatDuration(positionSec)} /{' '}
              {formatDuration(video.durationSec)}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <SoftPlayButtonCanvas
            playing={playing}
            onClick={onTogglePlay}
            size="sm"
            ariaLabel={playing ? 'Duraklat' : 'Oynat'}
          />
          <button
            type="button"
            onClick={onOpenQueue}
            aria-label="Oynatma kuyruğunu aç"
            title="Oynatma Kuyruğu"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
          >
            <ListVideo className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Mini oynatıcıyı kapat"
            title="Kapat"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
