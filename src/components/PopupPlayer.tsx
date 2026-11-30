import React, { useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { VideoItem } from '../data/catalog';
import { formatDuration } from '../utils/format';
import { MediaArtwork } from './MediaArtwork';
import { LiquidSliderCanvas } from './canvas/LiquidSliderCanvas';
import { SoftPlayButtonCanvas } from './canvas/SoftPlayButtonCanvas';

interface PopupPlayerProps {
  video: VideoItem;
  playing: boolean;
  positionSec: number;
  speed: number;
  quality: string;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onExpand: () => void;
  onClose: () => void;
}

export const PopupPlayer: React.FC<PopupPlayerProps> = ({
  video,
  playing,
  positionSec,
  speed,
  quality,
  onTogglePlay,
  onSeek,
  onExpand,
  onClose,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const progress = video.durationSec > 0 ? positionSec / video.durationSec : 0;

  return (
    <div
      role="region"
      aria-label="Açılır video penceresi"
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px)`,
      }}
      className="fixed bottom-24 right-4 z-40 w-[min(calc(100vw-32px),330px)] rounded-[18px] overflow-hidden bg-[#0e181a] border border-[rgba(255,255,255,0.16)] shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
    >
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            origX: offset.x,
            origY: offset.y,
          };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          setOffset({
            x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
            y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
          });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        className="flex items-center justify-between px-3 py-2 bg-[rgb(20,34,37)] border-b border-[#1b2c2e] cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2 text-[0.78rem] text-[#e6f2f2] font-medium tabular-nums">
          <span>{quality}</span>
          <span aria-hidden="true">·</span>
          <span>{speed.toFixed(2).replace('.', ',')}x</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onExpand}
            aria-label="Tam izleme ekranına dön"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#84a0a0] hover:text-[#e6f2f2] cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Açılır pencereyi kapat"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#84a0a0] hover:text-[#e6f2f2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative aspect-video bg-[#0b1214]">
        <MediaArtwork
          hue={video.hue}
          motif={video.motif}
          seed={video.durationSec}
          playing={playing}
          progress={progress}
          animated
        />
        <div className="absolute inset-0 flex items-center justify-center bg-[rgba(11,18,20,0.22)]">
          <SoftPlayButtonCanvas
            playing={playing}
            onClick={onTogglePlay}
            size="sm"
            ariaLabel={playing ? 'Açılır oynatıcıyı duraklat' : 'Açılır oynatıcıyı oynat'}
          />
        </div>
      </div>

      <div className="p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.86rem] font-display font-semibold text-[#e6f2f2] truncate">
            {video.title}
          </span>
          <span className="text-[0.75rem] text-[#84a0a0] tabular-nums shrink-0">
            {formatDuration(positionSec)} / {formatDuration(video.durationSec)}
          </span>
        </div>
        <LiquidSliderCanvas
          value={progress}
          live={playing}
          heightClass="h-[28px]"
          ariaLabel="Açılır pencere ilerleme çubuğu"
          onChange={(v) => onSeek(v * video.durationSec)}
        />
      </div>
    </div>
  );
};
