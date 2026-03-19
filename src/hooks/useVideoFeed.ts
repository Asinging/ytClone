import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { fetchVideoFeed, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import type { PaginatedVideos } from '@/types/video.types';

export function useVideoFeed() {
  return useInfiniteQuery<
    PaginatedVideos,
    Error,
    InfiniteData<PaginatedVideos, string | undefined>,
    ReturnType<typeof VIDEO_QUERY_KEYS.feed>,
    string | undefined
  >({
    queryKey: VIDEO_QUERY_KEYS.feed(),
    queryFn: ({ pageParam }) => fetchVideoFeed(pageParam),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
