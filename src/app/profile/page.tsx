'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Edit3, LogOut } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import VideoGrid from '@/components/video/VideoGrid';
import { fetchVideoFeed, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import { useAuthStore } from '@/store/useAuthStore';
import { useChannels } from '@/context/ChannelContext';
import {
  clearCurrentUser,
  getCurrentUser,
  updateLocalUser,
  type LocalUserRecord,
} from '@/lib/localAuth';
import { formatDate } from '@/utils/formatDate';

export default function ProfilePage() {
  const router = useRouter();
  const { logout, setUser } = useAuthStore();
  const { ensureUserChannel, getMyChannel } = useChannels();
  const [localUser, setLocalUser] = useState<LocalUserRecord | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace('/login?returnUrl=%2Fprofile');
      return;
    }
    setLocalUser(user);
    setName(user?.name ?? '');
    setAvatarUrl(user?.avatarUrl ?? '');
    ensureUserChannel(user);
  }, [ensureUserChannel, router]);

  const { data: feed, isLoading } = useQuery({
    queryKey: VIDEO_QUERY_KEYS.feed(),
    queryFn: () => fetchVideoFeed(),
    enabled: !!localUser,
  });

  const myChannel = getMyChannel();

  const uploadedVideos = useMemo(() => {
    const channelId = myChannel?.id;
    if (!channelId) return [];
    return (feed?.data ?? []).filter((video) => video?.channelId === channelId);
  }, [feed?.data, myChannel?.id]);

  const handleSave = () => {
    if (!localUser?.id) return;

    updateLocalUser(localUser.id, {
      name: name.trim() || localUser.name,
      avatarUrl: avatarUrl.trim() || null,
    });

    const updated = getCurrentUser();
    if (updated) {
      setLocalUser(updated);
      setUser({
        id: updated.id,
        username: updated.name,
        email: updated.email,
        avatarUrl: updated.avatarUrl,
        channelId: updated.channelId,
        createdAt: updated.createdAt,
      });
      setEditOpen(false);
    }
  };

  const handleLogout = () => {
    clearCurrentUser();
    logout();
    router.push('/login');
  };

  if (!localUser) {
    return null;
  }

  return (
    <div className="p-4 sm:p-6 max-w-screen-xl mx-auto flex flex-col gap-8">
      <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={localUser?.avatarUrl ?? null} name={localUser?.name ?? 'User'} size="lg" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{localUser?.name ?? 'User'}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{localUser?.email ?? ''}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Joined {formatDate(localUser?.createdAt ?? '')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setEditOpen(true)}>
              <Edit3 className="h-4 w-4" />
              Edit Profile
            </Button>
            <Button variant="danger" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your uploaded videos</h2>
          {myChannel?.id && (
            <Link href="/my-channel" className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
              Manage in My Channel
            </Link>
          )}
        </div>
        <VideoGrid videos={uploadedVideos} isLoading={isLoading} />
      </section>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Your name"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Image URL (optional)</label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="https://..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
