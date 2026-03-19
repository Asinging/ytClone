'use client';
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { fetchVideoFeed, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import ChannelHeader from '@/components/channel/ChannelHeader';
import ChannelTabs from '@/components/channel/ChannelTabs';
import VideoGrid from '@/components/video/VideoGrid';
import Spinner from '@/components/ui/Spinner';
import { formatDate } from '@/utils/formatDate';
import { formatViews } from '@/utils/formatViews';
import { useChannels } from '@/context/ChannelContext';

type Tab = 'Videos' | 'About';

export default function ChannelPage() {
 const params = useParams<{ channelId: string }>();
 const channelId = params?.channelId;
 const [activeTab, setActiveTab] = useState<Tab>('Videos');
 const { getChannelWithStats } = useChannels();

 const { data: feed, isLoading } = useQuery({
    queryKey: VIDEO_QUERY_KEYS.feed(),
    queryFn: () => fetchVideoFeed(),
 });

 const channel = useMemo(
    () => (channelId ? getChannelWithStats(channelId) : null),
    [channelId, getChannelWithStats],
 );

 const videos = useMemo(() => {
    const items = feed?.data ?? [];
    return items
        .filter((video) => video.channelId === channelId)
        .sort((a, b) => new Date(b.createdAt ?? '').getTime() - new Date(a.createdAt ?? '').getTime());
 }, [feed?.data, channelId]);

 if (isLoading) return <Spinner fullscreen />;
 if (!channel) {
    return (
     <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Channel not found</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
         We couldn&apos;t find the channel you were looking for.
        </p>
     </div>
    );
 }

 return (
  <div className="max-w-screen-xl mx-auto">
   <ChannelHeader channel={channel} />
   <ChannelTabs activeTab={activeTab} onChange={setActiveTab} />

   <div className="p-4 sm:p-6">
    {activeTab === 'Videos' && (
     <>
      <VideoGrid videos={videos} isLoading={isLoading} />
     </>
    )}
    {activeTab === 'About' && (
     <div className="max-w-2xl">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">About</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
       {channel.description || 'No description provided.'}
      </p>
      <div className="mt-6 flex flex-col gap-2 text-sm text-gray-600 dark:text-gray-400">
       <p>
        <span className="font-medium text-gray-900 dark:text-white">Joined:</span>{' '}
        {formatDate(channel.createdAt ?? '')}
       </p>
       <p>
        <span className="font-medium text-gray-900 dark:text-white">Total views:</span>{' '}
        {formatViews(channel.stats?.totalViews ?? 0)}
       </p>
       <p>
        <span className="font-medium text-gray-900 dark:text-white">Subscribers:</span>{' '}
        {(channel.stats?.subscriberCount ?? 0).toLocaleString()}
       </p>
       <p>
        <span className="font-medium text-gray-900 dark:text-white">Videos:</span>{' '}
        {channel.stats?.videoCount ?? 0}
       </p>
      </div>
     </div>
    )}
   </div>
  </div>
 );
}
