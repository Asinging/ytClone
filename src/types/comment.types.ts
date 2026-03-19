export interface Comment {
  id: string;
  text: string;
  videoId: string;
  userId: string;
  username: string;
  userAvatarUrl: string | null;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDto {
  text: string;
  videoId: string;
}

export interface PaginatedComments {
  data: Comment[];
  nextCursor: string | null;
  total: number;
}
