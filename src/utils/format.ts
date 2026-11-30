import type { VideoItem, ServiceId } from '../data/catalog';

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${mins}:${pad(secs)}`;
}

export function formatCountTr(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.', ',')} Mn`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} B`;
  }
  return `${value}`;
}

export function filterVideos(
  videos: VideoItem[],
  query: string,
  service?: ServiceId | 'all'
): VideoItem[] {
  const q = query.trim().toLocaleLowerCase('tr');
  return videos.filter((v) => {
    if (service && service !== 'all' && v.service !== service) return false;
    if (!q) return true;
    return (
      v.title.toLocaleLowerCase('tr').includes(q) ||
      v.channelName.toLocaleLowerCase('tr').includes(q) ||
      v.description.toLocaleLowerCase('tr').includes(q)
    );
  });
}

export function getNextQueueIndex(
  queueLength: number,
  currentIndex: number,
  repeatMode: 0 | 1 | 2,
  shuffle: boolean,
  randomFn: () => number = Math.random
): number {
  if (queueLength <= 0) return 0;
  if (repeatMode === 2) return currentIndex;
  if (shuffle && queueLength > 1) {
    let next = currentIndex;
    for (let tries = 0; tries < 6 && next === currentIndex; tries++) {
      next = Math.floor(randomFn() * queueLength);
    }
    if (next === currentIndex) next = (currentIndex + 1) % queueLength;
    return next;
  }
  return (currentIndex + 1) % queueLength;
}
