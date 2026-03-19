'use client';
import type { ChannelWithStats } from '@/types/channel.types';
import Avatar from '@/components/ui/Avatar';
import SubscribeButton from './SubscribeButton';
import { formatViews } from '@/utils/formatViews';

interface ChannelHeaderProps {
 channel: ChannelWithStats;
}

export default function ChannelHeader({ channel }: ChannelHeaderProps) {
 return (
  <div>
   {/* Banner */}
   <div className="relative h-32 sm:h-48 w-full overflow-hidden rounded-b-xl bg-gradient-to-r from-purple-600 to-indigo-600">
    {channel.bannerUrl && (
     <img
      src={channel.bannerUrl}
      alt="Channel banner"
      className="h-full w-full object-cover"
     />
    )}
   </div>

   {/* Channel info */}
   <div className="px-4 sm:px-6 pt-4 pb-2 flex flex-col sm:flex-row items-start sm:items-end gap-4">
    <div className="-mt-10 sm:-mt-14 ring-4 ring-white dark:ring-gray-950 rounded-full">
     <Avatar src={channel.avatarUrl} name={channel.name} size="lg" />
    </div>

    <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
     <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{channel.name}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{channel.handle}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
         {formatViews(channel.stats?.subscriberCount ?? 0).replace('views', 'subscribers')} ·{' '}
         {channel.stats?.videoCount ?? 0} videos
      </p>
     </div>
     <SubscribeButton
      channelId={channel.id}
      isSubscribed={channel.stats?.isSubscribed ?? false}
      subscriberCount={channel.stats?.subscriberCount ?? 0}
     />
    </div>
   </div>

   {channel.description && (
    <p className="px-4 sm:px-6 py-2 text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
     {channel.description}
    </p>
   )}
  </div>
 );
}
