import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ExperienceLevel = "JUNIOR" | "INTERMEDIATE" | "SENIOR" | "LEAD";

export type UserRole = "USER" | "ADMIN";

export type User = {
  id: number;
  email: string;
  name: string | null;
  role: UserRole;
  googleId: string | null;
  telegramId: string | null;
  telegramLinkToken: string | null;
  city: string | null;
  experienceLevel: ExperienceLevel | null;
  softSkills: string[];
  technologies: string[];
  image: string | null;
  githubLink: string | null;
  linkedinLink: string | null;
  createdAt: string;
  updatedAt: string;
};

type UserState = {
  user: User | null;
  setUser: (user: User) => void;
  updateUser: (partial: Partial<User>) => void;
  clearUser: () => void;
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,

      setUser: (user) => set({ user }),

      updateUser: (partial) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        })),

      clearUser: () => set({ user: null }),
    }),
    {
      name: "user",
    },
  ),
);
