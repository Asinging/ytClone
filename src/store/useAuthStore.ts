import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { User } from '@/types/user.types';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  refreshAccessToken: (token: string) => void;
  setUser: (user: User) => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    immer((set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (user, token, refreshToken) => {
        set((state) => {
          state.user = user;
          state.token = token;
          state.refreshToken = refreshToken;
          state.isAuthenticated = true;
        });
      },

      logout: () => {
        set((state) => {
          state.user = null;
          state.token = null;
          state.refreshToken = null;
          state.isAuthenticated = false;
        });
      },

      refreshAccessToken: (token) => {
        set((state) => {
          state.token = token;
        });
      },

      setUser: (user) => {
        set((state) => {
          state.user = user;
        });
      },
    })),
    {
      name: 'auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
