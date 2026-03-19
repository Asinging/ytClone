'use client';
import { useCallback } from 'react';
import { useVideoFeed } from '@/hooks/useVideoFeed';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import VideoGrid from '@/components/video/VideoGrid';
import Spinner from '@/components/ui/Spinner';

export default function HomePage() {
   const {
      data,
      isLoading,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      error,
   } = useVideoFeed();

   const loadMore = useCallback(() => {
      void fetchNextPage();
   }, [fetchNextPage]);

   const { sentinelRef } = useInfiniteScroll({
      onLoadMore: loadMore,
      hasNextPage: hasNextPage ?? false,
      isFetchingNextPage,
   });

   const videos = data?.pages.flatMap((p) => p?.data) ?? [];

   if (error) {
      return (
         <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-lg font-medium text-red-600 dark:text-red-400">Failed to load videos</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
               Check your connection and try again.
            </p>
         </div>
      );
   }

   return (
      <div className="p-4 sm:p-6">
         <VideoGrid videos={videos} isLoading={isLoading && videos.length === 0} />
         <div ref={sentinelRef} className="mt-8 flex justify-center">
            {isFetchingNextPage && <Spinner size="md" />}
         </div>
      </div>
   );
}
