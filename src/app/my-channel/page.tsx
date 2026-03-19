'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Pencil, Trash2, Upload } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import Spinner from '@/components/ui/Spinner';
import { useChannels } from '@/context/ChannelContext';
import { getCurrentUser } from '@/lib/localAuth';
import { useUIStore } from '@/store/useUIStore';
import { deleteVideo, fetchVideoFeed, updateVideo, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import { formatDate } from '@/utils/formatDate';
import { formatViews } from '@/utils/formatViews';

export default function MyChannelPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { openModal } = useUIStore();
  const { ensureUserChannel, getMyChannel, updateChannel } = useChannels();

  const [isLoaded, setIsLoaded] = useState(false);
  const [editingChannelOpen, setEditingChannelOpen] = useState(false);
  const [editingVideoOpen, setEditingVideoOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [channelName, setChannelName] = useState('');
  const [channelHandle, setChannelHandle] = useState('');
  const [channelDescription, setChannelDescription] = useState('');
  const [channelBanner, setChannelBanner] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace('/login?returnUrl=%2Fmy-channel');
      return;
    }
    ensureUserChannel(user);
    setIsLoaded(true);
  }, [ensureUserChannel, router]);

  const myChannel = getMyChannel();

  useEffect(() => {
    setChannelName(myChannel?.name ?? '');
    setChannelHandle(myChannel?.handle ?? '');
    setChannelDescription(myChannel?.description ?? '');
    setChannelBanner(myChannel?.bannerUrl ?? '');
  }, [myChannel?.bannerUrl, myChannel?.description, myChannel?.handle, myChannel?.name]);

  const { data: feed, isLoading } = useQuery({
    queryKey: VIDEO_QUERY_KEYS.feed(),
    queryFn: () => fetchVideoFeed(),
    enabled: !!myChannel?.id,
  });

  const videos = useMemo(() => {
    if (!myChannel?.id) return [];
    return (feed?.data ?? []).filter((video) => video?.channelId === myChannel.id);
  }, [feed?.data, myChannel?.id]);

  const updateVideoMutation = useMutation({
    mutationFn: ({ id, title, description, thumbnailUrl }: { id: string; title: string; description: string; thumbnailUrl: string }) =>
      updateVideo(id, { title, description, thumbnailUrl }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.feed() });
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.studio() });
      setEditingVideoOpen(false);
      setEditingVideoId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteVideo(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.feed() });
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.studio() });
    },
  });

  const openEditVideo = (videoId: string) => {
    const selected = videos.find((item) => item.id === videoId);
    setEditingVideoId(videoId);
    setVideoTitle(selected?.title ?? '');
    setVideoDescription('');
    setVideoThumbnail(selected?.thumbnailUrl ?? '');
    setEditingVideoOpen(true);
  };

  const handleSaveChannel = () => {
    if (!myChannel?.id) return;
    updateChannel(myChannel.id, {
      name: channelName.trim() || myChannel.name,
      handle: channelHandle.trim() || myChannel.handle,
      description: channelDescription,
      bannerUrl: channelBanner.trim() || myChannel.bannerUrl,
    });
    setEditingChannelOpen(false);
  };

  const handleSaveVideo = () => {
    if (!editingVideoId) return;
    updateVideoMutation.mutate({
      id: editingVideoId,
      title: videoTitle,
      description: videoDescription,
      thumbnailUrl: videoThumbnail,
    });
  };

  const handleDeleteVideo = (videoId: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deleteMutation.mutate(videoId);
  };

  if (!isLoaded || (isLoading && !feed)) {
    return <Spinner fullscreen />;
  }

  if (!myChannel) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Channel not available</h2>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-screen-xl mx-auto flex flex-col gap-6">
      <section className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="h-40 w-full bg-gradient-to-r from-purple-600 to-indigo-600">
          {myChannel?.bannerUrl && (
            <img src={myChannel.bannerUrl} alt="Channel banner" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={myChannel?.avatarUrl ?? null} name={myChannel?.name ?? 'My Channel'} size="lg" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{myChannel?.name ?? 'My Channel'}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{myChannel?.handle ?? ''}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {(myChannel?.stats?.subscriberCount ?? 0).toLocaleString()} subscribers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setEditingChannelOpen(true)}>
              Edit Channel
            </Button>
            <Button variant="primary" onClick={() => openModal('upload')}>
              <Upload className="h-4 w-4" />
              Upload Video
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Uploaded videos</h2>

        {videos.length === 0 ? (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-10 text-center bg-white dark:bg-gray-900">
            <p className="text-lg font-medium text-gray-800 dark:text-gray-100">No videos uploaded yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Upload your first video to populate your channel.
            </p>
            <Button className="mt-4" onClick={() => openModal('upload')}>
              <Upload className="h-4 w-4" />
              Upload Video
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3 text-left">Thumbnail</th>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Views</th>
                  <th className="px-4 py-3 text-left">Likes</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {videos.map((video) => (
                  <tr key={video?.id}>
                    <td className="px-4 py-3">
                      <img
                        src={video?.thumbnailUrl ?? ''}
                        alt={video?.title ?? 'Video thumbnail'}
                        className="h-14 w-24 rounded object-cover"
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-900 dark:text-gray-100 font-medium">{video?.title ?? ''}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatViews(video?.views ?? 0)}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">0</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(video?.createdAt ?? '')}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">Published</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="icon" size="sm" onClick={() => router.push(`/watch/${video?.id ?? ''}`)}>
                          <Eye className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button variant="icon" size="sm" onClick={() => openEditVideo(video?.id ?? '')}>
                          <Pencil className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                        </Button>
                        <Button variant="icon" size="sm" onClick={() => handleDeleteVideo(video?.id ?? '', video?.title ?? 'Untitled')}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={editingChannelOpen} onClose={() => setEditingChannelOpen(false)} title="Edit Channel">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Channel Name</label>
            <input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Handle</label>
            <input
              value={channelHandle}
              onChange={(e) => setChannelHandle(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
            <textarea
              value={channelDescription}
              onChange={(e) => setChannelDescription(e.target.value)}
              rows={4}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Banner URL</label>
            <input
              value={channelBanner}
              onChange={(e) => setChannelBanner(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
              placeholder="https://..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditingChannelOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveChannel}>Save</Button>
          </div>
        </div>
      </Modal>

      <Modal open={editingVideoOpen} onClose={() => setEditingVideoOpen(false)} title="Edit Video">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
            <input
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
            <textarea
              value={videoDescription}
              onChange={(e) => setVideoDescription(e.target.value)}
              rows={4}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Thumbnail URL</label>
            <input
              value={videoThumbnail}
              onChange={(e) => setVideoThumbnail(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
              placeholder="https://..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditingVideoOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveVideo} isLoading={updateVideoMutation.isPending}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
