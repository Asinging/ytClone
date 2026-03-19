'use client';
import type { VideoPreview } from '@/types/video.types';
import VideoCard from './VideoCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

interface VideoGridProps {
 videos: VideoPreview[];
 isLoading?: boolean;
 skeletonCount?: number;
}

export default function VideoGrid({ videos, isLoading = false, skeletonCount = 12 }: VideoGridProps) {
 if (isLoading) {
  return (
   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
    {Array.from({ length: skeletonCount }).map((_, i) => (
     <SkeletonCard key={i} />
    ))}
   </div>
  );
 }

 if (videos.length === 0) {
  return (
   <div className="flex flex-col items-center justify-center py-20 text-center">
    <p className="text-lg font-medium text-gray-700 dark:text-gray-300">No videos found</p>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
     Try a different search or come back later.
    </p>
   </div>
  );
 }

 return (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
   {videos.map((video) => (
    <VideoCard key={video?.id} video={video} />
   ))}
  </div>
 );
}
