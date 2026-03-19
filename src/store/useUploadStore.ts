import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

interface UploadState {
  uploadProgress: number;
  uploadStatus: UploadStatus;
  fileName: string | null;
  errorMessage: string | null;
}

interface UploadActions {
  setProgress: (progress: number) => void;
  setStatus: (status: UploadStatus) => void;
  setFileName: (name: string) => void;
  setError: (message: string) => void;
  reset: () => void;
}

type UploadStore = UploadState & UploadActions;

const initialState: UploadState = {
  uploadProgress: 0,
  uploadStatus: 'idle',
  fileName: null,
  errorMessage: null,
};

export const useUploadStore = create<UploadStore>()(
  immer((set) => ({
    ...initialState,

    setProgress: (progress) => {
      set((state) => {
        state.uploadProgress = progress;
      });
    },

    setStatus: (status) => {
      set((state) => {
        state.uploadStatus = status;
      });
    },

    setFileName: (name) => {
      set((state) => {
        state.fileName = name;
      });
    },

    setError: (message) => {
      set((state) => {
        state.errorMessage = message;
        state.uploadStatus = 'error';
      });
    },

    reset: () => {
      set(() => initialState);
    },
  }))
);
