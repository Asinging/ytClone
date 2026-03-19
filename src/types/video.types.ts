export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  hlsUrl: string;
  duration: number;
  views: number;
  likes: number;
  dislikes: number;
  channelId: string;
  channelName: string;
  channelAvatarUrl: string;
  tags: string[];
  category: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VideoPreview {
  id: string;
  title: string;
  thumbnailUrl: string;
  duration: number;
  views: number;
  channelId: string;
  channelName: string;
  channelAvatarUrl: string;
  createdAt: string;
  category?: string;
}

export interface CreateVideoDto {
  title: string;
  description: string;
  tags: string[];
  category: string;
  isPublished: boolean;
}

export interface UpdateVideoDto {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  tags?: string[];
  category?: string;
  isPublished?: boolean;
}

export interface PaginatedVideos {
  data: VideoPreview[];
  nextCursor: string | null;
  total: number;
}

export interface VideoLikeResponse {
  likes: number;
  dislikes: number;
  userAction: 'like' | 'dislike' | null;
}
