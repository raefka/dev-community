"use client";

import { useEffect } from "react";
import { fetchMe } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setUser = useUserStore((s) => s.setUser);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const user = await fetchMe();
        if (!mounted) return;
        setUser(user);
        setAuthenticated(true);
      } catch {
        if (!mounted) return;
        useUserStore.getState().clearUser();
        setAuthenticated(false);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      mounted = false;
    };
  }, [setAuthenticated, setLoading, setUser]);

  return <>{children}</>;
}
