import axiosInstance from './axiosInstance';
import type { Comment, CreateCommentDto, PaginatedComments } from '@/types/comment.types';

function normalizeComment(c: Partial<Comment> | null | undefined): Comment | null {
  if (!c || !c.id) return null;
  return {
    id: c.id,
    text: c.text ?? '',
    videoId: c.videoId ?? '',
    userId: c.userId ?? '',
    username: c.username ?? 'Unknown',
    userAvatarUrl: c.userAvatarUrl ?? null,
    likes: typeof c.likes === 'number' ? c.likes : 0,
    createdAt: c.createdAt ?? '',
    updatedAt: c.updatedAt ?? '',
  };
}

function normalizePaginatedComments(response: Partial<PaginatedComments> | null | undefined): PaginatedComments {
  const raw = Array.isArray(response?.data) ? response!.data : [];
  return {
    data: raw.map(normalizeComment).filter((c): c is Comment => c !== null),
    nextCursor: response?.nextCursor ?? null,
    total: typeof response?.total === 'number' ? response.total : 0,
  };
}

export const COMMENT_QUERY_KEYS = {
  all: ['comments'] as const,
  video: (videoId: string, cursor?: string) => ['comments', 'video', videoId, cursor] as const,
};

export async function fetchComments(videoId: string, cursor?: string): Promise<PaginatedComments> {
  const params: Record<string, string> = { limit: '20' };
  if (cursor) params.cursor = cursor;
  const { data } = await axiosInstance.get<PaginatedComments>(`/comments/video/${videoId}`, { params });
  return normalizePaginatedComments(data);
}

export async function postComment(dto: CreateCommentDto): Promise<Comment> {
  const { data } = await axiosInstance.post<Comment>('/comments', dto);
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  await axiosInstance.delete(`/comments/${commentId}`);
}
