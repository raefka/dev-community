import { create } from "zustand";
import { persist } from "zustand/middleware";

const ACCESS_TOKEN_KEY = "token";



type AuthState = {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  getAccessToken: () => string | null; 
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,

      setAccessToken: (token) => {
        set({ accessToken: token });
      },

      getAccessToken: () => {
        return get().accessToken;
      }, 

      logout: () => set({ accessToken: null }),
    }),
    {
      name: ACCESS_TOKEN_KEY,
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);