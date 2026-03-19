export interface Channel {
  id: string;
  name: string;
  handle: string;
  description: string;
  bannerUrl: string | null;
  avatarUrl: string | null;
  ownerId: string;
  createdAt: string;
  subscriberCount: number;
}

export interface ChannelStats {
  subscriberCount: number;
  videoCount: number;
  totalViews: number;
  isSubscribed: boolean;
}

export interface ChannelWithStats extends Channel {
  stats: ChannelStats;
}

export interface SubscribeDto {
  channelId: string;
}

export interface SubscribeResponse {
  isSubscribed: boolean;
  subscriberCount: number;
}
