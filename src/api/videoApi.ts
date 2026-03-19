import axiosInstance from './axiosInstance';
import type {
  Video,
  VideoPreview,
  CreateVideoDto,
  UpdateVideoDto,
  PaginatedVideos,
  VideoLikeResponse,
} from '@/types/video.types';
import { MOCK_PAGINATED, MOCK_VIDEOS } from '@/mocks/videos';

const USE_MOCKS = !process.env.NEXT_PUBLIC_API_BASE_URL;

// ── Mock-mode localStorage helpers ─────────────────────────────────────────
const LS_UPLOADED = 'yt-uploaded-videos';
const LS_DELETED  = 'yt-deleted-video-ids';
const LS_UPDATED  = 'yt-updated-videos';

function lsGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? fallback; } catch { return fallback; }
}
function lsSet(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}
function getMockUploaded(): Video[] { return lsGet<Video[]>(LS_UPLOADED, []); }
function addMockUploaded(v: Video) { lsSet(LS_UPLOADED, [v, ...getMockUploaded()]); }
function getMockDeleted(): string[] { return lsGet<string[]>(LS_DELETED, []); }
function addMockDeleted(id: string) { lsSet(LS_DELETED, [...new Set([...getMockDeleted(), id])]); }
function getMockUpdated(): Record<string, Partial<Video>> { return lsGet<Record<string, Partial<Video>>>(LS_UPDATED, {}); }
function setMockUpdated(id: string, patch: Partial<Video>) { lsSet(LS_UPDATED, { ...getMockUpdated(), [id]: { ...getMockUpdated()[id], ...patch } }); }
// ───────────────────────────────────────────────────────────────────────────

type MaybeString = string | null | undefined;
type MaybeNumber = number | null | undefined;

function normalizeString(value: MaybeString, fallback = ''): string {
  return value ?? fallback;
}

function normalizeNumber(value: MaybeNumber, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizeTags(tags: string[] | null | undefined): string[] {
  if (!Array.isArray(tags)) {
    return [];
  }

  return tags.filter((tag): tag is string => typeof tag === 'string');
}

function normalizeVideoPreview(video?: Partial<VideoPreview> | null): VideoPreview {
  return {
    id: normalizeString(video?.id),
    title: normalizeString(video?.title),
    thumbnailUrl: normalizeString(video?.thumbnailUrl),
    duration: normalizeNumber(video?.duration),
    views: normalizeNumber(video?.views),
    channelId: normalizeString(video?.channelId),
    channelName: normalizeString(video?.channelName),
    channelAvatarUrl: normalizeString(video?.channelAvatarUrl),
    createdAt: normalizeString(video?.createdAt),
    ...(video?.category ? { category: video.category } : {}),
  };
}

function normalizeVideo(video?: Partial<Video> | null, fallbackId = ''): Video {
  return {
    id: normalizeString(video?.id, fallbackId),
    title: normalizeString(video?.title),
    description: normalizeString(video?.description),
    thumbnailUrl: normalizeString(video?.thumbnailUrl),
    videoUrl: normalizeString(video?.videoUrl),
    hlsUrl: normalizeString(video?.hlsUrl),
    duration: normalizeNumber(video?.duration),
    views: normalizeNumber(video?.views),
    likes: normalizeNumber(video?.likes),
    dislikes: normalizeNumber(video?.dislikes),
    channelId: normalizeString(video?.channelId),
    channelName: normalizeString(video?.channelName),
    channelAvatarUrl: normalizeString(video?.channelAvatarUrl),
    tags: normalizeTags(video?.tags),
    category: normalizeString(video?.category),
    isPublished: video?.isPublished ?? false,
    createdAt: normalizeString(video?.createdAt),
    updatedAt: normalizeString(video?.updatedAt),
  };
}

function normalizePaginatedVideos(response?: Partial<PaginatedVideos> | null): PaginatedVideos {
  return {
    data: Array.isArray(response?.data) ? response.data.map((video) => normalizeVideoPreview(video)) : [],
    nextCursor: response?.nextCursor ?? null,
    total: normalizeNumber(response?.total),
  };
}

export const VIDEO_QUERY_KEYS = {
  all: ['videos'] as const,
  feed: (cursor?: string) => ['videos', 'feed', cursor] as const,
  detail: (id: string) => ['videos', id] as const,
  search: (query: string, cursor?: string) => ['videos', 'search', query, cursor] as const,
  channel: (channelId: string, cursor?: string) => ['videos', 'channel', channelId, cursor] as const,
  studio: () => ['videos', 'studio'] as const,
  trending: () => ['videos', 'trending'] as const,
  byCategory: (category: string) => ['videos', 'category', category] as const,
};

export async function fetchVideoFeed(cursor?: string): Promise<PaginatedVideos> {
  if (USE_MOCKS) {
    const deleted = getMockDeleted();
    const updated = getMockUpdated();
    const uploaded = getMockUploaded()
      .filter((v) => !deleted.includes(v.id))
      .map((v) => normalizeVideoPreview({ ...v, ...(updated[v.id] ?? {}) }));
    const base = MOCK_PAGINATED.data
      .filter((v) => !deleted.includes(v.id))
      .map((v) => normalizeVideoPreview({ ...v, ...(updated[v.id] ?? {}) }));
    const all = [...uploaded, ...base];
    return { data: all, nextCursor: null, total: all.length };
  }
  const params: Record<string, string> = { limit: '20' };
  if (cursor) params.cursor = cursor;
  const { data } = await axiosInstance.get<PaginatedVideos>('/videos/feed', { params });
  return normalizePaginatedVideos(data);
}

export async function fetchVideoById(id: string): Promise<Video> {
  if (USE_MOCKS) {
    // Check locally uploaded videos first
    const uploaded = getMockUploaded().find((v) => v.id === id);
    if (uploaded) {
      const patch = getMockUpdated()[id] ?? {};
      return normalizeVideo({ ...uploaded, ...patch }, id);
    }
    const SAMPLE_VIDEOS = [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    ];
    const preview = MOCK_VIDEOS.find((v) => v.id === id);
    // Pick a deterministic video URL based on the id hash
    const urlIndex = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % SAMPLE_VIDEOS.length;
    const videoUrl = SAMPLE_VIDEOS[urlIndex] ?? SAMPLE_VIDEOS[0]!;
    return normalizeVideo(
      preview
        ? {
            ...preview,
            description: 'This is a mock video description. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
            videoUrl,
            hlsUrl: '',
            likes: Math.floor((preview.views ?? 0) * 0.05),
            dislikes: Math.floor((preview.views ?? 0) * 0.002),
            tags: ['development', 'tutorial', 'coding'],
            category: preview.category ?? 'Technology',
            isPublished: true,
            updatedAt: preview.createdAt,
          }
        : null,
      id,
    );
  }
  const { data } = await axiosInstance.get<Video>(`/videos/${id}`);
  return normalizeVideo(data, id);
}

export async function fetchTrendingVideos(): Promise<PaginatedVideos> {
  if (USE_MOCKS) {
    const sorted = [...MOCK_VIDEOS].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    return { data: sorted, nextCursor: null, total: sorted.length };
  }
  const { data } = await axiosInstance.get<PaginatedVideos>('/videos/trending');
  return normalizePaginatedVideos(data);
}

export async function fetchVideosByCategory(category: string): Promise<PaginatedVideos> {
  if (USE_MOCKS) {
    const filtered =
      category === 'all'
        ? MOCK_VIDEOS
        : MOCK_VIDEOS.filter((v) => v.category?.toLowerCase() === category.toLowerCase());
    return { data: filtered, nextCursor: null, total: filtered.length };
  }
  const params: Record<string, string> = { category, limit: '20' };
  const { data } = await axiosInstance.get<PaginatedVideos>('/videos', { params });
  return normalizePaginatedVideos(data);
}

export async function searchVideos(query: string, cursor?: string): Promise<PaginatedVideos> {
  if (USE_MOCKS) {
    const q = query.toLowerCase();
    const filtered = MOCK_VIDEOS.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.channelName.toLowerCase().includes(q),
    );
    return { data: filtered, nextCursor: null, total: filtered.length };
  }
  const params: Record<string, string> = { q: query, limit: '20' };
  if (cursor) params.cursor = cursor;
  const { data } = await axiosInstance.get<PaginatedVideos>('/videos/search', { params });
  return normalizePaginatedVideos(data);
}

export async function fetchChannelVideos(channelId: string, cursor?: string): Promise<PaginatedVideos> {
  if (USE_MOCKS) {
    const deleted = getMockDeleted();
    const updated = getMockUpdated();
    const uploaded = getMockUploaded()
      .filter((video) => !deleted.includes(video.id))
      .map((video) => normalizeVideoPreview({ ...video, ...(updated[video.id] ?? {}) }));
    const base = MOCK_VIDEOS
      .filter((video) => !deleted.includes(video.id))
      .map((video) => normalizeVideoPreview({ ...video, ...(updated[video.id] ?? {}) }));

    const all = [...uploaded, ...base].filter((video) => video.channelId === channelId);
    return { data: all, nextCursor: null, total: all.length };
  }

  const params: Record<string, string> = { limit: '20' };
  if (cursor) params.cursor = cursor;
  const { data } = await axiosInstance.get<PaginatedVideos>(`/channels/${channelId}/videos`, { params });
  return normalizePaginatedVideos(data);
}

export async function fetchMyVideos(): Promise<VideoPreview[]> {
  if (USE_MOCKS) {
    const deleted = getMockDeleted();
    const updated = getMockUpdated();
    const uploaded = getMockUploaded()
      .filter((v) => !deleted.includes(v.id))
      .map((v) => normalizeVideoPreview({ ...v, ...(updated[v.id] ?? {}) }));
    const base = MOCK_VIDEOS.slice(0, 3)
      .filter((v) => !deleted.includes(v.id))
      .map((v) => normalizeVideoPreview({ ...v, ...(updated[v.id] ?? {}) }));
    return [...uploaded, ...base];
  }
  const { data } = await axiosInstance.get<VideoPreview[]>('/videos/studio');
  return Array.isArray(data) ? data.map((video) => normalizeVideoPreview(video)) : [];
}

export async function createVideo(dto: CreateVideoDto): Promise<Video> {
  if (USE_MOCKS) {
    const currentUser = lsGet<{ id: string; name: string; avatarUrl: string | null; channelId: string | null } | null>('currentUser', null);
    const channels = lsGet<Array<{ id: string; name: string; avatarUrl: string | null; ownerId: string }>>('channels', []);
    const userChannel = channels.find((channel) => channel.ownerId === currentUser?.id || channel.id === currentUser?.channelId);

    const newVideo = normalizeVideo({
      id: `mock-upload-${Date.now()}`,
      title: dto.title,
      description: dto.description ?? '',
      thumbnailUrl: `https://picsum.photos/seed/upload${Date.now()}/640/360`,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      hlsUrl: '',
      duration: 0,
      views: 0,
      likes: 0,
      dislikes: 0,
      channelId: userChannel?.id ?? currentUser?.channelId ?? 'ch-1',
      channelName: userChannel?.name ?? currentUser?.name ?? 'You',
      channelAvatarUrl: userChannel?.avatarUrl ?? currentUser?.avatarUrl ?? 'https://picsum.photos/seed/you/64/64',
      tags: dto.tags ?? [],
      category: dto.category ?? '',
      isPublished: dto.isPublished ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    addMockUploaded(newVideo);
    console.log('[Mock] Video created and added to feed/studio:', newVideo.id, newVideo.title);
    return newVideo;
  }
  const { data } = await axiosInstance.post<Video>('/videos', dto);
  return normalizeVideo(data);
}

export async function updateVideo(id: string, dto: UpdateVideoDto): Promise<Video> {
  if (USE_MOCKS) {
    setMockUpdated(id, dto as Partial<Video>);
    const base = getMockUploaded().find((v) => v.id === id) ?? MOCK_VIDEOS.find((v) => v.id === id);
    return normalizeVideo({ ...base, ...getMockUpdated()[id] }, id);
  }
  const { data } = await axiosInstance.patch<Video>(`/videos/${id}`, dto);
  return normalizeVideo(data, id);
}

export async function deleteVideo(id: string): Promise<void> {
  if (USE_MOCKS) {
    addMockDeleted(id);
    return;
  }
  await axiosInstance.delete(`/videos/${id}`);
}

export async function uploadVideoFile(
  videoId: string,
  file: File,
  onProgress: (progress: number) => void
): Promise<void> {
  if (USE_MOCKS) {
    // Simulate upload progress over ~1.5 s
    await new Promise<void>((resolve) => {
      let progress = 0;
      const tick = setInterval(() => {
        progress = Math.min(progress + 10, 100);
        onProgress(progress);
        if (progress >= 100) {
          clearInterval(tick);
          resolve();
        }
      }, 150);
    });
    return;
  }
  const formData = new FormData();
  formData.append('file', file);
  await axiosInstance.post(`/videos/${videoId}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
}

export async function likeVideo(videoId: string): Promise<VideoLikeResponse> {
  if (USE_MOCKS) {
    const v = MOCK_VIDEOS.find((m) => m.id === videoId);
    return { likes: Math.floor((v?.views ?? 1000) * 0.05) + 1, dislikes: Math.floor((v?.views ?? 1000) * 0.002), userAction: 'like' };
  }
  const { data } = await axiosInstance.post<VideoLikeResponse>(`/videos/${videoId}/like`);
  return data;
}

export async function dislikeVideo(videoId: string): Promise<VideoLikeResponse> {
  if (USE_MOCKS) {
    const v = MOCK_VIDEOS.find((m) => m.id === videoId);
    return { likes: Math.floor((v?.views ?? 1000) * 0.05), dislikes: Math.floor((v?.views ?? 1000) * 0.002) + 1, userAction: 'dislike' };
  }
  const { data } = await axiosInstance.post<VideoLikeResponse>(`/videos/${videoId}/dislike`);
  return data;
}

export async function recordView(videoId: string): Promise<void> {
  if (USE_MOCKS) return;
  await axiosInstance.post(`/videos/${videoId}/view`);
}
