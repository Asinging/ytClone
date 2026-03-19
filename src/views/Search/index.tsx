'use client';
import { useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { searchVideos, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import type { PaginatedVideos } from '@/types/video.types';
import VideoGrid from '@/components/video/VideoGrid';
import Spinner from '@/components/ui/Spinner';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { Search } from 'lucide-react';

export default function SearchPage() {
 const searchParams = useSearchParams();
 const query = searchParams?.get('q') ?? '';

 const {
  data,
  isLoading,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  error,
 } = useInfiniteQuery<
  PaginatedVideos,
  Error,
  InfiniteData<PaginatedVideos, string | undefined>,
  ReturnType<typeof VIDEO_QUERY_KEYS.search>,
  string | undefined
 >({
  queryKey: VIDEO_QUERY_KEYS.search(query),
  queryFn: ({ pageParam }) => searchVideos(query, pageParam),
  initialPageParam: undefined,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  enabled: !!query,
 });

 const loadMore = useCallback(() => { void fetchNextPage(); }, [fetchNextPage]);

 const { sentinelRef } = useInfiniteScroll({
  onLoadMore: loadMore,
  hasNextPage: hasNextPage ?? false,
  isFetchingNextPage,
 });

 const videos = data?.pages.flatMap((page) => page.data) ?? [];

 return (
  <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
   {query ? (
    <>
     <div className="flex items-center gap-2 mb-6">
      <Search className="h-5 w-5 text-gray-500 dark:text-gray-400" />
      <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
       Results for <span className="italic">&ldquo;{query}&rdquo;</span>
      </h1>
     </div>
     {error && (
      <p className="text-red-500 mb-4">Failed to load results.</p>
     )}
     <VideoGrid videos={videos} isLoading={isLoading} />
     <div ref={sentinelRef} className="mt-8 flex justify-center">
      {isFetchingNextPage && <Spinner size="md" />}
     </div>
    </>
   ) : (
    <div className="flex flex-col items-center justify-center py-20 text-center">
     <Search className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
     <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
      Search for videos
     </p>
     <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
      Enter a keyword in the search bar above.
     </p>
    </div>
   )}
  </div>
 );
}
