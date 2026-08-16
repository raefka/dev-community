"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../../../components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import type { User } from "@/store/userStore";

const API = "http://localhost:4000";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { lang, t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await apiFetch<{ accessToken: string; user: User }>(
        "/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );

      useAuthStore.getState().setAccessToken(data.accessToken);
      useUserStore.getState().setUser(data.user);

      router.push(`/${lang}/chat`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.login.invalidCredentials,
      );
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API}/auth/google`;
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* LEFT SIDE */}
      <div
        className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-cover bg-center p-10"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1600&auto=format&fit=crop')",
        }}
      >
        <div className="absolute inset-0 bg-black/75" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur">
            <span className="text-lg font-bold text-white">&lt;/&gt;</span>
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">{t.auth.brand}</h1>
            <p className="text-sm text-zinc-300">{t.auth.brandTagline}</p>
          </div>
        </div>

        {/* Hero */}
        <div className="relative z-10 max-w-xl">
          <h2 className="text-6xl font-bold leading-tight text-white">
            {t.auth.heroTitle1}
            <br />
            {t.auth.heroTitle2}
          </h2>

          <p className="mt-6 text-lg leading-8 text-zinc-300">
            {t.auth.heroSubtitle}
          </p>

          <div className="mt-10 flex gap-12">
            <div>
              <h3 className="text-4xl font-bold text-white">50K+</h3>
              <p className="text-zinc-400">{t.auth.statDevelopers}</p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">10K+</h3>
              <p className="text-zinc-400">{t.auth.statProjects}</p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">100+</h3>
              <p className="text-zinc-400">{t.auth.statCountries}</p>
            </div>
          </div>

          <div className="mt-14">
            <p className="mb-4 text-sm text-zinc-400">{t.auth.trustedBy}</p>

            <div className="flex gap-4">
              {["GitHub", "GitLab", "Stack"].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white backdrop-blur"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold text-zinc-900">{t.login.title}</h1>

          <p className="mt-2 text-zinc-500">{t.login.subtitle}</p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t.login.email}
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.login.emailPlaceholder}
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                {t.login.password}
              </label>

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-zinc-950 py-3 font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? t.login.signingIn : t.login.signIn}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>

            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-sm text-zinc-400">
                {t.login.orContinueWith}
              </span>
            </div>
          </div>

          {/* Google */}
          <button
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 py-3 font-medium transition hover:bg-zinc-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            {t.login.continueWithGoogle}
          </button>

          {/* Footer */}
          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-sm text-zinc-400">{t.login.noAccount}</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          <button
            onClick={() => router.push(`/${lang}/signup`)}
            className="w-full rounded-xl border border-zinc-300 py-3 font-medium transition hover:bg-zinc-50"
          >
            {t.login.createAccount}
          </button>
        </div>
      </div>
    </div>
  );
}
