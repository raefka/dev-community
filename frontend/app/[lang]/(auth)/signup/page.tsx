"use client";

import { useState } from "react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useSignup } from "@/features/signup/hooks/useSignup";

export default function SignupPage() {
  const { t } = useLocale();

  const {
    signup,
    goToLogin,
    loading,
  } = useSignup();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleSignup = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    await signup(
      name,
      email,
      password,
      acceptedTerms,
    );
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* LEFT SIDE */}
      <div
        className="relative hidden flex-col justify-between overflow-hidden bg-cover bg-center p-10 lg:flex"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1600&auto=format&fit=crop')",
        }}
      >
        <div className="absolute inset-0 bg-black/75" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur">
            <span className="text-lg font-bold text-white">
              &lt;/&gt;
            </span>
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              {t.auth.brand}
            </h1>

            <p className="text-sm text-zinc-300">
              {t.auth.brandTagline}
            </p>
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
            {t.auth.heroSubtitleSignup}
          </p>

          <div className="mt-10 flex gap-12">
            <div>
              <h3 className="text-4xl font-bold text-white">
                50K+
              </h3>

              <p className="text-zinc-400">
                {t.auth.statDevelopers}
              </p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">
                10K+
              </h3>

              <p className="text-zinc-400">
                {t.auth.statProjects}
              </p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">
                100+
              </h3>

              <p className="text-zinc-400">
                {t.auth.statCountries}
              </p>
            </div>
          </div>

          <div className="mt-14">
            <p className="mb-4 text-sm text-zinc-400">
              {t.auth.trustedBy}
            </p>

            <div className="flex gap-4">
              {["GitHub", "GitLab", "Stack"].map(
                (item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white backdrop-blur"
                  >
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold text-zinc-900">
            {t.signup.title}
          </h1>

          <p className="mt-2 text-zinc-500">
            {t.signup.subtitle}
          </p>

          <form
            onSubmit={handleSignup}
            className="mt-8 space-y-5"
          >
            {/* Username */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t.signup.username}
              </label>

              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder={
                  t.signup.usernamePlaceholder
                }
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t.signup.email}
              </label>

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder={t.signup.emailPlaceholder}
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t.signup.password}
              </label>

              <input
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Terms */}
            <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) =>
                  setAcceptedTerms(event.target.checked)
                }
                className="h-4 w-4 rounded"
              />

              <span>{t.signup.agreeTerms}</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-zinc-950 py-3 font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? t.signup.creatingAccount
                : t.signup.createAccount}
            </button>
          </form>

          {/* Login divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-200" />

            <span className="text-sm text-zinc-400">
              {t.signup.hasAccount}
            </span>

            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          {/* Login button */}
          <button
            type="button"
            onClick={goToLogin}
            className="w-full rounded-xl border border-zinc-300 py-3 font-medium transition hover:bg-zinc-50"
          >
            {t.signup.signInInstead}
          </button>
        </div>
      </div>
    </div>
  );
}