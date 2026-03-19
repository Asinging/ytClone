import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface PlayerState {
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  progress: number;
  duration: number;
  quality: string;
  isFullscreen: boolean;
}

interface PlayerActions {
  setIsPlaying: (value: boolean) => void;
  setVolume: (value: number) => void;
  setIsMuted: (value: boolean) => void;
  setProgress: (value: number) => void;
  setDuration: (value: number) => void;
  setQuality: (quality: string) => void;
  setIsFullscreen: (value: boolean) => void;
  reset: () => void;
}

type PlayerStore = PlayerState & PlayerActions;

const initialState: PlayerState = {
  isPlaying: false,
  volume: 1,
  isMuted: false,
  progress: 0,
  duration: 0,
  quality: 'auto',
  isFullscreen: false,
};

export const usePlayerStore = create<PlayerStore>()(
  immer((set) => ({
    ...initialState,

    setIsPlaying: (value) => {
      set((state) => {
        state.isPlaying = value;
      });
    },

    setVolume: (value) => {
      set((state) => {
        state.volume = value;
      });
    },

    setIsMuted: (value) => {
      set((state) => {
        state.isMuted = value;
      });
    },

    setProgress: (value) => {
      set((state) => {
        state.progress = value;
      });
    },

    setDuration: (value) => {
      set((state) => {
        state.duration = value;
      });
    },

    setQuality: (quality) => {
      set((state) => {
        state.quality = quality;
      });
    },

    setIsFullscreen: (value) => {
      set((state) => {
        state.isFullscreen = value;
      });
    },

    reset: () => {
      set(() => initialState);
    },
  }))
);
