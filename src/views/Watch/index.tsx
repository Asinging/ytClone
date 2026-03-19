'use client';
import { useParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchVideoById, recordView, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import VideoPlayer from '@/components/video/VideoPlayer';
import VideoInfo from '@/components/video/VideoInfo';
import DownloadButton from '@/components/video/DownloadButton';
import CommentSection from '@/components/comment/CommentSection';
import RelatedVideos from '@/components/video/RelatedVideos';
import Spinner from '@/components/ui/Spinner';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useEffect } from 'react';

export default function WatchPage() {
 const params = useParams<{ videoId: string }>();
 const videoId = params?.videoId;
 const addToHistory = useHistoryStore((s) => s.addToHistory);

 const { data: video, isLoading, error } = useQuery({
  queryKey: VIDEO_QUERY_KEYS.detail(videoId ?? ''),
  queryFn: () => fetchVideoById(videoId ?? ''),
  enabled: !!videoId,
 });

 const viewMutation = useMutation({ mutationFn: recordView });

 useEffect(() => {
  if (videoId) viewMutation.mutate(videoId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [videoId]);

 useEffect(() => {
  if (video?.id) {
   addToHistory({
    id: video.id,
    title: video.title,
    thumbnailUrl: video.thumbnailUrl,
    duration: video.duration,
    views: video.views,
    channelId: video.channelId,
    channelName: video.channelName,
    channelAvatarUrl: video.channelAvatarUrl,
    createdAt: video.createdAt,
    category: video.category,
   });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [video?.id]);

 if (isLoading) return <Spinner fullscreen />;

 if (error || !video) {
  return (
   <div className="flex flex-col items-center justify-center py-20 text-center">
    <p className="text-lg font-semibold text-red-500">Video not found</p>
   </div>
  );
 }

 return (
  <div className="flex flex-col xl:flex-row gap-6 p-4 sm:p-6 max-w-screen-2xl mx-auto">
   {/* Main content */}
   <div className="flex-1 min-w-0 flex flex-col gap-5">
    <VideoPlayer src={video.videoUrl} hlsSrc={video.hlsUrl} poster={video.thumbnailUrl} />
    <VideoInfo video={video} />
    <div className="flex">
     <DownloadButton
      videoId={video.id}
      videoUrl={video?.videoUrl}
      title={video?.title}
      thumbnailUrl={video?.thumbnailUrl}
      variant="label"
     />
    </div>
    <hr className="border-gray-200 dark:border-gray-700" />
    <CommentSection videoId={video.id} />
   </div>

   {/* Sidebar: related videos */}
   <aside className="w-full xl:w-96 flex-shrink-0">
    <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Up next</h2>
    <RelatedVideos currentVideoId={video.id} />
   </aside>
  </div>
 );
}
