import React from 'react';
import {
  ArrowLeft,
  FastForward,
  Repeat,
  Repeat1,
  Rewind,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { VideoItem } from '../data/catalog';
import { formatDuration } from '../utils/format';
import { VideoCard } from './VideoCard';
import { LiquidSliderCanvas } from './canvas/LiquidSliderCanvas';
import { SoftPlayButtonCanvas } from './canvas/SoftPlayButtonCanvas';
import { SoftStepperCanvas } from './canvas/SoftStepperCanvas';
import { SoftSwitchCanvas } from './canvas/SoftSwitchCanvas';

interface QueueViewProps {
  queueVideos: VideoItem[];
  currentVideo?: VideoItem;
  playing: boolean;
  positionSec: number;
  speed: number;
  repeatMode: 0 | 1 | 2;
  shuffle: boolean;
  autoQueue: boolean;
  onBack: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onMoveItem: (fromIdx: number, toIdx: number) => void;
  onRemoveItem: (videoId: string) => void;
  onClearQueue: () => void;
  onChangeSpeed: (next: number) => void;
  onToggleAutoQueue: (next: boolean) => void;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onSkipDelta: (deltaSec: number) => void;
  onCycleRepeat: () => void;
  onToggleShuffle: () => void;
}

export const QueueView: React.FC<QueueViewProps> = ({
  queueVideos,
  currentVideo,
  playing,
  positionSec,
  speed,
  repeatMode,
  shuffle,
  autoQueue,
  onBack,
  onSelectVideo,
  onMoveItem,
  onRemoveItem,
  onClearQueue,
  onChangeSpeed,
  onToggleAutoQueue,
  onTogglePlay,
  onSeek,
  onPrev,
  onNext,
  onSkipDelta,
  onCycleRepeat,
  onToggleShuffle,
}) => {
  const duration = currentVideo?.durationSec ?? 0;
  const progress = duration > 0 ? positionSec / duration : 0;

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-5 pt-3 pb-24 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-[rgb(20,34,37)] border border-[#1b2c2e] text-[#e6f2f2] text-[0.86rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Geri</span>
          </button>
          <div>
            <h1 className="font-display font-semibold text-[1.35rem] text-[#e6f2f2]">
              Oynatma Kuyruğu
            </h1>
            <span className="text-[0.8rem] text-[#84a0a0] tabular-nums">
              {queueVideos.length} öğe
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="micro-label">Hız</span>
            <SoftStepperCanvas
              value={speed}
              min={0.5}
              max={2.0}
              stepAmount={0.25}
              onChange={onChangeSpeed}
              ariaLabel="Oynatma hızı"
            />
          </div>
          {queueVideos.length > 0 && (
            <button
              type="button"
              onClick={onClearQueue}
              aria-label="Kuyruğu temizle"
              title="Kuyruğu temizle"
              className="w-10 h-10 rounded-full border border-[#1b2c2e] bg-[rgb(20,34,37)] text-[#84a0a0] hover:text-[#ff9db8] flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-2.5 rounded-[14px] bg-[rgb(20,34,37)] border border-[#1b2c2e]">
        <span id="queue-auto-label" className="text-[0.9rem] font-medium text-[#e6f2f2]">
          Otomatik Sıraya Ekle
        </span>
        <SoftSwitchCanvas
          checked={autoQueue}
          onChange={onToggleAutoQueue}
          ariaLabelledBy="queue-auto-label"
          size="sm"
        />
      </div>

      {queueVideos.length === 0 ? (
        <div className="p-8 rounded-[18px] bg-[rgb(20,34,37)] border border-[#1b2c2e] text-center">
          <p className="text-[0.95rem] text-[#84a0a0]">
            Oynatma kuyruğu şu an boş. Herhangi bir videodaki ekle simgesiyle kuyruğa video ekleyebilirsin.
          </p>
        </div>
      ) : (
        <div className="flex flex-col">
          {queueVideos.map((item, idx) => (
            <VideoCard
              key={item.id}
              video={item}
              layout="row"
              isCurrent={currentVideo?.id === item.id}
              onSelect={onSelectVideo}
              queueControls={{
                canMoveUp: idx > 0,
                canMoveDown: idx < queueVideos.length - 1,
                onMoveUp: () => onMoveItem(idx, idx - 1),
                onMoveDown: () => onMoveItem(idx, idx + 1),
                onRemove: () => onRemoveItem(item.id),
              }}
            />
          ))}
        </div>
      )}

      {/* Transport Deck (matching screenshot 03) */}
      {currentVideo && (
        <section
          aria-label="Oynatma kontrolleri"
          className="p-4 rounded-[18px] bg-[rgb(20,34,37)] border border-[#1b2c2e] flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display font-semibold text-[1rem] text-[#e6f2f2] truncate">
                {currentVideo.title}
              </p>
              <p className="text-[0.82rem] text-[#84a0a0] truncate">
                {currentVideo.channelName}
              </p>
            </div>
            <span className="text-[0.82rem] text-[#84a0a0] tabular-nums shrink-0">
              {formatDuration(positionSec)} / {formatDuration(duration)}
            </span>
          </div>

          <LiquidSliderCanvas
            value={progress}
            live={playing}
            heightClass="h-[36px]"
            ariaLabel="Kuyruk ilerleme çubuğu"
            onChange={(v) => onSeek(v * duration)}
          />

          <div className="flex items-center justify-between sm:justify-center gap-1 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label="Tekrarlama modu"
              aria-pressed={repeatMode !== 0}
              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                repeatMode !== 0
                  ? 'text-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                  : 'text-[#84a0a0] hover:text-[#e6f2f2]'
              }`}
            >
              {repeatMode === 2 ? (
                <Repeat1 className="w-5 h-5" />
              ) : (
                <Repeat className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Önceki video"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onSkipDelta(-10)}
              aria-label="10 saniye geri sar"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
            >
              <Rewind className="w-5 h-5" />
            </button>

            <SoftPlayButtonCanvas
              playing={playing}
              onClick={onTogglePlay}
              size="md"
              ariaLabel={playing ? 'Duraklat' : 'Oynat'}
            />

            <button
              type="button"
              onClick={() => onSkipDelta(10)}
              aria-label="10 saniye ileri sar"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
            >
              <FastForward className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Sonraki video"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#e6f2f2] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Karıştır"
              aria-pressed={shuffle}
              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                shuffle
                  ? 'text-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                  : 'text-[#84a0a0] hover:text-[#e6f2f2]'
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
