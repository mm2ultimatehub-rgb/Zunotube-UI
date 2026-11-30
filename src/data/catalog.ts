export type ServiceId =
  | 'youtube'
  | 'peertube'
  | 'soundcloud'
  | 'mediaccc'
  | 'framatube'
  | 'bandcamp';

export interface ServiceDef {
  id: ServiceId;
  name: string;
  tagline: string;
}

export interface ChannelItem {
  id: string;
  name: string;
  handle: string;
  subscribers: number;
  service: ServiceId;
  hue: number;
  motif: number;
  description: string;
}

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  likes: number;
  timeAgo: string;
  pinned?: boolean;
}

export interface VideoItem {
  id: string;
  title: string;
  channelId: string;
  channelName: string;
  service: ServiceId;
  durationSec: number;
  views: number;
  likes: number;
  publishedAgo: string;
  publishedDate: string;
  hue: number;
  motif: number;
  kind: 'video' | 'short' | 'live';
  watchedRatio?: number;
  description: string;
  comments: CommentItem[];
}

export interface PlaylistItem {
  id: string;
  title: string;
  author: string;
  service: ServiceId;
  videoIds: string[];
  hue: number;
}

export interface ChannelGroup {
  id: string;
  name: string;
  channelIds: string[];
}

export const SERVICES: ServiceDef[] = [
  { id: 'youtube', name: 'YouTube', tagline: 'Açık filmler ve teknoloji akışı' },
  { id: 'peertube', name: 'PeerTube', tagline: 'Dağıtık özgür video ağı' },
  { id: 'soundcloud', name: 'SoundCloud', tagline: 'Bağımsız ses ve müzikler' },
  { id: 'mediaccc', name: 'media.ccc.de', tagline: 'Konferans ve teknik sunumlar' },
  { id: 'framatube', name: 'FramaTube', tagline: 'Topluluk eğitim videoları' },
  { id: 'bandcamp', name: 'Bandcamp', tagline: 'Albümler ve canlı kayıtlar' },
];

export const INITIAL_CHANNELS: ChannelItem[] = [
  {
    id: 'blender-studio',
    name: 'Blender Studio',
    handle: '@BlenderStudio',
    subscribers: 415000,
    service: 'youtube',
    hue: 28,
    motif: 0,
    description:
      'Açık kaynaklı animasyon filmleri, eğitimler ve ücretsiz 3B üretim varlıkları.',
  },
  {
    id: 'eevblog',
    name: 'EEVblog',
    handle: '@EEVblog',
    subscribers: 911000,
    service: 'youtube',
    hue: 195,
    motif: 1,
    description:
      'Elektronik mühendisliği, donanım incelemeleri ve laboratuvar ölçümleri.',
  },
  {
    id: 'louis-rossmann',
    name: 'Louis Rossmann',
    handle: '@LouisRossmann',
    subscribers: 1840000,
    service: 'youtube',
    hue: 350,
    motif: 2,
    description: 'Onarım hakkı, küçük işletme ekonomisi ve devre kartı tamiri.',
  },
  {
    id: 'fairphone',
    name: 'Fairphone',
    handle: '@Fairphone',
    subscribers: 142000,
    service: 'youtube',
    hue: 165,
    motif: 3,
    description: 'Modüler, onarılabilir ve adil üretim akıllı telefon tasarımları.',
  },
  {
    id: 'mozilla-dev',
    name: 'Mozilla Geliştirici',
    handle: '@MozillaDev',
    subscribers: 298000,
    service: 'youtube',
    hue: 265,
    motif: 4,
    description: 'Açık web standartları, tarayıcı motorları ve topluluk oturumları.',
  },
  {
    id: 'rust-zurich',
    name: 'Rust Topluluğu',
    handle: '@RustZurich',
    subscribers: 64000,
    service: 'peertube',
    hue: 18,
    motif: 5,
    description: 'Sistem programlama, bellek güvenliği ve canlı kodlama yayınları.',
  },
  {
    id: 'ccc-media',
    name: 'CCC Arşivi',
    handle: '@CCC',
    subscribers: 520000,
    service: 'mediaccc',
    hue: 185,
    motif: 0,
    description: 'Güvenlik araştırmaları, ağ mimarisi ve özgür yazılım sunumları.',
  },
  {
    id: 'frama-edu',
    name: 'FramaTopluluk',
    handle: '@Framasoft',
    subscribers: 89000,
    service: 'framatube',
    hue: 220,
    motif: 2,
    description: 'Dijital özgürlük, merkeziyetsiz yayın araçları ve kısa belgeseller.',
  },
  {
    id: 'mavi-liman',
    name: 'Mavi Liman',
    handle: '@MaviLiman',
    subscribers: 47000,
    service: 'soundcloud',
    hue: 185,
    motif: 1,
    description: 'Analog sentezleyici doğaçlamaları ve gece sürüşü setleri.',
  },
  {
    id: 'kuzey-radyo',
    name: 'Kuzey Radyosu',
    handle: '@KuzeyRadyo',
    subscribers: 31000,
    service: 'bandcamp',
    hue: 150,
    motif: 5,
    description: 'Akustik oturumlar ve bağımsız stüdyo kayıtları.',
  },
];

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'charge',
    title: 'CHARGE - Blender Açık Film',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 263,
    views: 1300000,
    likes: 94000,
    publishedAgo: '5 ay önce',
    publishedDate: '12 Haziran 2026',
    hue: 198,
    motif: 0,
    kind: 'video',
    watchedRatio: 0.22,
    description:
      'Yüksek enerjili gerçekçi render denemesi. Tüm sahne dosyaları ve dokular Blender Studio destekçileriyle paylaşıldı.\n\n00:00 Giriş\n01:20 Fabrika Sahnesi\n03:10 Final Çatışması',
    comments: [
      {
        id: 'c1',
        author: '@BlenderStudio',
        text: 'Bu film Blender Studio destekçilerinin katkılarıyla hazırlandı.',
        likes: 4700,
        timeAgo: '5 ay önce',
        pinned: true,
      },
      {
        id: 'c2',
        author: '@EmreKaya',
        text: 'Işıklandırma ve metal yansımaları gerçek zamanlı gibi duruyor.',
        likes: 312,
        timeAgo: '4 ay önce',
      },
    ],
  },
  {
    id: 'sprite-fright',
    title: 'Sprite Fright - Blender Açık Film',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 630,
    views: 4246739,
    likes: 167000,
    publishedAgo: '1 yıl önce',
    publishedDate: '29 Ekim 2025',
    hue: 280,
    motif: 2,
    kind: 'video',
    watchedRatio: 0.14,
    description:
      '80’ler esintili ormanda geçen bir animasyon kısa filmi. Çevre dostu mesajlar ve stilize karakter tasarımı.\n\n00:00 Ormana Varış\n04:15 Mantar Kulübesi\n08:40 Kapanış',
    comments: [
      {
        id: 'c3',
        author: '@BlenderStudio',
        text: 'Bu film Blender Studio destekçileri sayesinde mümkün oldu.',
        likes: 4700,
        timeAgo: '1 yıl önce',
        pinned: true,
      },
      {
        id: 'c4',
        author: '@DenizAras',
        text: 'Karakter ifadeleri ve ses tasarımı tek kelimeyle harika!',
        likes: 890,
        timeAgo: '8 ay önce',
      },
    ],
  },
  {
    id: 'spring',
    title: 'Spring - Blender Açık Film',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 465,
    views: 9100000,
    likes: 310000,
    publishedAgo: '4 yıl önce',
    publishedDate: '4 Nisan 2022',
    hue: 168,
    motif: 1,
    kind: 'video',
    watchedRatio: 0.72,
    description:
      'Genç bir çoban ve sadık köpeğinin doğanın döngüsünü yeniden başlatmak için çıktığı şiirsel yolculuk.',
    comments: [
      {
        id: 'c5',
        author: '@SelinYilmaz',
        text: 'Diyalog olmadan bu kadar güçlü duygu aktarılması inanılmaz.',
        likes: 1420,
        timeAgo: '2 yıl önce',
      },
    ],
  },
  {
    id: 'coffee-run',
    title: 'Coffee Run - Blender Açık Film',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 185,
    views: 874000,
    likes: 48000,
    publishedAgo: '3 yıl önce',
    publishedDate: '29 Mayıs 2023',
    hue: 35,
    motif: 4,
    kind: 'video',
    description:
      'Kafeinle beslenen bir koşucunun yağmurlu şehir sokaklarında zaman ve anılarla yarışı.',
    comments: [],
  },
  {
    id: 'hero-gp',
    title: 'HERO – Blender Grease Pencil Gösterimi',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 237,
    views: 1950000,
    likes: 82000,
    publishedAgo: '3 yıl önce',
    publishedDate: '16 Nisan 2023',
    hue: 18,
    motif: 3,
    kind: 'video',
    description:
      '2B çizim araçlarının 3B uzay içinde nasıl birleştiğini gösteren kısa animasyon.',
    comments: [],
  },
  {
    id: 'blender-reel',
    title: 'Blender 4.2 LTS - Topluluk Gösterimi',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 84,
    views: 116128,
    likes: 6600,
    publishedAgo: '1 hafta önce',
    publishedDate: '23 Kasım 2026',
    hue: 190,
    motif: 5,
    kind: 'video',
    watchedRatio: 0.4,
    description:
      'Topluluğun ürettiği en yeni sahneler, simülasyon düğümleri ve gerçek zamanlı Eevee iyileştirmeleri.',
    comments: [
      {
        id: 'c6',
        author: '@MertCan',
        text: '0:34’teki yağlı boya efekti nasıl yapıldı, harika görünüyor.',
        likes: 41,
        timeAgo: '5 gün önce',
      },
    ],
  },
  {
    id: 'small-business',
    title: 'Küçük İşletmelerde Onarım Hakkı ve Maliyetler',
    channelId: 'louis-rossmann',
    channelName: 'Louis Rossmann',
    service: 'youtube',
    durationSec: 373,
    views: 8700,
    likes: 1100,
    publishedAgo: '2 saat önce',
    publishedDate: '30 Kasım 2026',
    hue: 345,
    motif: 3,
    kind: 'video',
    description:
      'Bağımsız servislerin karşılaştığı yedek parça kısıtlamaları ve ödeme komisyonları üzerine değerlendirme.',
    comments: [],
  },
  {
    id: 'fairphone-decade',
    title: 'Fairphone için Sıradaki Adım: 10 Yıllık Değişim',
    channelId: 'fairphone',
    channelName: 'Fairphone',
    service: 'youtube',
    durationSec: 110,
    views: 3600,
    likes: 420,
    publishedAgo: '6 gün önce',
    publishedDate: '24 Kasım 2026',
    hue: 170,
    motif: 4,
    kind: 'video',
    watchedRatio: 0.65,
    description:
      'Değiştirilebilir batarya, modüler kamera ve uzun süreli yazılım desteği yaklaşımımız.',
    comments: [],
  },
  {
    id: 'mozilla-call',
    title: 'Mozilla Topluluk Çağrısı - WebGPU ve Performans',
    channelId: 'mozilla-dev',
    channelName: 'Mozilla Geliştirici',
    service: 'youtube',
    durationSec: 2737,
    views: 13600,
    likes: 780,
    publishedAgo: '6 gün önce',
    publishedDate: '24 Kasım 2026',
    hue: 255,
    motif: 0,
    kind: 'video',
    description:
      'Tarayıcı içinde düşük seviyeli grafik hızlandırma ve açık kaynak topluluk katkıları.',
    comments: [],
  },
  {
    id: 'sim-nodes',
    title: 'Simülasyon Düğümleri ile Prosedürel Dalgalar',
    channelId: 'blender-studio',
    channelName: 'Blender Studio',
    service: 'youtube',
    durationSec: 1272,
    views: 53000,
    likes: 3400,
    publishedAgo: '1 hafta önce',
    publishedDate: '22 Kasım 2026',
    hue: 140,
    motif: 1,
    kind: 'short',
    description:
      'Geometry Nodes kullanarak akışkan ve organik şekil dönüşümleri oluşturma rehberi.',
    comments: [],
  },
  {
    id: 'rust-live',
    title: 'Rust Zürih Canlı Yayını - Async Motor Tasarımı',
    channelId: 'rust-zurich',
    channelName: 'Rust Topluluğu',
    service: 'peertube',
    durationSec: 6035,
    views: 1600,
    likes: 240,
    publishedAgo: '2 gün önce',
    publishedDate: '28 Kasım 2026',
    hue: 16,
    motif: 2,
    kind: 'live',
    watchedRatio: 0.18,
    description:
      'PeerTube üzerinden canlı yayınlanan Rust sistem programlama buluşması kaydı.',
    comments: [],
  },
  {
    id: 'peertube-federation',
    title: 'Dağıtık Video Ağları Nasıl Ölçeklenir?',
    channelId: 'frama-edu',
    channelName: 'FramaTopluluk',
    service: 'framatube',
    durationSec: 842,
    views: 24500,
    likes: 1850,
    publishedAgo: '2 hafta önce',
    publishedDate: '16 Kasım 2026',
    hue: 215,
    motif: 4,
    kind: 'video',
    description:
      'ActivityPub protokolü ile sunucular arası video paylaşımı ve önbellekleme mimarisi.',
    comments: [],
  },
  {
    id: 'ccc-privacy',
    title: 'İzleme Koruması ve Yerel Tarayıcı Güvenliği',
    channelId: 'ccc-media',
    channelName: 'CCC Arşivi',
    service: 'mediaccc',
    durationSec: 2340,
    views: 68400,
    likes: 4100,
    publishedAgo: '3 hafta önce',
    publishedDate: '9 Kasım 2026',
    hue: 188,
    motif: 3,
    kind: 'video',
    description:
      'İstemci taraflı gizlilik araçları, ağ parmak izini azaltma ve açık protokoller.',
    comments: [],
  },
  {
    id: 'gece-dalgasi',
    title: 'Gece Yarısı Dalgası (Canlı Modüler Set)',
    channelId: 'mavi-liman',
    channelName: 'Mavi Liman',
    service: 'soundcloud',
    durationSec: 204,
    views: 19400,
    likes: 1420,
    publishedAgo: '4 gün önce',
    publishedDate: '26 Kasım 2026',
    hue: 185,
    motif: 0,
    kind: 'video',
    description:
      'Koyu turkuaz atmosferde tek çekim analog synth ve yankı pedalı doğaçlaması.',
    comments: [],
  },
  {
    id: 'uzak-sahil',
    title: 'Uzak Sahil - Akustik Stüdyo Kaydı',
    channelId: 'kuzey-radyo',
    channelName: 'Kuzey Radyosu',
    service: 'bandcamp',
    durationSec: 242,
    views: 11200,
    likes: 980,
    publishedAgo: '1 hafta önce',
    publishedDate: '21 Kasım 2026',
    hue: 152,
    motif: 5,
    kind: 'video',
    description:
      'Mikrofon ve bant kayıt cihazıyla kaydedilmiş yalın enstrümantal parça.',
    comments: [],
  },
];

export const INITIAL_PLAYLISTS: PlaylistItem[] = [
  {
    id: 'blender-open-movies',
    title: 'Resmi Blender Açık Filmleri',
    author: 'Blender Studio',
    service: 'youtube',
    videoIds: ['charge', 'sprite-fright', 'coffee-run', 'spring', 'hero-gp'],
    hue: 198,
  },
  {
    id: 'watch-later',
    title: 'Daha Sonra İzle',
    author: 'Senin Listen',
    service: 'youtube',
    videoIds: ['blender-reel', 'fairphone-decade', 'mozilla-call'],
    hue: 175,
  },
  {
    id: 'liked-videos',
    title: 'Beğenilen Videolar',
    author: 'Senin Listen',
    service: 'youtube',
    videoIds: ['charge', 'spring'],
    hue: 265,
  },
];

export const INITIAL_GROUPS: ChannelGroup[] = [
  {
    id: 'programming',
    name: 'Programlama',
    channelIds: ['eevblog', 'mozilla-dev', 'rust-zurich', 'ccc-media'],
  },
  {
    id: 'best-channels',
    name: 'En İyi Kanallar',
    channelIds: ['blender-studio', 'louis-rossmann', 'fairphone'],
  },
];
