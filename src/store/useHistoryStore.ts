import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { VideoPreview } from '@/types/video.types';

export interface HistoryEntry {
  video: VideoPreview;
  watchedAt: string;
}

interface HistoryState {
  entries: HistoryEntry[];
}

interface HistoryActions {
  addToHistory: (video: VideoPreview) => void;
  removeFromHistory: (videoId: string) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState & HistoryActions>()(
  persist(
    immer((set) => ({
      entries: [],

      addToHistory: (video) => {
        set((state) => {
          // Remove existing entry for this video so it moves to the top
          state.entries = state.entries.filter((e) => e.video.id !== video.id);
          state.entries.unshift({ video, watchedAt: new Date().toISOString() });
          if (state.entries.length > 100) {
            state.entries = state.entries.slice(0, 100);
          }
        });
      },

      removeFromHistory: (videoId) => {
        set((state) => {
          state.entries = state.entries.filter((e) => e.video.id !== videoId);
        });
      },

      clearHistory: () => {
        set((state) => {
          state.entries = [];
        });
      },
    })),
    {
      name: 'watch-history',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
