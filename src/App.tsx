import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
  List,
  ListVideo,
  Menu,
  RefreshCw,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { ThemeSettingsProvider } from './context/ThemeSettingsContext';
import {
  INITIAL_CHANNELS,
  INITIAL_GROUPS,
  INITIAL_PLAYLISTS,
  INITIAL_VIDEOS,
  SERVICES,
  type ChannelGroup,
  type CommentItem,
  type PlaylistItem,
  type ServiceId,
  type VideoItem,
} from './data/catalog';
import { filterVideos, getNextQueueIndex } from './utils/format';
import { ChannelView } from './components/ChannelView';
import { MediaArtwork } from './components/MediaArtwork';
import { MiniPlayer } from './components/MiniPlayer';
import {
  AddToPlaylistModal,
  CreateGroupModal,
  QualityModal,
} from './components/Modals';
import {
  NavigationDrawer,
  type NavDestination,
} from './components/NavigationDrawer';
import { PlaylistView } from './components/PlaylistView';
import { PopupPlayer } from './components/PopupPlayer';
import { QueueView } from './components/QueueView';
import { SettingsPanel } from './components/SettingsPanel';
import { SubscriptionsView } from './components/SubscriptionsView';
import { VideoCard } from './components/VideoCard';
import { WatchView } from './components/WatchView';
import { SoftLoaderCanvas } from './components/canvas/SoftLoaderCanvas';
import { StretchTabsCanvas } from './components/canvas/StretchTabsCanvas';

type ScreenState =
  | { type: 'feed'; dest: NavDestination }
  | { type: 'watch'; videoId: string }
  | { type: 'channel'; channelId: string }
  | { type: 'playlist'; playlistId: string }
  | { type: 'queue' };

const MAIN_TABS = [
  { id: 'trending', label: 'Trendler' },
  { id: 'whats-new', label: 'Yenilikler' },
  { id: 'subscriptions', label: 'Abonelikler' },
  { id: 'library', label: 'Kitaplık' },
];

function ZunoTubeApp() {
  const [screen, setScreen] = useState<ScreenState>({
    type: 'feed',
    dest: 'whats-new',
  });
  const [historyStack, setHistoryStack] = useState<ScreenState[]>([]);
  const [activeService, setActiveService] = useState<ServiceId | 'all'>('all');
  const [feedLayout, setFeedLayout] = useState<'auto' | 'row' | 'grid'>('auto');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Playback & Queue state
  const [queueIds, setQueueIds] = useState<string[]>([
    'charge',
    'hero-gp',
    'sprite-fright',
    'coffee-run',
    'spring',
    'blender-reel',
  ]);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>('charge');
  const [playing, setPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(58);
  const [speed, setSpeed] = useState(1.26);
  const [quality, setQuality] = useState('480p');
  const [repeatMode, setRepeatMode] = useState<0 | 1 | 2>(0);
  const [shuffle, setShuffle] = useState(false);
  const [autoQueue, setAutoQueue] = useState(true);
  const [popupMode, setPopupMode] = useState(false);
  const [backgroundMode, setBackgroundMode] = useState(false);

  // User data state
  const [subscribedIds, setSubscribedIds] = useState<string[]>([
    'blender-studio',
    'eevblog',
    'louis-rossmann',
    'fairphone',
    'mozilla-dev',
    'rust-zurich',
  ]);
  const [groups, setGroups] = useState<ChannelGroup[]>(INITIAL_GROUPS);
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(INITIAL_PLAYLISTS);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(['charge']);
  const [likedIds, setLikedIds] = useState<string[]>(['charge', 'spring']);
  const [watchedHistoryIds, setWatchedHistoryIds] = useState<string[]>([
    'charge',
    'sprite-fright',
    'spring',
    'fairphone-decade',
  ]);
  const [commentsByVideo, setCommentsByVideo] = useState<
    Record<string, CommentItem[]>
  >(() => {
    const map: Record<string, CommentItem[]> = {};
    INITIAL_VIDEOS.forEach((v) => {
      map[v.id] = v.comments;
    });
    return map;
  });

  // Modals
  const [playlistModalVideo, setPlaylistModalVideo] = useState<VideoItem | null>(
    null
  );
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [qualityModalOpen, setQualityModalOpen] = useState(false);

  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const currentVideo = useMemo(
    () => INITIAL_VIDEOS.find((v) => v.id === currentVideoId) ?? null,
    [currentVideoId]
  );

  // Playback tick loop
  useEffect(() => {
    if (!playing || !currentVideo) return;
    const interval = window.setInterval(() => {
      setPositionSec((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= currentVideo.durationSec) {
          if (repeatMode === 2) {
            return 0;
          }
          if (autoQueue && queueIds.length > 0) {
            const curIdx = queueIds.indexOf(currentVideo.id);
            const nextIdx = getNextQueueIndex(
              queueIds.length,
              curIdx >= 0 ? curIdx : 0,
              repeatMode,
              shuffle
            );
            const nextId = queueIds[nextIdx];
            if (nextId && nextId !== currentVideo.id) {
              setCurrentVideoId(nextId);
              setWatchedHistoryIds((h) => [
                nextId,
                ...h.filter((x) => x !== nextId),
              ]);
              if (screen.type === 'watch') {
                setScreen({ type: 'watch', videoId: nextId });
              }
              return 0;
            }
          }
          setPlaying(false);
          return currentVideo.durationSec;
        }
        return next;
      });
    }, 250);
    return () => clearInterval(interval);
  }, [playing, currentVideo, speed, repeatMode, autoQueue, queueIds, shuffle, screen.type]);

  const pushScreen = (next: ScreenState) => {
    setHistoryStack((prev) => [...prev.slice(-14), screen]);
    setScreen(next);
  };

  const goBack = () => {
    setHistoryStack((prev) => {
      if (prev.length === 0) {
        setScreen({ type: 'feed', dest: 'whats-new' });
        return [];
      }
      const copy = [...prev];
      const last = copy.pop()!;
      setScreen(last);
      return copy;
    });
  };

  const openVideo = (video: VideoItem) => {
    setCurrentVideoId(video.id);
    setPositionSec(
      video.watchedRatio
        ? Math.round(video.durationSec * video.watchedRatio)
        : 0
    );
    setPlaying(true);
    setBackgroundMode(false);
    setPopupMode(false);
    setQueueIds((prev) => (prev.includes(video.id) ? prev : [video.id, ...prev]));
    setWatchedHistoryIds((prev) => [
      video.id,
      ...prev.filter((x) => x !== video.id),
    ]);
    pushScreen({ type: 'watch', videoId: video.id });
  };

  const handlePlayAll = (
    videos: VideoItem[],
    mode: 'watch' | 'background' | 'popup'
  ) => {
    if (videos.length === 0) return;
    const ids = videos.map((v) => v.id);
    setQueueIds(ids);
    setCurrentVideoId(ids[0]);
    setPositionSec(0);
    setPlaying(true);
    setWatchedHistoryIds((prev) => [
      ids[0],
      ...prev.filter((x) => x !== ids[0]),
    ]);
    if (mode === 'background') {
      setBackgroundMode(true);
      setPopupMode(false);
    } else if (mode === 'popup') {
      setPopupMode(true);
      setBackgroundMode(false);
    } else {
      setBackgroundMode(false);
      setPopupMode(false);
      pushScreen({ type: 'watch', videoId: ids[0] });
    }
  };

  const handleAddToQueue = (video: VideoItem) => {
    setQueueIds((prev) =>
      prev.includes(video.id) ? prev : [...prev, video.id]
    );
    if (!currentVideoId) {
      setCurrentVideoId(video.id);
      setPositionSec(0);
    }
  };

  const handleMoveQueueItem = (fromIdx: number, toIdx: number) => {
    setQueueIds((prev) => {
      if (toIdx < 0 || toIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleRemoveQueueItem = (videoId: string) => {
    setQueueIds((prev) => prev.filter((id) => id !== videoId));
  };

  const handleQueueStep = (dir: -1 | 1) => {
    if (queueIds.length === 0) return;
    const curIdx = currentVideoId ? queueIds.indexOf(currentVideoId) : 0;
    const nextIdx =
      dir === 1
        ? getNextQueueIndex(queueIds.length, Math.max(0, curIdx), repeatMode, shuffle)
        : (Math.max(0, curIdx) - 1 + queueIds.length) % queueIds.length;
    const nextId = queueIds[nextIdx];
    if (nextId) {
      setCurrentVideoId(nextId);
      setPositionSec(0);
      setPlaying(true);
      if (screen.type === 'watch') {
        setScreen({ type: 'watch', videoId: nextId });
      }
    }
  };

  const handleToggleSubscribe = (channelId: string) => {
    setSubscribedIds((prev) =>
      prev.includes(channelId)
        ? prev.filter((id) => id !== channelId)
        : [...prev, channelId]
    );
  };

  const handleToggleLike = (videoId: string) => {
    setLikedIds((prev) =>
      prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleCompleteDownload = (videoId: string) => {
    setDownloadedIds((prev) =>
      prev.includes(videoId) ? prev : [...prev, videoId]
    );
  };

  const handleToggleVideoInPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.videoIds.includes(videoId);
        return {
          ...pl,
          videoIds: exists
            ? pl.videoIds.filter((id) => id !== videoId)
            : [...pl.videoIds, videoId],
        };
      })
    );
  };

  const handleCreatePlaylist = (title: string, initialVideoId: string) => {
    const next: PlaylistItem = {
      id: `pl-${Date.now()}`,
      title,
      author: 'Senin Listen',
      service: 'youtube',
      videoIds: [initialVideoId],
      hue: 185,
    };
    setPlaylists((prev) => [next, ...prev]);
  };

  const handleCreateGroup = (name: string, channelIds: string[]) => {
    setGroups((prev) => [
      ...prev,
      { id: `grp-${Date.now()}`, name, channelIds },
    ]);
  };

  const handleAddComment = (videoId: string, text: string) => {
    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      author: '@Sen',
      text,
      likes: 0,
      timeAgo: 'az önce',
    };
    setCommentsByVideo((prev) => ({
      ...prev,
      [videoId]: [newComment, ...(prev[videoId] || [])],
    }));
  };

  const triggerRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 1200);
  };

  const queueVideos = useMemo(
    () =>
      queueIds
        .map((id) => INITIAL_VIDEOS.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v)),
    [queueIds]
  );

  const searchFilteredVideos = useMemo(
    () => filterVideos(INITIAL_VIDEOS, searchQuery, activeService),
    [searchQuery, activeService]
  );

  const serviceName =
    activeService === 'all'
      ? 'Tüm Servisler'
      : SERVICES.find((s) => s.id === activeService)?.name || 'YouTube';

  const renderFeedContent = (dest: NavDestination) => {
    if (searchQuery.trim().length > 0) {
      const useGrid =
        feedLayout === 'grid' || (feedLayout === 'auto' && searchFilteredVideos.length > 0);
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="micro-label">Arama sonuçları</span>
              <h1 className="font-display font-semibold text-[1.25rem] text-[#f4eeee]">
                “{searchQuery.trim()}” ({searchFilteredVideos.length})
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="h-[34px] px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#aa999e] hover:text-[#f4eeee] text-[0.82rem] cursor-pointer"
            >
              Temizle
            </button>
          </div>
          {searchFilteredVideos.length === 0 ? (
            <p className="py-8 text-center text-[#aa999e] border-t border-[#382126]">
              Eşleşen video bulunamadı.
            </p>
          ) : (
            <div
              className={
                useGrid
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2'
                  : 'flex flex-col'
              }
            >
              {searchFilteredVideos.map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  layout={useGrid ? 'grid' : 'row'}
                  isCurrent={currentVideoId === v.id}
                  onSelect={openVideo}
                  onChannelClick={(cid) =>
                    pushScreen({ type: 'channel', channelId: cid })
                  }
                  onAddToQueue={handleAddToQueue}
                />
              ))}
            </div>
          )}
        </div>
      );
    }

    if (dest === 'subscriptions') {
      return (
        <SubscriptionsView
          channels={INITIAL_CHANNELS}
          subscribedChannelIds={subscribedIds}
          groups={groups}
          onOpenCreateGroup={() => setCreateGroupOpen(true)}
          onOpenChannel={(cid) => pushScreen({ type: 'channel', channelId: cid })}
          onToggleSubscribe={handleToggleSubscribe}
        />
      );
    }

    if (dest === 'library') {
      return (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <span className="micro-label">Oynatma listeleri</span>
            <span className="text-[0.8rem] text-[#aa999e] tabular-nums">
              {playlists.length} liste
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() =>
                  pushScreen({ type: 'playlist', playlistId: pl.id })
                }
                className="flex items-center gap-3.5 p-3 rounded-[16px] bg-[rgb(37,20,24)] border border-[#382126] hover:border-[var(--accent)] text-left cursor-pointer group"
              >
                <div className="w-[104px] aspect-video rounded-[10px] overflow-hidden border border-[#382126] shrink-0">
                  <MediaArtwork
                    hue={pl.hue}
                    motif={2}
                    seed={pl.videoIds.length * 11}
                  />
                </div>
                <div className="min-w-0 flex flex-col gap-0.5">
                  <span className="font-display font-semibold text-[0.98rem] text-[#f4eeee] group-hover:text-[var(--accent)] truncate">
                    {pl.title}
                  </span>
                  <span className="text-[0.82rem] text-[#aa999e] truncate">
                    {pl.author} · {pl.videoIds.length} video
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="micro-label">Son izlenenler</span>
            <button
              type="button"
              onClick={() =>
                setScreen({ type: 'feed', dest: 'history' })
              }
              className="text-[0.82rem] text-[var(--accent)] bg-transparent border-0 cursor-pointer"
            >
              Tüm geçmiş
            </button>
          </div>
          <div className="flex flex-col">
            {watchedHistoryIds
              .slice(0, 3)
              .map((id) => INITIAL_VIDEOS.find((v) => v.id === id))
              .filter((v): v is VideoItem => Boolean(v))
              .map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  layout="row"
                  isCurrent={currentVideoId === v.id}
                  onSelect={openVideo}
                  onChannelClick={(cid) =>
                    pushScreen({ type: 'channel', channelId: cid })
                  }
                  onAddToQueue={handleAddToQueue}
                />
              ))}
          </div>
        </div>
      );
    }

    if (dest === 'downloads') {
      const items = INITIAL_VIDEOS.filter((v) => downloadedIds.includes(v.id));
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="micro-label">Çevrimdışı</span>
              <h1 className="font-display font-semibold text-[1.25rem] text-[#f4eeee]">
                İndirilenler ({items.length})
              </h1>
            </div>
          </div>
          {items.length === 0 ? (
            <p className="py-8 text-[#aa999e] border-t border-[#382126]">
              Henüz indirilmiş video yok. İzleme ekranındaki İndir düğmesini kullanabilirsin.
            </p>
          ) : (
            <div className="flex flex-col">
              {items.map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  layout="row"
                  isCurrent={currentVideoId === v.id}
                  onSelect={openVideo}
                  onChannelClick={(cid) =>
                    pushScreen({ type: 'channel', channelId: cid })
                  }
                  onAddToQueue={handleAddToQueue}
                />
              ))}
            </div>
          )}
        </div>
      );
    }

    if (dest === 'history') {
      const items = watchedHistoryIds
        .map((id) => INITIAL_VIDEOS.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="micro-label">Kayıtlar</span>
              <h1 className="font-display font-semibold text-[1.25rem] text-[#f4eeee]">
                İzleme Geçmişi ({items.length})
              </h1>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setWatchedHistoryIds([])}
                className="h-[34px] px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#aa999e] hover:text-[#ff727b] text-[0.82rem] cursor-pointer"
              >
                Geçmişi Temizle
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="py-8 text-[#aa999e] border-t border-[#382126]">
              İzleme geçmişin temiz.
            </p>
          ) : (
            <div className="flex flex-col">
              {items.map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  layout="row"
                  isCurrent={currentVideoId === v.id}
                  onSelect={openVideo}
                  onChannelClick={(cid) =>
                    pushScreen({ type: 'channel', channelId: cid })
                  }
                  onAddToQueue={handleAddToQueue}
                />
              ))}
            </div>
          )}
        </div>
      );
    }

    // whats-new or trending
    const baseList = filterVideos(INITIAL_VIDEOS, '', activeService);
    const list =
      dest === 'trending'
        ? [...baseList].sort((a, b) => b.views - a.views)
        : baseList.filter(
            (v) =>
              activeService !== 'all' ||
              subscribedIds.includes(v.channelId) ||
              v.views > 10000
          );

    const isGrid =
      feedLayout === 'grid' || (feedLayout === 'auto' && dest === 'trending');

    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {refreshing ? (
              <SoftLoaderCanvas size={36} withContainer />
            ) : null}
            <div>
              <span className="micro-label">{serviceName}</span>
              <h1 className="font-display font-semibold text-[1.25rem] text-[#f4eeee]">
                {dest === 'trending' ? 'Trendler' : 'Yenilikler'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {dest === 'whats-new' && (
              <button
                type="button"
                onClick={triggerRefresh}
                aria-label="Akışı yenile"
                className="h-[36px] px-3 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#f4eeee] hover:border-[var(--accent)] inline-flex items-center gap-1.5 text-[0.82rem] whitespace-nowrap cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[var(--accent)] ${
                    refreshing ? 'animate-spin' : ''
                  }`}
                />
                <span>Yenile</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setFeedLayout(isGrid ? 'row' : 'grid')}
              aria-label={isGrid ? 'Liste görünümüne geç' : 'Izgara görünümüne geç'}
              className="w-9 h-9 rounded-full bg-[rgb(37,20,24)] border border-[#382126] text-[#aa999e] hover:text-[#f4eeee] flex items-center justify-center cursor-pointer"
            >
              {isGrid ? (
                <List className="w-4 h-4" />
              ) : (
                <LayoutGrid className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div
          className={
            isGrid
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2'
              : 'flex flex-col'
          }
        >
          {list.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              layout={isGrid ? 'grid' : 'row'}
              isCurrent={currentVideoId === v.id}
              onSelect={openVideo}
              onChannelClick={(cid) =>
                pushScreen({ type: 'channel', channelId: cid })
              }
              onAddToQueue={handleAddToQueue}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderMainBody = () => {
    if (screen.type === 'watch') {
      const video =
        INITIAL_VIDEOS.find((v) => v.id === screen.videoId) ?? INITIAL_VIDEOS[0];
      const channel = INITIAL_CHANNELS.find((c) => c.id === video.channelId);
      const related = INITIAL_VIDEOS.filter((v) => v.id !== video.id);
      return (
        <WatchView
          video={video}
          channel={channel}
          playing={playing && currentVideoId === video.id}
          positionSec={currentVideoId === video.id ? positionSec : 0}
          speed={speed}
          quality={quality}
          autoQueue={autoQueue}
          isSubscribed={subscribedIds.includes(video.channelId)}
          isLiked={likedIds.includes(video.id)}
          isDownloaded={downloadedIds.includes(video.id)}
          queueVideos={queueVideos}
          relatedVideos={related}
          comments={commentsByVideo[video.id] || []}
          onBack={goBack}
          onTogglePlay={() => {
            if (currentVideoId !== video.id) {
              setCurrentVideoId(video.id);
              setPositionSec(0);
              setPlaying(true);
            } else {
              setPlaying((p) => !p);
            }
          }}
          onSeek={(sec) => setPositionSec(sec)}
          onOpenQuality={() => setQualityModalOpen(true)}
          onToggleAutoQueue={setAutoQueue}
          onToggleSubscribe={handleToggleSubscribe}
          onToggleLike={handleToggleLike}
          onAddToPlaylist={(v) => setPlaylistModalVideo(v)}
          onBackgroundPlay={() => {
            setCurrentVideoId(video.id);
            setPlaying(true);
            setBackgroundMode(true);
            setPopupMode(false);
            setScreen({ type: 'feed', dest: 'whats-new' });
          }}
          onPopupPlay={() => {
            setCurrentVideoId(video.id);
            setPlaying(true);
            setPopupMode(true);
            setBackgroundMode(false);
            setScreen({ type: 'feed', dest: 'whats-new' });
          }}
          onCompleteDownload={handleCompleteDownload}
          onSelectVideo={openVideo}
          onAddToQueue={handleAddToQueue}
          onOpenChannel={(cid) => pushScreen({ type: 'channel', channelId: cid })}
          onOpenQueue={() => pushScreen({ type: 'queue' })}
          onAddComment={handleAddComment}
        />
      );
    }

    if (screen.type === 'channel') {
      const channel =
        INITIAL_CHANNELS.find((c) => c.id === screen.channelId) ??
        INITIAL_CHANNELS[0];
      const chVideos = INITIAL_VIDEOS.filter((v) => v.channelId === channel.id);
      const chPlaylists = playlists.filter((p) => p.author === channel.name);
      return (
        <ChannelView
          channel={channel}
          videos={chVideos}
          playlists={chPlaylists}
          isSubscribed={subscribedIds.includes(channel.id)}
          onBack={goBack}
          onToggleSubscribe={handleToggleSubscribe}
          onSelectVideo={openVideo}
          onPlayAll={handlePlayAll}
          onAddToQueue={handleAddToQueue}
          onSelectPlaylist={(pl) =>
            pushScreen({ type: 'playlist', playlistId: pl.id })
          }
        />
      );
    }

    if (screen.type === 'playlist') {
      const pl =
        playlists.find((p) => p.id === screen.playlistId) ?? playlists[0];
      const plVideos = pl.videoIds
        .map((id) => INITIAL_VIDEOS.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      return (
        <PlaylistView
          playlist={pl}
          videos={plVideos}
          onBack={goBack}
          onSelectVideo={openVideo}
          onOpenChannel={(cid) => pushScreen({ type: 'channel', channelId: cid })}
          onAddToQueue={handleAddToQueue}
          onPlayAll={handlePlayAll}
        />
      );
    }

    if (screen.type === 'queue') {
      return (
        <QueueView
          queueVideos={queueVideos}
          currentVideo={currentVideo ?? queueVideos[0]}
          playing={playing}
          positionSec={positionSec}
          speed={speed}
          repeatMode={repeatMode}
          shuffle={shuffle}
          autoQueue={autoQueue}
          onBack={goBack}
          onSelectVideo={(v) => {
            setCurrentVideoId(v.id);
            setPositionSec(0);
            setPlaying(true);
          }}
          onMoveItem={handleMoveQueueItem}
          onRemoveItem={handleRemoveQueueItem}
          onClearQueue={() => setQueueIds([])}
          onChangeSpeed={setSpeed}
          onToggleAutoQueue={setAutoQueue}
          onTogglePlay={() => setPlaying((p) => !p)}
          onSeek={(sec) => setPositionSec(sec)}
          onPrev={() => handleQueueStep(-1)}
          onNext={() => handleQueueStep(1)}
          onSkipDelta={(delta) =>
            setPositionSec((p) =>
              Math.max(
                0,
                Math.min(currentVideo?.durationSec ?? 0, p + delta)
              )
            )
          }
          onCycleRepeat={() =>
            setRepeatMode((m) => ((m + 1) % 3) as 0 | 1 | 2)
          }
          onToggleShuffle={() => setShuffle((s) => !s)}
        />
      );
    }

    const activeTabId = MAIN_TABS.some((t) => t.id === screen.dest)
      ? screen.dest
      : 'whats-new';

    return (
      <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-3 pb-24 flex flex-col gap-4">
        {searchQuery.trim().length === 0 && (
          <StretchTabsCanvas
            ariaLabel="Ana sekmeler"
            compact
            tabs={MAIN_TABS}
            activeId={activeTabId}
            onChange={(id) => {
              setSearchQuery('');
              setScreen({ type: 'feed', dest: id as NavDestination });
            }}
          />
        )}
        {renderFeedContent(screen.dest)}
      </div>
    );
  };

  const showMiniPlayer =
    Boolean(currentVideo) &&
    !popupMode &&
    screen.type !== 'watch' &&
    screen.type !== 'queue';

  return (
    <div className="min-h-screen bg-[#100b0d] text-[#f4eeee]">
      {/* Sticky Compact Header */}
      <header className="sticky top-0 z-30 bg-[#100b0d] border-b border-[#382126]">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 h-[52px] flex items-center justify-between gap-2 relative">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menüyü aç"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#f4eeee] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setScreen({ type: 'feed', dest: 'whats-new' });
              }}
              className={`${
                searchOpen ? 'hidden sm:flex' : 'flex'
              } items-center gap-2 bg-transparent border-0 p-0 cursor-pointer min-w-0`}
            >
              <img src="/zunotube-logo.svg" alt="" aria-hidden="true" className="w-7 h-7 object-contain" />
              <span className="font-display font-semibold text-[1.08rem] tracking-tight text-[#f4eeee] truncate">
                ZunoTube
              </span>
            </button>
          </div>

          <div className={`flex items-center gap-1.5 ${searchOpen ? 'flex-1 sm:flex-none justify-end' : 'shrink-0'}`}>
            {searchOpen ? (
              <div className="flex items-center gap-1.5 bg-[rgb(37,20,24)] border border-[#382126] rounded-full px-3 h-[36px] flex-1 max-w-[230px] sm:flex-none sm:w-[240px]">
                <Search className="w-3.5 h-3.5 text-[#aa999e] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  role="searchbox"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (screen.type !== 'feed') {
                      setScreen({ type: 'feed', dest: 'whats-new' });
                    }
                  }}
                  placeholder="Ara..."
                  aria-label="Video ara"
                  autoFocus
                  className="bg-transparent border-0 text-[#f4eeee] placeholder-[#aa999e] text-[0.84rem] w-full focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  aria-label="Aramayı kapat"
                  className="text-[#aa999e] hover:text-[#f4eeee] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true);
                  window.setTimeout(() => searchInputRef.current?.focus(), 20);
                }}
                aria-label="Ara"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#f4eeee] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => pushScreen({ type: 'queue' })}
              aria-label={`Oynatma kuyruğu (${queueVideos.length})`}
              title="Oynatma Kuyruğu"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#f4eeee] hover:bg-[rgba(255,255,255,0.06)] cursor-pointer relative"
            >
              <ListVideo className="w-4 h-4" />
              {queueVideos.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--accent)] text-[var(--accent-dark)] font-display font-semibold text-[0.65rem] flex items-center justify-center tabular-nums">
                  {queueVideos.length}
                </span>
              )}
            </button>

            <button
              ref={settingsBtnRef}
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-expanded={settingsOpen}
              aria-controls="settings-panel"
              className="h-[36px] px-3 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] text-[#f4eeee] hover:border-[var(--accent)] inline-flex items-center gap-1.5 text-[0.83rem] font-medium whitespace-nowrap cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Ayarlar</span>
            </button>
          </div>

          <SettingsPanel
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            anchorRef={settingsBtnRef}
          />
        </div>
      </header>

      <main>{renderMainBody()}</main>

      {showMiniPlayer && currentVideo && (
        <MiniPlayer
          video={currentVideo}
          playing={playing}
          positionSec={positionSec}
          backgroundMode={backgroundMode}
          onTogglePlay={() => setPlaying((p) => !p)}
          onOpenWatch={() =>
            pushScreen({ type: 'watch', videoId: currentVideo.id })
          }
          onOpenQueue={() => pushScreen({ type: 'queue' })}
          onClose={() => {
            setPlaying(false);
            setCurrentVideoId(null);
            setBackgroundMode(false);
          }}
        />
      )}

      {popupMode && currentVideo && (
        <PopupPlayer
          video={currentVideo}
          playing={playing}
          positionSec={positionSec}
          speed={speed}
          quality={quality}
          onTogglePlay={() => setPlaying((p) => !p)}
          onSeek={(sec) => setPositionSec(sec)}
          onExpand={() => {
            setPopupMode(false);
            pushScreen({ type: 'watch', videoId: currentVideo.id });
          }}
          onClose={() => {
            setPopupMode(false);
            setPlaying(false);
          }}
        />
      )}

      <NavigationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeDestination={
          screen.type === 'feed' ? screen.dest : 'whats-new'
        }
        onSelectDestination={(dest) => {
          setSearchQuery('');
          setScreen({ type: 'feed', dest });
        }}
        activeService={activeService}
        onSelectService={(svc) => {
          setActiveService(svc);
          if (screen.type !== 'feed') {
            setScreen({ type: 'feed', dest: 'whats-new' });
          }
        }}
        downloadCount={downloadedIds.length}
      />

      {playlistModalVideo && (
        <AddToPlaylistModal
          open
          videoTitle={playlistModalVideo.title}
          videoId={playlistModalVideo.id}
          playlists={playlists}
          onToggleVideoInPlaylist={handleToggleVideoInPlaylist}
          onCreatePlaylist={handleCreatePlaylist}
          onClose={() => setPlaylistModalVideo(null)}
        />
      )}

      <CreateGroupModal
        open={createGroupOpen}
        channels={INITIAL_CHANNELS}
        onCreateGroup={handleCreateGroup}
        onClose={() => setCreateGroupOpen(false)}
      />

      <QualityModal
        open={qualityModalOpen}
        quality={quality}
        speed={speed}
        onChangeQuality={setQuality}
        onChangeSpeed={setSpeed}
        onClose={() => setQualityModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeSettingsProvider>
      <ZunoTubeApp />
    </ThemeSettingsProvider>
  );
}
