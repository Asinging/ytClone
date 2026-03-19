import axiosInstance from './axiosInstance';
import type {
  ChannelWithStats,
  SubscribeResponse,
} from '@/types/channel.types';

export const CHANNEL_QUERY_KEYS = {
  all: ['channels'] as const,
  detail: (id: string) => ['channels', id] as const,
};

export async function fetchChannelById(id: string): Promise<ChannelWithStats> {
  const { data } = await axiosInstance.get<ChannelWithStats>(`/channels/${id}`);
  return data;
}

export async function subscribeToChannel(channelId: string): Promise<SubscribeResponse> {
  const { data } = await axiosInstance.post<SubscribeResponse>(`/channels/${channelId}/subscribe`);
  return data;
}

export async function unsubscribeFromChannel(channelId: string): Promise<SubscribeResponse> {
  const { data } = await axiosInstance.delete<SubscribeResponse>(`/channels/${channelId}/subscribe`);
  return data;
}
