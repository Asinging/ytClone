import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { VideoPreview } from '@/types/video.types';

export interface DownloadEntry {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  downloadedAt: string;
}

interface DownloadState {
  entries: DownloadEntry[];
}

interface DownloadActions {
  addDownload: (video: Pick<VideoPreview, 'id' | 'title' | 'thumbnailUrl'> & { videoUrl: string }) => void;
  removeDownload: (id: string) => void;
}

export const useDownloadStore = create<DownloadState & DownloadActions>()(
  persist(
    immer((set) => ({
      entries: [],

      addDownload: (video) => {
        set((state) => {
          const exists = state.entries.some((e) => e.id === video.id);
          if (!exists) {
            state.entries.unshift({
              id: video.id,
              title: video.title,
              thumbnailUrl: video.thumbnailUrl,
              videoUrl: video.videoUrl,
              downloadedAt: new Date().toISOString(),
            });
          }
        });
      },

      removeDownload: (id) => {
        set((state) => {
          state.entries = state.entries.filter((e) => e.id !== id);
        });
      },
    })),
    {
      name: 'downloadedVideos',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
