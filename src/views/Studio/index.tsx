'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, Eye, Upload } from 'lucide-react';
import { fetchMyVideos, deleteVideo, updateVideo, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import type { VideoPreview } from '@/types/video.types';
import { useUIStore } from '@/store/useUIStore';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import { formatViews } from '@/utils/formatViews';
import { formatDate } from '@/utils/formatDate';
import { formatDuration } from '@/utils/formatDuration';

export default function StudioPage() {
 const router = useRouter();
 const queryClient = useQueryClient();
 const { openModal } = useUIStore();

 // ── Edit modal state ──────────────────────────────────────────────────────
 const [editingVideo, setEditingVideo] = useState<VideoPreview | null>(null);
 const [editTitle, setEditTitle] = useState('');
 const [editDescription, setEditDescription] = useState('');

 const openEditModal = (video: VideoPreview) => {
  setEditingVideo(video);
  setEditTitle(video.title);
  setEditDescription('');
 };

 const { data: videos = [], isLoading } = useQuery({
  queryKey: VIDEO_QUERY_KEYS.studio(),
  queryFn: fetchMyVideos,
 });

 const deleteMutation = useMutation<void, Error, string>({
  mutationFn: deleteVideo,
  onSuccess: () => {
   void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.studio() });
   void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.all });
  },
 });

 const editMutation = useMutation<unknown, Error, { id: string; title: string; description: string }>({
  mutationFn: ({ id, title, description }) => updateVideo(id, { title, description }),
  onSuccess: () => {
   void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.studio() });
   setEditingVideo(null);
  },
 });

 const handleDelete = (video: VideoPreview) => {
  if (window.confirm(`Delete "${video.title}"? This cannot be undone.`)) {
   deleteMutation.mutate(video.id);
  }
 };

 const handleSaveEdit = () => {
  if (!editingVideo) return;
  editMutation.mutate({ id: editingVideo.id, title: editTitle, description: editDescription });
 };

 if (isLoading) return <Spinner fullscreen />;

 return (
  <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
   <div className="flex items-center justify-between mb-6">
    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Your Studio</h1>
    <Button
     variant="primary"
     size="md"
     onClick={() => openModal('upload')}
     className="flex items-center gap-2"
    >
     <Upload className="h-4 w-4" />
     Upload
    </Button>
   </div>

   {videos.length === 0 ? (
    <div className="flex flex-col items-center justify-center py-20 text-center">
     <Upload className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
     <p className="text-lg font-medium text-gray-700 dark:text-gray-300">No videos yet</p>
     <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
      Upload your first video to get started.
     </p>
     <Button variant="primary" className="mt-4" onClick={() => openModal('upload')}>
      Upload Video
     </Button>
    </div>
   ) : (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
     <table className="w-full min-w-[600px] text-sm">
      <thead className="bg-gray-50 dark:bg-gray-800/50 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
       <tr>
        <th className="px-4 py-3 text-left">Video</th>
        <th className="px-4 py-3 text-left">Views</th>
        <th className="px-4 py-3 text-left">Duration</th>
        <th className="px-4 py-3 text-left">Uploaded</th>
        <th className="px-4 py-3 text-left">Status</th>
        <th className="px-4 py-3 text-right">Actions</th>
       </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
       {videos.map((video) => (
        <tr
         key={video.id}
         className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
        >
         <td className="px-4 py-3">
          <div className="flex items-center gap-3">
           <div className="w-24 aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
            <img
             src={video.thumbnailUrl}
             alt={video.title}
             className="h-full w-full object-cover"
            />
           </div>
           <span className="font-medium text-gray-900 dark:text-white line-clamp-2">
            {video.title}
           </span>
          </div>
         </td>
         <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
          {formatViews(video.views)}
         </td>
         <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
          {formatDuration(video.duration)}
         </td>
         <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
          {formatDate(video.createdAt)}
         </td>
         <td className="px-4 py-3">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
           Published
          </span>
         </td>
         <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-1">
           <Button
            variant="icon"
            size="sm"
            onClick={() => openEditModal(video)}
            aria-label="Edit"
           >
            <Pencil className="h-4 w-4 text-gray-600 dark:text-gray-400" />
           </Button>
           <Button
            variant="icon"
            size="sm"
            onClick={() => router.push(`/watch/${video.id}`)}
            aria-label="View"
           >
            <Eye className="h-4 w-4 text-blue-500" />
           </Button>
           <Button
            variant="icon"
            size="sm"
            onClick={() => handleDelete(video)}
            disabled={deleteMutation.isPending}
            aria-label="Delete"
           >
            <Trash2 className="h-4 w-4 text-red-500" />
           </Button>
          </div>
         </td>
        </tr>
       ))}
      </tbody>
     </table>
    </div>
   )}

   {/* Edit Modal */}
   <Modal
    open={!!editingVideo}
    onClose={() => setEditingVideo(null)}
    title="Edit video"
   >
    <div className="flex flex-col gap-4">
     <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
      <input
       value={editTitle}
       onChange={(e) => setEditTitle(e.target.value)}
       className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
     </div>
     <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
      <textarea
       value={editDescription}
       onChange={(e) => setEditDescription(e.target.value)}
       rows={4}
       className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
     </div>
     <div className="flex justify-end gap-2 pt-1">
      <Button variant="ghost" onClick={() => setEditingVideo(null)}>Cancel</Button>
      <Button
       variant="primary"
       onClick={handleSaveEdit}
       isLoading={editMutation.isPending}
      >
       Save
      </Button>
     </div>
    </div>
   </Modal>
  </div>
 );
}


