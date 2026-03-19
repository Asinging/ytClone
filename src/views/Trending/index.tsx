'use client';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { fetchTrendingVideos, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import { formatViews } from '@/utils/formatViews';
import { formatDuration } from '@/utils/formatDuration';
import { formatDate } from '@/utils/formatDate';
import Avatar from '@/components/ui/Avatar';
import Spinner from '@/components/ui/Spinner';
import type { VideoPreview } from '@/types/video.types';
import cn from '@/utils/cn';

function TrendingRow({ video, rank }: { video: VideoPreview; rank: number }) {
 const meta = [formatViews(video.views), formatDate(video.createdAt)].filter(Boolean).join(' · ');

 return (
  <Link
   href={`/watch/${video.id}`}
   className="flex gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-xl transition-colors group"
  >
   {/* Rank */}
   <div
    className={cn(
     'flex-shrink-0 w-10 text-2xl font-bold text-center self-center',
     rank <= 3 ? 'text-red-500' : 'text-gray-300 dark:text-gray-600'
    )}
   >
    {rank}
   </div>

   {/* Thumbnail */}
   <div className="relative w-44 flex-shrink-0 aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700">
    <img
     src={video.thumbnailUrl ?? ''}
     alt={video.title ?? ''}
     className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
     loading="lazy"
    />
    <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
     {formatDuration(video.duration)}
    </span>
   </div>

   {/* Info */}
   <div className="flex-1 min-w-0 flex flex-col gap-1.5 justify-center">
    <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug group-hover:text-gray-600 dark:group-hover:text-gray-300">
     {video.title ?? ''}
    </h3>
    <div className="flex items-center gap-1.5">
     <Avatar src={video.channelAvatarUrl ?? undefined} name={video.channelName ?? ''} size="xs" />
     <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{video.channelName ?? ''}</span>
    </div>
    <p className="text-xs text-gray-500 dark:text-gray-400">{meta}</p>
    {video.category && (
     <span className="inline-flex items-center self-start px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
      {video.category}
     </span>
    )}
   </div>
  </Link>
 );
}

export default function TrendingPage() {
 const { data, isLoading } = useQuery({
  queryKey: VIDEO_QUERY_KEYS.trending(),
  queryFn: fetchTrendingVideos,
 });

 const videos = data?.data ?? [];

 return (
  <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
   <div className="flex items-center gap-3 mb-8">
    <div className="p-2.5 bg-red-100 dark:bg-red-900/30 rounded-xl">
     <TrendingUp className="h-6 w-6 text-red-600 dark:text-red-400" />
    </div>
    <div>
     <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trending</h1>
     <p className="text-sm text-gray-500 dark:text-gray-400">Most-watched videos right now</p>
    </div>
   </div>

   {isLoading ? (
    <div className="flex justify-center py-20">
     <Spinner size="lg" />
    </div>
   ) : (
    <div className="max-w-4xl flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
     {videos.map((video, index) => (
      <TrendingRow key={video.id} video={video} rank={index + 1} />
     ))}
    </div>
   )}
  </div>
 );
}
