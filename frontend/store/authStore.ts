import { create } from "zustand";

type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuthenticated: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  clear: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  isAuthenticated: false,
  isLoading: true,

  setAuthenticated: (value) => set({ isAuthenticated: value }),

  setLoading: (value) => set({ isLoading: value }),

  clear: () => set({ isAuthenticated: false, isLoading: false }),
}));
