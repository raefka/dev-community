"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useLocale } from "@/lib/i18n/locale-provider";

import { signupService } from "../services/signup.service";
import { useToast } from "@/app/components/toast";

export function useSignup() {
  const router = useRouter();

  const { showToast } = useToast();
  const { lang, t } = useLocale();

  const [loading, setLoading] = useState(false);

  const signup = async (
    name: string,
    email: string,
    password: string,
    acceptedTerms: boolean,
  ) => {
    if (!acceptedTerms) {
      showToast(t.signup.mustAcceptTerms);
      return;
    }

    if (loading) {
      return;
    }

    setLoading(true);

    try {
      await signupService.signup({
        name,
        email,
        password,
      });

      showToast(
        t.signup.accountCreated,
        "success",
      );

      setTimeout(() => {
        router.push(`/${lang}/login`);
      }, 1500);
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : t.signup.registrationFailed,
      );
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    router.push(`/${lang}/login`);
  };

  return {
    signup,
    goToLogin,
    loading,
  };
}