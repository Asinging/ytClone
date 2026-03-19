'use client';
import { useState } from 'react';
import type { Comment } from '@/types/comment.types';
import CommentItem from './CommentItem';
import CommentInput from './CommentInput';

interface CommentSectionProps {
 videoId: string;
}

let _nextId = 1;

export default function CommentSection({ videoId }: CommentSectionProps) {
 const [localComments, setLocalComments] = useState<Comment[]>([]);

 const handleAddComment = (name: string, text: string) => {
  const newComment: Comment = {
   id: `local-${_nextId++}`,
   text,
   videoId,
   userId: 'guest',
   username: name,
   userAvatarUrl: null,
   likes: 0,
   createdAt: new Date().toISOString(),
   updatedAt: new Date().toISOString(),
  };
  setLocalComments((prev) => [newComment, ...prev]);
 };

 return (
  <div className="flex flex-col gap-5">
   <h3 className="text-base font-semibold text-gray-900 dark:text-white">
    {localComments.length.toLocaleString()} Comments
   </h3>
   <CommentInput videoId={videoId} onAddComment={handleAddComment} />
   <div className="flex flex-col gap-5">
    {localComments.map((comment) => (
     <CommentItem key={comment.id} comment={comment} videoId={videoId} />
    ))}
   </div>
  </div>
 );
}
