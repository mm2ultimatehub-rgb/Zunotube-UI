import React, { useState } from 'react';
import {
  ArrowLeft,
  Headphones,
  ListPlus,
  PictureInPicture2,
  Send,
  Share2,
  SlidersHorizontal,
  ThumbsUp,
} from 'lucide-react';
import type { ChannelItem, CommentItem, VideoItem } from '../data/catalog';
import { formatCountTr, formatDuration } from '../utils/format';
import { shapeClipPolygon, getShapeRadii } from '../utils/shapes';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { MediaArtwork } from './MediaArtwork';
import { VideoCard } from './VideoCard';
import { LiquidSliderCanvas } from './canvas/LiquidSliderCanvas';
import { LoadingButtonCanvas } from './canvas/LoadingButtonCanvas';
import { SoftPlayButtonCanvas } from './canvas/SoftPlayButtonCanvas';
import { SoftSwitchCanvas } from './canvas/SoftSwitchCanvas';
import { StretchTabsCanvas } from './canvas/StretchTabsCanvas';

interface WatchViewProps {
  video: VideoItem;
  channel?: ChannelItem;
  playing: boolean;
  positionSec: number;
  speed: number;
  quality: string;
  autoQueue: boolean;
  isSubscribed: boolean;
  isLiked: boolean;
  isDownloaded: boolean;
  queueVideos: VideoItem[];
  relatedVideos: VideoItem[];
  comments: CommentItem[];
  onBack: () => void;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onOpenQuality: () => void;
  onToggleAutoQueue: (next: boolean) => void;
  onToggleSubscribe: (channelId: string) => void;
  onToggleLike: (videoId: string) => void;
  onAddToPlaylist: (video: VideoItem) => void;
  onBackgroundPlay: () => void;
  onPopupPlay: () => void;
  onCompleteDownload: (videoId: string) => void;
  onSelectVideo: (video: VideoItem) => void;
  onAddToQueue: (video: VideoItem) => void;
  onOpenChannel: (channelId: string) => void;
  onOpenQueue: () => void;
  onAddComment: (videoId: string, text: string) => void;
}

export const WatchView: React.FC<WatchViewProps> = ({
  video,
  channel,
  playing,
  positionSec,
  speed,
  quality,
  autoQueue,
  isSubscribed,
  isLiked,
  isDownloaded,
  queueVideos,
  relatedVideos,
  comments,
  onBack,
  onTogglePlay,
  onSeek,
  onOpenQuality,
  onToggleAutoQueue,
  onToggleSubscribe,
  onToggleLike,
  onAddToPlaylist,
  onBackgroundPlay,
  onPopupPlay,
  onCompleteDownload,
  onSelectVideo,
  onAddToQueue,
  onOpenChannel,
  onOpenQueue,
  onAddComment,
}) => {
  const [activeTab, setActiveTab] = useState<'comments' | 'related' | 'description'>(
    'comments'
  );
  const [commentDraft, setCommentDraft] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const { settings } = useThemeSettings();

  const progress = video.durationSec > 0 ? positionSec / video.durationSec : 0;
  const avatarClip = shapeClipPolygon(getShapeRadii(settings.shape), 46);

  const handleTimestampClick = (timeStr: string) => {
    const parts = timeStr.split(':').map((n) => parseInt(n, 10));
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      onSeek(parts[0] * 60 + parts[1]);
    }
  };

  const renderDescription = (text: string) => {
    return text.split('\n').map((line, i) => {
      const match = line.match(/^(\d{1,2}:\d{2})\s+(.*)$/);
      if (match) {
        return (
          <div key={i} className="flex items-center gap-2 py-0.5">
            <button
              type="button"
              onClick={() => handleTimestampClick(match[1])}
              className="px-2 py-0.5 rounded-[6px] bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)] font-display font-medium text-[0.84rem] tabular-nums cursor-pointer"
            >
              {match[1]}
            </button>
            <span className="text-[0.9rem] text-[#f4eeee]">{match[2]}</span>
          </div>
        );
      }
      return (
        <p key={i} className="text-[0.9rem] text-[#f4eeee]/90 leading-relaxed min-h-[1rem]">
          {line}
        </p>
      );
    });
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;
    onAddComment(video.id, trimmed);
    setCommentDraft('');
  };

  const handleShare = () => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
    } catch {
      // ignore
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 pt-3 pb-24">
      <div className="flex items-center justify-between gap-3 mb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.86rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>

        <div className="flex items-center gap-2 text-[0.8rem] text-[#aa999e] tabular-nums">
          <span>{quality}</span>
          <span aria-hidden="true">·</span>
          <span>{speed.toFixed(2).replace('.', ',')}x</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-6 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          {/* Player Stage */}
          <div className="rounded-[18px] overflow-hidden bg-[rgb(37,20,24)] border border-[#382126]">
            <div className="relative aspect-video bg-[#100b0d]">
              <MediaArtwork
                hue={video.hue}
                motif={video.motif}
                seed={video.durationSec}
                playing={playing}
                progress={progress}
                animated
              />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-[rgba(11,18,20,0.82)] border border-[rgba(255,255,255,0.12)] text-[0.76rem] text-[#f4eeee] tabular-nums">
                  {quality} · {speed.toFixed(2).replace('.', ',')}x · Altyazı yok
                </span>
                <button
                  type="button"
                  onClick={onOpenQuality}
                  aria-label="Kalite ve hız ayarları"
                  className="pointer-events-auto w-9 h-9 rounded-full bg-[rgba(11,18,20,0.82)] border border-[rgba(255,255,255,0.14)] text-[#f4eeee] flex items-center justify-center cursor-pointer hover:border-[var(--accent)]"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="absolute inset-0 flex items-center justify-center bg-[rgba(11,18,20,0.22)]">
                <SoftPlayButtonCanvas
                  playing={playing}
                  onClick={onTogglePlay}
                  size="lg"
                  ariaLabel={playing ? 'Videoyu duraklat' : 'Videoyu oynat'}
                />
              </div>
            </div>

            <div className="px-4 py-3 flex items-center gap-3 bg-[rgb(37,20,24)] border-t border-[#382126]">
              <span className="text-[0.8rem] font-display font-medium text-[#f4eeee] tabular-nums shrink-0">
                {formatDuration(positionSec)}
              </span>
              <div className="flex-1 min-w-0">
                <LiquidSliderCanvas
                  value={progress}
                  live={playing}
                  heightClass="h-[34px]"
                  ariaLabel="Video ilerleme çubuğu"
                  onChange={(v) => onSeek(v * video.durationSec)}
                />
              </div>
              <span className="text-[0.8rem] font-display font-medium text-[#aa999e] tabular-nums shrink-0">
                {formatDuration(video.durationSec)}
              </span>
            </div>
          </div>

          {/* Title & Metadata */}
          <div className="flex flex-col gap-2">
            <h1 className="font-display font-semibold text-[1.35rem] sm:text-[1.55rem] leading-tight text-[#f4eeee]">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[0.86rem] text-[#aa999e]">
              <span className="tabular-nums">
                {formatCountTr(video.views)} görüntüleme · {video.publishedAgo}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleLike(video.id)}
                  aria-pressed={isLiked}
                  className={`inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full border text-[0.84rem] whitespace-nowrap cursor-pointer ${
                    isLiked
                      ? 'bg-[rgba(var(--accent-rgb),0.16)] border-[var(--accent)] text-[var(--accent)]'
                      : 'bg-[rgb(37,20,24)] border-[#382126] text-[#f4eeee]'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span className="tabular-nums">
                    {formatCountTr(video.likes + (isLiked ? 1 : 0))}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.84rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedNotice ? 'Kopyalandı' : 'Paylaş'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Strip (matches NewPipe 05/09) */}
          <div className="flex flex-wrap items-center gap-2.5 py-3 border-y border-[#382126]">
            <button
              type="button"
              onClick={() => onAddToPlaylist(video)}
              className="inline-flex items-center gap-2 h-[42px] px-3.5 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.85rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
            >
              <ListPlus className="w-4 h-4 text-[var(--accent)]" />
              <span>Listeye Ekle</span>
            </button>
            <button
              type="button"
              onClick={onBackgroundPlay}
              className="inline-flex items-center gap-2 h-[42px] px-3.5 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.85rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
            >
              <Headphones className="w-4 h-4 text-[var(--accent)]" />
              <span>Arka Plan</span>
            </button>
            <button
              type="button"
              onClick={onPopupPlay}
              className="inline-flex items-center gap-2 h-[42px] px-3.5 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] text-[0.85rem] whitespace-nowrap cursor-pointer hover:border-[var(--accent)]"
            >
              <PictureInPicture2 className="w-4 h-4 text-[var(--accent)]" />
              <span>Açılır Pencere</span>
            </button>
            <LoadingButtonCanvas
              label="İndir"
              doneLabel="İndirildi"
              isDone={isDownloaded}
              onComplete={() => onCompleteDownload(video.id)}
              ariaLabel={isDownloaded ? 'Video indirildi' : 'Videoyu indir'}
              durationSec={1.6}
              widthClass="w-[118px]"
              heightClass="h-[44px]"
            />
          </div>

          {/* Channel Row */}
          <div className="flex items-center justify-between gap-3 py-1">
            <button
              type="button"
              onClick={() => onOpenChannel(video.channelId)}
              className="flex items-center gap-3 min-w-0 bg-transparent border-0 p-0 text-left cursor-pointer group"
            >
              <div
                className="w-12 h-12 shrink-0 overflow-hidden bg-[rgb(37,20,24)]"
                style={{ clipPath: avatarClip }}
              >
                <MediaArtwork
                  hue={channel?.hue ?? video.hue}
                  motif={channel?.motif ?? video.motif}
                  seed={21}
                />
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="font-display font-semibold text-[1rem] text-[#f4eeee] group-hover:text-[var(--accent)] truncate">
                  {video.channelName}
                </span>
                <span className="text-[0.82rem] text-[#aa999e] tabular-nums">
                  {formatCountTr(channel?.subscribers ?? 120000)} abone
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleSubscribe(video.channelId)}
              aria-pressed={isSubscribed}
              className={`h-[40px] px-4 rounded-full font-display font-semibold text-[0.85rem] whitespace-nowrap cursor-pointer transition-colors ${
                isSubscribed
                  ? 'bg-[rgb(37,20,24)] border border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--accent)] text-[var(--accent-dark)] border border-transparent'
              }`}
            >
              {isSubscribed ? 'Abone Olundu' : 'Abone Ol'}
            </button>
          </div>

          {/* Tabs: Yorumlar / İlgili / Açıklama */}
          <StretchTabsCanvas
            ariaLabel="Video detay sekmeleri"
            compact
            activeId={activeTab}
            onChange={(id) =>
              setActiveTab(id as 'comments' | 'related' | 'description')
            }
            tabs={[
              { id: 'comments', label: `Yorumlar (${comments.length})` },
              { id: 'related', label: 'İlgili' },
              { id: 'description', label: 'Açıklama' },
            ]}
          />

          {activeTab === 'comments' && (
            <div className="flex flex-col gap-3">
              <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Yorum yaz..."
                  aria-label="Yorum yaz"
                  className="flex-1 h-[44px] px-3.5 rounded-[12px] bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] placeholder-[#aa999e] text-[0.9rem]"
                />
                <button
                  type="submit"
                  aria-label="Yorumu gönder"
                  className="h-[44px] px-4 rounded-[12px] bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.86rem] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Gönder</span>
                </button>
              </form>

              {comments.length === 0 ? (
                <p className="text-[0.9rem] text-[#aa999e] py-4 border-t border-[#382126]">
                  Henüz yorum yok. İlk yorumu sen yaz.
                </p>
              ) : (
                <div className="flex flex-col">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="py-3 border-t border-[#382126] flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[0.8rem] text-[#aa999e]">
                        <span className="font-medium text-[#f4eeee]">
                          {c.author}
                          {c.pinned ? ' · Sabitlenmiş' : ''}
                        </span>
                        <span>{c.timeAgo}</span>
                      </div>
                      <p className="text-[0.9rem] text-[#f4eeee]/95 leading-relaxed">
                        {c.text}
                      </p>
                      <span className="text-[0.78rem] text-[#aa999e] tabular-nums">
                        {formatCountTr(c.likes)} beğeni
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'related' && (
            <div className="flex flex-col">
              {relatedVideos.map((rv) => (
                <VideoCard
                  key={rv.id}
                  video={rv}
                  layout="row"
                  onSelect={onSelectVideo}
                  onChannelClick={onOpenChannel}
                  onAddToQueue={onAddToQueue}
                />
              ))}
            </div>
          )}

          {activeTab === 'description' && (
            <div className="p-4 rounded-[16px] bg-[rgb(37,20,24)] border border-[#382126] flex flex-col gap-2">
              <span className="micro-label">
                Yayın tarihi · {video.publishedDate}
              </span>
              {renderDescription(video.description)}
            </div>
          )}
        </div>

        {/* Right Column on Desktop (or below on mobile): Sıradaki + Otomatik Sıraya Ekle */}
        <aside className="flex flex-col gap-3 rounded-[18px] p-4 bg-[rgb(37,20,24)] border border-[#382126]">
          <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#382126]">
            <div className="flex flex-col">
              <span className="font-display font-semibold text-[1.05rem] text-[#f4eeee]">
                Sıradaki
              </span>
              <span className="text-[0.78rem] text-[#aa999e]" id="auto-queue-label">
                Otomatik Sıraya Ekle
              </span>
            </div>
            <SoftSwitchCanvas
              checked={autoQueue}
              onChange={onToggleAutoQueue}
              ariaLabelledBy="auto-queue-label"
              size="sm"
            />
          </div>

          <div className="flex flex-col">
            {queueVideos.slice(0, 5).map((qv) => (
              <VideoCard
                key={qv.id}
                video={qv}
                layout="row"
                isCurrent={qv.id === video.id}
                onSelect={onSelectVideo}
                onChannelClick={onOpenChannel}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenQueue}
            className="w-full h-[42px] rounded-full border border-[#382126] bg-[#100b0d] text-[#f4eeee] hover:border-[var(--accent)] hover:text-[var(--accent)] font-display font-medium text-[0.86rem] whitespace-nowrap cursor-pointer"
          >
            Tüm Kuyruğu Aç ({queueVideos.length})
          </button>
        </aside>
      </div>
    </div>
  );
};
