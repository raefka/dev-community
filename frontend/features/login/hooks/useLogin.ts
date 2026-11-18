"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useLocale } from "@/lib/i18n/locale-provider";

import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

import { loginService } from "../services/login.service";
import { useToast } from "@/app/components/toast";

export function useLogin() {
  const router = useRouter();
  const { showToast } = useToast();
  const { lang, t } = useLocale();

  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    if (loading) {
      return;
    }

    setLoading(true);

    try {
      const data = await loginService.login({
        email,
        password,
      });

      useAuthStore.getState().setAuthenticated(true);

      useUserStore.getState().setUser(data.user);

      const destination =
        data.user.role === "ADMIN" ? `/${lang}/admin` : `/${lang}/chat`;

      router.push(destination);
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : t.login.invalidCredentials,
      );
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = () => {
    loginService.googleLogin();
  };

  const goToSignup = () => {
    router.push(`/${lang}/signup`);
  };

  return {
    login,
    googleLogin,
    goToSignup,
    loading,
  };
}