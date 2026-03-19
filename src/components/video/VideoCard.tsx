'use client';

import Link from 'next/link';
import type { VideoPreview } from '@/types/video.types';
import Avatar from '@/components/ui/Avatar';
import DownloadButton from '@/components/video/DownloadButton';
import { formatViews } from '@/utils/formatViews';
import { formatDuration } from '@/utils/formatDuration';
import { formatDate } from '@/utils/formatDate';

interface VideoCardProps {
 video: VideoPreview;
}

export default function VideoCard({ video }: VideoCardProps) {
 const videoMeta = [formatViews(video?.views ?? 0), formatDate(video?.createdAt)].filter(Boolean).join(' · ');

 return (
  <div className="flex flex-col gap-3 group">
   {/* Thumbnail */}
   <Link href={`/watch/${video?.id ?? ''}`} className="relative block aspect-video w-full overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-800">
    <img
     src={video?.thumbnailUrl ?? ''}
     alt={video?.title ?? 'Video thumbnail'}
     className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
     loading="lazy"
    />
    <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
     {formatDuration(video?.duration ?? 0)}
    </span>
   </Link>

    <div className="flex gap-3">
    <Link href={`/channel/${video?.channelId ?? ''}`} className="flex-shrink-0">
     <Avatar src={video?.channelAvatarUrl ?? undefined} name={video?.channelName ?? ''} size="sm" />
    </Link>
    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
     <Link
      href={`/watch/${video?.id ?? ''}`}
      className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white leading-snug hover:text-gray-600 dark:hover:text-gray-300"
     >
      {video?.title ?? ''}
     </Link>
     <Link
      href={`/channel/${video?.channelId ?? ''}`}
      className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
     >
      {video?.channelName ?? ''}
     </Link>
     <p className="text-xs text-gray-500 dark:text-gray-400">
      {videoMeta}
     </p>
    </div>
    <DownloadButton
     videoId={video?.id ?? ''}
     title={video?.title}
     thumbnailUrl={video?.thumbnailUrl}
     variant="icon"
     className="-mr-1 self-start mt-0.5 flex-shrink-0"
    />
   </div>
  </div>
 );
}
