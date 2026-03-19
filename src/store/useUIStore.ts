import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type ModalType = 'upload' | 'login' | 'confirm' | null;

interface UIState {
  isSidebarOpen: boolean;
  theme: 'light' | 'dark';
  activeModal: ModalType;
}

interface UIActions {
  toggleSidebar: () => void;
  setSidebarOpen: (value: boolean) => void;
  toggleTheme: () => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
}

type UIStore = UIState & UIActions;

export const useUIStore = create<UIStore>()(
  persist(
    immer((set) => ({
      isSidebarOpen: true,
      theme: 'dark',
      activeModal: null,

      toggleSidebar: () => {
        set((state) => {
          state.isSidebarOpen = !state.isSidebarOpen;
        });
      },

      setSidebarOpen: (value) => {
        set((state) => {
          state.isSidebarOpen = value;
        });
      },

      toggleTheme: () => {
        set((state) => {
          state.theme = state.theme === 'dark' ? 'light' : 'dark';
          if (state.theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        });
      },

      openModal: (modal) => {
        set((state) => {
          state.activeModal = modal;
        });
      },

      closeModal: () => {
        set((state) => {
          state.activeModal = null;
        });
      },
    })),
    {
      name: 'ui-preferences',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);
