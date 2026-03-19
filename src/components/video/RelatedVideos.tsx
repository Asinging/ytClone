'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { fetchVideoFeed, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import { formatViews } from '@/utils/formatViews';
import { formatDuration } from '@/utils/formatDuration';
import { formatDate } from '@/utils/formatDate';
import Avatar from '@/components/ui/Avatar';
import SkeletonCard from '@/components/ui/SkeletonCard';

interface RelatedVideosProps {
 currentVideoId: string;
}

export default function RelatedVideos({ currentVideoId }: RelatedVideosProps) {
 const { data, isLoading } = useQuery({
  queryKey: VIDEO_QUERY_KEYS.feed(),
  queryFn: () => fetchVideoFeed(),
 });

 const allVideos = (data?.data ?? []).filter((v) => v?.id !== currentVideoId);
 const [upNext, ...queueVideos] = allVideos.slice(0, 15);

 if (isLoading) {
  return (
   <div className="flex flex-col gap-4">
    {Array.from({ length: 8 }).map((_, i) => (
     <SkeletonCard key={i} />
    ))}
   </div>
  );
 }

 return (
  <div className="flex flex-col gap-4">
   {/* Up Next — featured */}
   {upNext && (
    <div>
     <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
      Up Next
     </p>
     <Link
      href={`/watch/${upNext.id ?? ''}`}
      className="block group"
     >
      <div className="relative aspect-video rounded-xl overflow-hidden mb-2 bg-gray-200 dark:bg-gray-700">
       <img
        src={upNext.thumbnailUrl ?? ''}
        alt={upNext.title ?? ''}
        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
        loading="lazy"
       />
       <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
        {formatDuration(upNext.duration)}
       </span>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug mb-1 group-hover:text-gray-600 dark:group-hover:text-gray-300">
       {upNext.title ?? ''}
      </h3>
      <div className="flex items-center gap-1.5 mb-0.5">
       <Avatar src={upNext.channelAvatarUrl ?? undefined} name={upNext.channelName ?? ''} size="xs" />
       <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{upNext.channelName ?? ''}</span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
       {[formatViews(upNext.views), formatDate(upNext.createdAt)].filter(Boolean).join(' · ')}
      </p>
     </Link>
    </div>
   )}

   {/* Related queue */}
   {queueVideos.length > 0 && (
    <div className="flex flex-col gap-2">
     <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
      Related
     </p>
     {queueVideos.map((video, index) => {
      const videoMeta = [formatViews(video?.views), formatDate(video?.createdAt)].filter(Boolean).join(' · ');
      return (
       <Link
        key={video?.id || `rel-${index}`}
        href={`/watch/${video?.id ?? ''}`}
        className="flex gap-2 group hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl p-1.5 transition-colors"
       >
        <div className="relative w-36 flex-shrink-0 aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
         <img
          src={video?.thumbnailUrl ?? ''}
          alt={video?.title ?? ''}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
          loading="lazy"
         />
         <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-xs text-white">
          {formatDuration(video?.duration)}
         </span>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0 justify-center">
         <p className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white leading-snug">
          {video?.title ?? ''}
         </p>
         <div className="flex items-center gap-1 mt-0.5">
          <Avatar src={video?.channelAvatarUrl ?? undefined} name={video?.channelName ?? ''} size="xs" />
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{video?.channelName ?? ''}</span>
         </div>
         <p className="text-xs text-gray-500 dark:text-gray-400">{videoMeta}</p>
        </div>
       </Link>
      );
     })}
    </div>
   )}
  </div>
 );
}
