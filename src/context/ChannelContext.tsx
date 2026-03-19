'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { MOCK_VIDEOS } from '@/mocks/videos';
import type { Channel, ChannelWithStats } from '@/types/channel.types';
import type { Video, VideoPreview } from '@/types/video.types';
import {
  getCurrentUser,
  setCurrentUser,
  setUsers,
  syncUserRecord,
  getUsers,
  type LocalUserRecord,
} from '@/lib/localAuth';

const CHANNELS_KEY = 'channels';
const CHANNEL_NOTIFICATIONS_KEY = 'channelNotifications';
const NOTIFICATIONS_KEY = 'notifications';
const LS_UPLOADED = 'yt-uploaded-videos';
const LS_DELETED = 'yt-deleted-video-ids';
const LS_UPDATED = 'yt-updated-videos';

interface NotificationItem {
  id: string;
  channelId: string;
  message: string;
  createdAt: string;
}

interface ChannelContextValue {
  channels: Channel[];
  channelNotifications: Record<string, boolean>;
  notifications: NotificationItem[];
  ensureUserChannel: (user?: LocalUserRecord | null) => Channel | null;
  getChannelWithStats: (channelId: string) => ChannelWithStats | null;
  getSubscribedChannels: () => ChannelWithStats[];
  getMyChannel: () => ChannelWithStats | null;
  isSubscribed: (channelId: string) => boolean;
  subscribe: (channelId: string) => boolean;
  unsubscribe: (channelId: string) => boolean;
  toggleChannelNotifications: (channelId: string) => boolean;
  updateChannel: (channelId: string, updates: Partial<Channel>) => void;
  publishVideoNotification: (channelId: string, videoTitle: string) => void;
}

const ChannelContext = createContext<ChannelContextValue | null>(null);

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function makeHandle(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 20);
  return `@${slug || 'channel'}`;
}

function hashToNumber(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) - hash) + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function seedChannelsFromMockVideos(): Channel[] {
  const map = new Map<string, Channel>();

  MOCK_VIDEOS.forEach((video) => {
    if (map.has(video.channelId)) return;
    const subscriberCount = (hashToNumber(video.channelId) % 850000) + 1200;
    map.set(video.channelId, {
      id: video.channelId,
      name: video.channelName,
      handle: makeHandle(video.channelName),
      avatarUrl: video.channelAvatarUrl ?? null,
      bannerUrl: `https://picsum.photos/seed/banner-${video.channelId}/1200/260`,
      description: `${video.channelName} shares videos on ${video.category ?? 'various topics'}.`,
      createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
      ownerId: `seed-owner-${video.channelId}`,
      subscriberCount,
    });
  });

  if (map.size < 3) {
    const fallback: Channel[] = [
      {
        id: 'ch-seed-1',
        name: 'CodeCanvas',
        handle: '@codecanvas',
        avatarUrl: null,
        bannerUrl: 'https://picsum.photos/seed/ch-seed-1/1200/260',
        description: 'Practical coding tutorials and architecture walkthroughs.',
        createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
        ownerId: 'seed-owner-1',
        subscriberCount: 12400,
      },
      {
        id: 'ch-seed-2',
        name: 'PixelStories',
        handle: '@pixelstories',
        avatarUrl: null,
        bannerUrl: 'https://picsum.photos/seed/ch-seed-2/1200/260',
        description: 'UI inspiration, design systems, and frontend polish.',
        createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
        ownerId: 'seed-owner-2',
        subscriberCount: 23300,
      },
      {
        id: 'ch-seed-3',
        name: 'DevSprint',
        handle: '@devsprint',
        avatarUrl: null,
        bannerUrl: 'https://picsum.photos/seed/ch-seed-3/1200/260',
        description: 'Fast-paced dev updates, tools, and workflows.',
        createdAt: new Date('2023-01-01T00:00:00.000Z').toISOString(),
        ownerId: 'seed-owner-3',
        subscriberCount: 17800,
      },
    ];

    fallback.forEach((channel) => {
      if (!map.has(channel.id)) {
        map.set(channel.id, channel);
      }
    });
  }

  return Array.from(map.values());
}

function toPreview(video: Video | VideoPreview): VideoPreview {
  return {
    id: video.id,
    title: video.title,
    thumbnailUrl: video.thumbnailUrl,
    duration: (video as Video).duration ?? (video as VideoPreview).duration ?? 0,
    views: (video as Video).views ?? (video as VideoPreview).views ?? 0,
    channelId: video.channelId,
    channelName: video.channelName,
    channelAvatarUrl: video.channelAvatarUrl,
    createdAt: video.createdAt,
    category: (video as Video).category ?? (video as VideoPreview).category,
  };
}

function getAllVideosFromStorage(): VideoPreview[] {
  if (typeof window === 'undefined') return [];

  const deletedIds = safeParse<string[]>(localStorage.getItem(LS_DELETED), []);
  const updated = safeParse<Record<string, Partial<Video>>>(localStorage.getItem(LS_UPDATED), {});
  const uploaded = safeParse<Video[]>(localStorage.getItem(LS_UPLOADED), []);

  const base = MOCK_VIDEOS
    .filter((video) => !deletedIds.includes(video.id))
    .map((video) => ({ ...video, ...(updated[video.id] ?? {}) }))
    .map((video) => toPreview(video as VideoPreview));

  const uploadedVideos = uploaded
    .filter((video) => !deletedIds.includes(video.id))
    .map((video) => ({ ...video, ...(updated[video.id] ?? {}) }))
    .map((video) => toPreview(video));

  return [...uploadedVideos, ...base];
}

export function ChannelProvider({ children }: { children: React.ReactNode }) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelNotifications, setChannelNotifications] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [authTick, setAuthTick] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedChannels = safeParse<Channel[]>(localStorage.getItem(CHANNELS_KEY), []);
    const nextChannels = savedChannels.length > 0 ? savedChannels : seedChannelsFromMockVideos();

    setChannels(nextChannels);
    setChannelNotifications(safeParse<Record<string, boolean>>(localStorage.getItem(CHANNEL_NOTIFICATIONS_KEY), {}));
    setNotifications(safeParse<NotificationItem[]>(localStorage.getItem(NOTIFICATIONS_KEY), []));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CHANNELS_KEY, JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CHANNEL_NOTIFICATIONS_KEY, JSON.stringify(channelNotifications));
  }, [channelNotifications]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onAuthChange = () => {
      setAuthTick((prev) => prev + 1);
    };

    window.addEventListener('yt-auth-changed', onAuthChange);
    return () => window.removeEventListener('yt-auth-changed', onAuthChange);
  }, []);

  const currentUser = useMemo(() => getCurrentUser(), [authTick]);

  const ensureUserChannel = useCallback((userArg?: LocalUserRecord | null): Channel | null => {
    const user = userArg ?? getCurrentUser();
    if (!user) return null;

    const existing = channels.find((channel) => channel.ownerId === user.id);
    if (existing) {
      if (user.channelId !== existing.id) {
        const nextUser = { ...user, channelId: existing.id };
        syncUserRecord(nextUser);
      }
      return existing;
    }

    const channelId = user.channelId ?? `user-channel-${user.id}`;
    const nextChannel: Channel = {
      id: channelId,
      name: user.name,
      handle: makeHandle(user.name),
      avatarUrl: user.avatarUrl,
      bannerUrl: `https://picsum.photos/seed/${channelId}-banner/1200/260`,
      description: `${user.name}'s channel`,
      createdAt: user.createdAt,
      ownerId: user.id,
      subscriberCount: 0,
    };

    setChannels((prev) => [nextChannel, ...prev]);

    const nextUser = { ...user, channelId };
    syncUserRecord(nextUser);

    return nextChannel;
  }, [channels]);

  const getChannelWithStats = useCallback((channelId: string): ChannelWithStats | null => {
    const channel = channels.find((item) => item.id === channelId);
    if (!channel) return null;

    const channelVideos = getAllVideosFromStorage().filter((video) => video.channelId === channelId);
    const totalViews = channelVideos.reduce((acc, video) => acc + (video.views ?? 0), 0);
    const isSubscribed = currentUser?.subscribedChannels?.includes(channelId) ?? false;

    return {
      ...channel,
      stats: {
        subscriberCount: channel.subscriberCount ?? 0,
        videoCount: channelVideos.length,
        totalViews,
        isSubscribed,
      },
    };
  }, [channels, currentUser?.subscribedChannels]);

  const isSubscribed = useCallback((channelId: string) => {
    return currentUser?.subscribedChannels?.includes(channelId) ?? false;
  }, [currentUser?.subscribedChannels]);

  const subscribe = useCallback((channelId: string) => {
    const user = getCurrentUser();
    if (!user) return false;

    const current = user.subscribedChannels ?? [];
    if (current.includes(channelId)) return true;

    const updatedUser: LocalUserRecord = {
      ...user,
      subscribedChannels: [...current, channelId],
    };

    syncUserRecord(updatedUser);
    setChannels((prev) => prev.map((channel) => (
      channel.id === channelId
        ? { ...channel, subscriberCount: (channel.subscriberCount ?? 0) + 1 }
        : channel
    )));
    setAuthTick((prev) => prev + 1);
    return true;
  }, []);

  const unsubscribe = useCallback((channelId: string) => {
    const user = getCurrentUser();
    if (!user) return false;

    const current = user.subscribedChannels ?? [];
    if (!current.includes(channelId)) return true;

    const updatedUser: LocalUserRecord = {
      ...user,
      subscribedChannels: current.filter((id) => id !== channelId),
    };

    syncUserRecord(updatedUser);
    setChannels((prev) => prev.map((channel) => (
      channel.id === channelId
        ? { ...channel, subscriberCount: Math.max(0, (channel.subscriberCount ?? 0) - 1) }
        : channel
    )));
    setAuthTick((prev) => prev + 1);
    return true;
  }, []);

  const toggleChannelNotifications = useCallback((channelId: string) => {
    let nextValue = false;
    setChannelNotifications((prev) => {
      nextValue = !(prev[channelId] ?? false);
      return { ...prev, [channelId]: nextValue };
    });
    return nextValue;
  }, []);

  const updateChannel = useCallback((channelId: string, updates: Partial<Channel>) => {
    setChannels((prev) => prev.map((channel) => (
      channel.id === channelId
        ? { ...channel, ...updates }
        : channel
    )));

    const user = getCurrentUser();
    if (!user) return;

    const channel = channels.find((item) => item.id === channelId);
    if (channel?.ownerId !== user.id) return;

    const nextUser = {
      ...user,
      name: updates.name ?? user.name,
      avatarUrl: updates.avatarUrl ?? user.avatarUrl,
    };
    setCurrentUser(nextUser);

    const allUsers = getUsers();
    const nextUsers = allUsers.map((item) => (item.id === user.id ? nextUser : item));
    setUsers(nextUsers);
    setAuthTick((prev) => prev + 1);
  }, [channels]);

  const publishVideoNotification = useCallback((channelId: string, videoTitle: string) => {
    const user = getCurrentUser();
    const isChannelSubscribed = user?.subscribedChannels?.includes(channelId) ?? false;
    const isNotificationOn = channelNotifications[channelId] ?? false;
    if (!isChannelSubscribed || !isNotificationOn) return;

    const channelName = channels.find((channel) => channel.id === channelId)?.name ?? 'Channel';
    const nextItem: NotificationItem = {
      id: `notif-${Date.now()}`,
      channelId,
      message: `New video from ${channelName}: ${videoTitle}`,
      createdAt: new Date().toISOString(),
    };

    setNotifications((prev) => [nextItem, ...prev].slice(0, 100));
  }, [channelNotifications, channels]);

  const getSubscribedChannels = useCallback(() => {
    const ids = currentUser?.subscribedChannels ?? [];
    return ids
      .map((id) => getChannelWithStats(id))
      .filter((channel): channel is ChannelWithStats => !!channel);
  }, [currentUser?.subscribedChannels, getChannelWithStats]);

  const getMyChannel = useCallback(() => {
    if (!currentUser?.id) return null;
    const myChannel = channels.find((channel) => channel.ownerId === currentUser.id);
    if (!myChannel?.id) return null;
    return getChannelWithStats(myChannel.id);
  }, [channels, currentUser?.id, getChannelWithStats]);

  const value = useMemo<ChannelContextValue>(() => ({
    channels,
    channelNotifications,
    notifications,
    ensureUserChannel,
    getChannelWithStats,
    getSubscribedChannels,
    getMyChannel,
    isSubscribed,
    subscribe,
    unsubscribe,
    toggleChannelNotifications,
    updateChannel,
    publishVideoNotification,
  }), [
    channels,
    channelNotifications,
    notifications,
    ensureUserChannel,
    getChannelWithStats,
    getSubscribedChannels,
    getMyChannel,
    isSubscribed,
    subscribe,
    unsubscribe,
    toggleChannelNotifications,
    updateChannel,
    publishVideoNotification,
  ]);

  return (
    <ChannelContext.Provider value={value}>
      {children}
    </ChannelContext.Provider>
  );
}

export function useChannels() {
  const context = useContext(ChannelContext);
  if (!context) {
    throw new Error('useChannels must be used within ChannelProvider');
  }
  return context;
}
