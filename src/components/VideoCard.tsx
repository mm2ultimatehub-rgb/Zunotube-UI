import React from 'react';
import { ArrowDown, ArrowUp, ListPlus, Trash2 } from 'lucide-react';
import type { VideoItem } from '../data/catalog';
import { formatCountTr, formatDuration } from '../utils/format';
import { MediaArtwork } from './MediaArtwork';

interface VideoCardProps {
  video: VideoItem;
  layout?: 'row' | 'grid';
  isCurrent?: boolean;
  onSelect: (video: VideoItem) => void;
  onChannelClick?: (channelId: string) => void;
  onAddToQueue?: (video: VideoItem) => void;
  queueControls?: {
    canMoveUp: boolean;
    canMoveDown: boolean;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onRemove: () => void;
  };
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  layout = 'row',
  isCurrent = false,
  onSelect,
  onChannelClick,
  onAddToQueue,
  queueControls,
}) => {
  const watched = video.watchedRatio ?? 0;

  if (layout === 'grid') {
    return (
      <article className="flex flex-col gap-2.5 group">
        <button
          type="button"
          onClick={() => onSelect(video)}
          aria-label={`${video.title} oynat`}
          className="relative w-full aspect-video rounded-[14px] overflow-hidden bg-[rgb(37,20,24)] border border-[#382126] cursor-pointer text-left p-0"
        >
          <MediaArtwork
            hue={video.hue}
            motif={video.motif}
            seed={video.durationSec}
          />
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[6px] bg-[rgba(11,18,20,0.88)] text-[#f4eeee] text-[0.75rem] font-medium tabular-nums">
            {formatDuration(video.durationSec)}
          </span>
          {watched > 0 && (
            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[rgba(255,255,255,0.16)]">
              <span
                className="block h-full bg-[var(--accent)]"
                style={{ width: `${Math.round(watched * 100)}%` }}
              />
            </span>
          )}
        </button>

        <div className="flex flex-col gap-1 min-w-0">
          <button
            type="button"
            onClick={() => onSelect(video)}
            className={`text-left bg-transparent border-0 p-0 cursor-pointer font-display font-semibold text-[0.95rem] leading-snug line-clamp-2 ${
              isCurrent
                ? 'text-[var(--accent)]'
                : 'text-[#f4eeee] group-hover:text-[var(--accent)]'
            }`}
          >
            {video.title}
          </button>
          <div className="flex flex-wrap items-center gap-x-1.5 text-[0.82rem] text-[#aa999e]">
            {onChannelClick ? (
              <button
                type="button"
                onClick={() => onChannelClick(video.channelId)}
                className="bg-transparent border-0 p-0 text-[#aa999e] hover:text-[#f4eeee] cursor-pointer text-left"
              >
                {video.channelName}
              </button>
            ) : (
              <span>{video.channelName}</span>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatCountTr(video.views)} görüntüleme
            </span>
            <span aria-hidden="true">·</span>
            <span>{video.publishedAgo}</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div
      className={`flex items-start gap-3 py-3 border-t border-[#382126] last:border-b ${
        isCurrent ? 'bg-[rgba(var(--accent-rgb),0.06)] -mx-2 px-2 rounded-[12px]' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(video)}
        aria-label={`${video.title} oynat`}
        className="relative w-[136px] sm:w-[152px] shrink-0 aspect-video rounded-[12px] overflow-hidden bg-[rgb(37,20,24)] border border-[#382126] p-0 cursor-pointer"
      >
        <MediaArtwork
          hue={video.hue}
          motif={video.motif}
          seed={video.durationSec}
        />
        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[5px] bg-[rgba(11,18,20,0.88)] text-[#f4eeee] text-[0.72rem] font-medium tabular-nums">
          {formatDuration(video.durationSec)}
        </span>
        {watched > 0 && (
          <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[rgba(255,255,255,0.16)]">
            <span
              className="block h-full bg-[var(--accent)]"
              style={{ width: `${Math.round(watched * 100)}%` }}
            />
          </span>
        )}
      </button>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => onSelect(video)}
          className={`text-left bg-transparent border-0 p-0 cursor-pointer font-display font-medium text-[0.96rem] leading-snug line-clamp-2 ${
            isCurrent ? 'text-[var(--accent)]' : 'text-[#f4eeee]'
          }`}
        >
          {video.title}
        </button>

        <div className="flex flex-wrap items-center gap-x-1.5 text-[0.82rem] text-[#aa999e]">
          {onChannelClick ? (
            <button
              type="button"
              onClick={() => onChannelClick(video.channelId)}
              className="bg-transparent border-0 p-0 text-[#aa999e] hover:text-[#f4eeee] cursor-pointer"
            >
              {video.channelName}
            </button>
          ) : (
            <span>{video.channelName}</span>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {formatCountTr(video.views)} görüntüleme
          </span>
          <span aria-hidden="true">·</span>
          <span>{video.publishedAgo}</span>
        </div>
      </div>

      {onAddToQueue && !queueControls && (
        <button
          type="button"
          onClick={() => onAddToQueue(video)}
          aria-label={`${video.title} sıraya ekle`}
          title="Sıraya ekle"
          className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[var(--accent)] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
        >
          <ListPlus className="w-4 h-4" />
        </button>
      )}

      {queueControls && (
        <div className="shrink-0 flex items-center gap-1">
          <button
            type="button"
            disabled={!queueControls.canMoveUp}
            onClick={queueControls.onMoveUp}
            aria-label={`${video.title} yukarı taşı`}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] disabled:opacity-25 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!queueControls.canMoveDown}
            onClick={queueControls.onMoveDown}
            aria-label={`${video.title} aşağı taşı`}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] disabled:opacity-25 cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={queueControls.onRemove}
            aria-label={`${video.title} sıradan çıkar`}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#ff727b] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
