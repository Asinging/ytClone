'use client';
import { Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Comment } from '@/types/comment.types';
import { deleteComment, COMMENT_QUERY_KEYS } from '@/api/commentApi';
import { useAuthStore } from '@/store/useAuthStore';
import Avatar from '@/components/ui/Avatar';
import { formatDate } from '@/utils/formatDate';

interface CommentItemProps {
 comment: Comment;
 videoId: string;
}

export default function CommentItem({ comment, videoId }: CommentItemProps) {
 const { user } = useAuthStore();
 const queryClient = useQueryClient();
 const isOwner = user?.id === comment.userId;

 const deleteMutation = useMutation<void, Error, string>({
  mutationFn: deleteComment,
  onSuccess: () => {
   void queryClient.invalidateQueries({ queryKey: COMMENT_QUERY_KEYS.video(videoId) });
  },
 });

 return (
  <div className="flex gap-3 group">
   <Avatar src={comment.userAvatarUrl} name={comment.username} size="sm" />
   <div className="flex-1 min-w-0">
    <div className="flex items-center gap-2">
     <span className="text-sm font-semibold text-gray-900 dark:text-white">
      {comment.username}
     </span>
     <span className="text-xs text-gray-500 dark:text-gray-400">
      {formatDate(comment.createdAt)}
     </span>
    </div>
    <p className="text-sm text-gray-800 dark:text-gray-200 mt-0.5 whitespace-pre-wrap break-words">
     {comment.text}
    </p>
   </div>
   {isOwner && (
    <button
     onClick={() => deleteMutation.mutate(comment.id)}
     disabled={deleteMutation.isPending}
     className="opacity-0 group-hover:opacity-100 self-start mt-1 text-gray-400 hover:text-red-500 transition-all disabled:opacity-30"
     aria-label="Delete comment"
    >
     <Trash2 className="h-4 w-4" />
    </button>
   )}
  </div>
 );
}
