import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { ChannelItem, PlaylistItem } from '../data/catalog';
import { SoftSelectionCanvas } from './canvas/SoftSelectionCanvas';

interface AddToPlaylistModalProps {
  open: boolean;
  videoTitle: string;
  videoId: string;
  playlists: PlaylistItem[];
  onToggleVideoInPlaylist: (playlistId: string, videoId: string) => void;
  onCreatePlaylist: (title: string, initialVideoId: string) => void;
  onClose: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  open,
  videoTitle,
  videoId,
  playlists,
  onToggleVideoInPlaylist,
  onCreatePlaylist,
  onClose,
}) => {
  const [newTitle, setNewTitle] = useState('');

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onCreatePlaylist(trimmed, videoId);
    setNewTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-label="Oynatma listesine ekle"
        className="relative z-10 w-full max-w-[400px] rounded-[18px] bg-[rgba(14,24,26,0.96)] border border-[rgba(255,255,255,0.14)] shadow-[0_20px_55px_rgba(0,0,0,0.65)] p-5 flex flex-col gap-4 animate-soft-in"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="micro-label">Listeye ekle</span>
            <h2 className="font-display font-semibold text-[1.05rem] text-[#f4eeee] truncate mt-0.5">
              {videoTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[240px] overflow-y-auto flex flex-col">
          {playlists.map((pl) => {
            const checked = pl.videoIds.includes(videoId);
            return (
              <SoftSelectionCanvas
                key={pl.id}
                kind="checkbox"
                checked={checked}
                label={pl.title}
                description={`${pl.videoIds.length} video`}
                onChange={() => onToggleVideoInPlaylist(pl.id, videoId)}
              />
            );
          })}
        </div>

        <form onSubmit={handleCreate} className="flex items-center gap-2 pt-2 border-t border-[#382126]">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Yeni liste adı..."
            aria-label="Yeni oynatma listesi adı"
            className="flex-1 h-[42px] px-3 rounded-[10px] bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] placeholder-[#aa999e] text-[0.88rem]"
          />
          <button
            type="submit"
            className="h-[42px] px-4 rounded-[10px] bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.85rem] whitespace-nowrap cursor-pointer"
          >
            Oluştur
          </button>
        </form>
      </div>
    </div>
  );
};

interface CreateGroupModalProps {
  open: boolean;
  channels: ChannelItem[];
  onCreateGroup: (name: string, channelIds: string[]) => void;
  onClose: () => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  open,
  channels,
  onCreateGroup,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!open) return null;

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreateGroup(trimmed, selectedIds);
    setName('');
    setSelectedIds([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-label="Yeni kanal grubu oluştur"
        className="relative z-10 w-full max-w-[400px] rounded-[18px] bg-[rgba(14,24,26,0.96)] border border-[rgba(255,255,255,0.14)] shadow-[0_20px_55px_rgba(0,0,0,0.65)] p-5 flex flex-col gap-4 animate-soft-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="micro-label">Abonelikler</span>
            <h2 className="font-display font-semibold text-[1.1rem] text-[#f4eeee]">
              Yeni Kanal Grubu
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Grup adı (ör. Tasarım)"
          aria-label="Grup adı"
          className="h-[44px] px-3.5 rounded-[12px] bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] placeholder-[#aa999e] text-[0.9rem]"
        />

        <div className="max-h-[220px] overflow-y-auto flex flex-col">
          {channels.map((ch) => (
            <SoftSelectionCanvas
              key={ch.id}
              kind="checkbox"
              checked={selectedIds.includes(ch.id)}
              label={ch.name}
              description={ch.handle}
              onChange={() => toggleId(ch.id)}
            />
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#382126]">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-4 rounded-full bg-transparent border border-[#382126] text-[#aa999e] hover:text-[#f4eeee] text-[0.85rem] cursor-pointer"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-[40px] px-5 rounded-full bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.85rem] disabled:opacity-40 cursor-pointer"
          >
            Kaydet
          </button>
        </div>
      </form>
    </div>
  );
};

interface QualityModalProps {
  open: boolean;
  quality: string;
  speed: number;
  onChangeQuality: (q: string) => void;
  onChangeSpeed: (s: number) => void;
  onClose: () => void;
}

const QUALITY_OPTIONS = [
  { id: '1080p', label: '1080p Full HD', desc: 'Yüksek netlik · 60 kare' },
  { id: '720p', label: '720p HD', desc: 'Dengeli akış' },
  { id: '480p', label: '480p Veri Tasarrufu', desc: 'Düşük bant genişliği' },
  { id: 'Ses', label: 'Yalnızca Ses', desc: 'Opus 128 kbps' },
];

const SPEED_OPTIONS = [0.75, 1.0, 1.26, 1.5, 2.0];

export const QualityModal: React.FC<QualityModalProps> = ({
  open,
  quality,
  speed,
  onChangeQuality,
  onChangeSpeed,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-label="Kalite ve oynatma hızı"
        className="relative z-10 w-full max-w-[380px] rounded-[18px] bg-[rgba(14,24,26,0.96)] border border-[rgba(255,255,255,0.14)] shadow-[0_20px_55px_rgba(0,0,0,0.65)] p-5 flex flex-col gap-4 animate-soft-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="micro-label">Oynatıcı</span>
            <h2 className="font-display font-semibold text-[1.08rem] text-[#f4eeee]">
              Kalite ve Hız
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#aa999e] hover:text-[#f4eeee] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col">
          {QUALITY_OPTIONS.map((opt) => (
            <SoftSelectionCanvas
              key={opt.id}
              kind="radio"
              checked={quality === opt.id}
              label={opt.label}
              description={opt.desc}
              onChange={() => onChangeQuality(opt.id)}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-[#382126]">
          <span className="micro-label">Oynatma hızı</span>
          <div className="flex flex-wrap gap-2">
            {SPEED_OPTIONS.map((sp) => {
              const active = Math.abs(speed - sp) < 0.02;
              return (
                <button
                  key={sp}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeSpeed(sp)}
                  className={`h-[34px] px-3 rounded-full border text-[0.83rem] tabular-nums cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-dark)] border-transparent font-semibold'
                      : 'bg-[rgb(37,20,24)] text-[#f4eeee] border-[#382126]'
                  }`}
                >
                  {sp === 1 ? '1x' : `${sp.toFixed(2).replace('.', ',')}x`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
