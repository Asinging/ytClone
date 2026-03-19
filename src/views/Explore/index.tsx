'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Compass } from 'lucide-react';
import { fetchVideosByCategory, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import VideoGrid from '@/components/video/VideoGrid';
import cn from '@/utils/cn';

interface Category {
 id: string;
 label: string;
 emoji: string;
}

const CATEGORIES: Category[] = [
 { id: 'all', label: 'All', emoji: '🎬' },
 { id: 'Technology', label: 'Technology', emoji: '💻' },
 { id: 'Gaming', label: 'Gaming', emoji: '🎮' },
 { id: 'Music', label: 'Music', emoji: '🎵' },
 { id: 'Science', label: 'Science', emoji: '🔬' },
 { id: 'Comedy', label: 'Comedy', emoji: '😂' },
 { id: 'Sports', label: 'Sports', emoji: '⚽' },
 { id: 'Food', label: 'Food', emoji: '🍕' },
 { id: 'Design', label: 'Design', emoji: '🎨' },
 { id: 'Business', label: 'Business', emoji: '💼' },
];

export default function ExplorePage() {
 const [selectedCategory, setSelectedCategory] = useState('all');

 const { data, isLoading } = useQuery({
  queryKey: VIDEO_QUERY_KEYS.byCategory(selectedCategory),
  queryFn: () => fetchVideosByCategory(selectedCategory),
 });

 const videos = data?.data ?? [];

 return (
  <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
   <div className="flex items-center gap-3 mb-6">
    <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
     <Compass className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
    </div>
    <div>
     <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Explore</h1>
     <p className="text-sm text-gray-500 dark:text-gray-400">Discover videos by category</p>
    </div>
   </div>

   {/* Category chips */}
   <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
    {CATEGORIES.map((cat) => (
     <button
      key={cat.id}
      onClick={() => setSelectedCategory(cat.id)}
      className={cn(
       'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0',
       selectedCategory === cat.id
        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
      )}
     >
      <span>{cat.emoji}</span>
      {cat.label}
     </button>
    ))}
   </div>

   <VideoGrid videos={videos} isLoading={isLoading} />

   {!isLoading && videos.length === 0 && (
    <div className="flex flex-col items-center justify-center py-20 text-center">
     <span className="text-5xl mb-4">🔍</span>
     <p className="text-lg font-medium text-gray-700 dark:text-gray-300">No videos in this category</p>
    </div>
   )}
  </div>
 );
}
