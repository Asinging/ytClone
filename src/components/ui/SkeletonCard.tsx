'use client';
export default function SkeletonCard() {
 return (
  <div className="flex flex-col gap-3 animate-pulse">
   {/* Thumbnail */}
   <div className="aspect-video w-full rounded-xl bg-gray-200 dark:bg-gray-700" />
   <div className="flex gap-3">
    {/* Avatar */}
    <div className="h-9 w-9 flex-shrink-0 rounded-full bg-gray-200 dark:bg-gray-700" />
    <div className="flex flex-col gap-2 flex-1">
     {/* Title */}
     <div className="h-4 rounded bg-gray-200 dark:bg-gray-700 w-full" />
     <div className="h-4 rounded bg-gray-200 dark:bg-gray-700 w-3/4" />
     {/* Channel name */}
     <div className="h-3 rounded bg-gray-200 dark:bg-gray-700 w-1/2" />
     {/* Meta */}
     <div className="h-3 rounded bg-gray-200 dark:bg-gray-700 w-1/3" />
    </div>
   </div>
  </div>
 );
}
