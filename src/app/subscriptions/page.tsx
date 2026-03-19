'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import VideoGrid from '@/components/video/VideoGrid';
import { useChannels } from '@/context/ChannelContext';
import { getCurrentUser } from '@/lib/localAuth';
import { fetchVideoFeed, VIDEO_QUERY_KEYS } from '@/api/videoApi';

export default function SubscriptionsPage() {
  const router = useRouter();
  const { getSubscribedChannels, unsubscribe } = useChannels();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace('/login?returnUrl=%2Fsubscriptions');
    }
  }, [router]);

  const subscribedChannels = getSubscribedChannels();

  const { data: feed, isLoading } = useQuery({
    queryKey: VIDEO_QUERY_KEYS.feed(),
    queryFn: () => fetchVideoFeed(),
    enabled: subscribedChannels.length > 0,
  });

  const latestVideos = useMemo(() => {
    const ids = new Set(subscribedChannels.map((channel) => channel?.id));
    return (feed?.data ?? [])
      .filter((video) => ids.has(video?.channelId))
      .sort((a, b) => new Date(b?.createdAt ?? '').getTime() - new Date(a?.createdAt ?? '').getTime());
  }, [feed?.data, subscribedChannels]);

  if (subscribedChannels.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">No subscriptions yet</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Subscribe to channels to see them here.
        </p>
        <Link href="/">
          <Button variant="primary">Browse channels</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-screen-xl mx-auto flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subscriptions</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subscribedChannels.map((channel) => (
            <div key={channel?.id} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
              <Link href={`/channel/${channel?.id ?? ''}`} className="block h-24 bg-gradient-to-r from-indigo-500 to-purple-600">
                {channel?.bannerUrl && (
                  <img src={channel.bannerUrl} alt="Channel banner" className="h-full w-full object-cover" />
                )}
              </Link>
              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Avatar src={channel?.avatarUrl ?? null} name={channel?.name ?? 'Channel'} size="sm" />
                  <div>
                    <Link href={`/channel/${channel?.id ?? ''}`} className="font-semibold text-gray-900 dark:text-white hover:underline">
                      {channel?.name ?? 'Channel'}
                    </Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{channel?.handle ?? ''}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {(channel?.stats?.subscriberCount ?? 0).toLocaleString()} subscribers
                </p>

                <Button variant="ghost" className="border border-gray-300 dark:border-gray-600" onClick={() => unsubscribe(channel?.id ?? '')}>
                  Unsubscribe
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Latest videos</h2>
        <VideoGrid videos={latestVideos} isLoading={isLoading} />
      </section>
    </div>
  );
}
