'use client';
import { History, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useHistoryStore } from '@/store/useHistoryStore';
import { formatDate } from '@/utils/formatDate';
import { formatViews } from '@/utils/formatViews';
import { formatDuration } from '@/utils/formatDuration';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';

export default function HistoryPage() {
 const { entries, removeFromHistory, clearHistory } = useHistoryStore();

 if (entries.length === 0) {
  return (
   <div className="flex flex-col items-center justify-center py-24 text-center p-6">
    <div className="p-5 bg-gray-100 dark:bg-gray-800 rounded-full mb-5">
     <History className="h-12 w-12 text-gray-400 dark:text-gray-500" />
    </div>
    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">No watch history</h2>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
     Videos you watch will appear here. Start exploring to build your history.
    </p>
   </div>
  );
 }

 return (
  <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
   <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-3">
     <div className="p-2.5 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
      <History className="h-6 w-6 text-amber-600 dark:text-amber-400" />
     </div>
     <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Watch History</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">
       {entries.length} video{entries.length !== 1 ? 's' : ''} watched
      </p>
     </div>
    </div>
    <Button
     variant="ghost"
     size="sm"
     onClick={() => { if (window.confirm('Clear all watch history?')) clearHistory(); }}
     className="flex items-center gap-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
    >
     <Trash2 className="h-4 w-4" />
     Clear all
    </Button>
   </div>

   <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800 max-w-4xl">
    {entries.map(({ video, watchedAt }) => {
     const meta = [formatViews(video.views), formatDate(video.createdAt)].filter(Boolean).join(' · ');
     return (
      <div key={`${video.id}-${watchedAt}`} className="flex gap-4 py-4 group">
       {/* Thumbnail */}
       <Link
        href={`/watch/${video.id}`}
        className="relative w-44 flex-shrink-0 aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700 block"
       >
        <img
         src={video.thumbnailUrl ?? ''}
         alt={video.title ?? ''}
         className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
         loading="lazy"
        />
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
         {formatDuration(video.duration)}
        </span>
       </Link>

       {/* Info */}
       <div className="flex-1 min-w-0 flex flex-col gap-1 justify-center">
        <Link
         href={`/watch/${video.id}`}
         className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug hover:text-gray-600 dark:hover:text-gray-300"
        >
         {video.title ?? ''}
        </Link>
        <div className="flex items-center gap-1.5">
         <Avatar src={video.channelAvatarUrl ?? undefined} name={video.channelName ?? ''} size="xs" />
         <Link
          href={`/channel/${video.channelId ?? ''}`}
          className="text-xs text-gray-500 dark:text-gray-400 hover:underline truncate"
         >
          {video.channelName ?? ''}
         </Link>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{meta}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">Watched {formatDate(watchedAt)}</p>
       </div>

       {/* Remove */}
       <button
        onClick={() => removeFromHistory(video.id)}
        className="opacity-0 group-hover:opacity-100 self-start mt-1 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
        aria-label="Remove from history"
       >
        <X className="h-4 w-4" />
       </button>
      </div>
     );
    })}
   </div>
  </div>
 );
}
