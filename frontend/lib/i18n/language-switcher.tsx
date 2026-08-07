"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "./locale-provider";
import { locales, type Locale } from "./dictionaries";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
};

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function LanguageSwitcher() {
  const { lang, t } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const switchTo = (next: Locale) => {
    setOpen(false);
    if (next === lang) return;

    const rest = pathname.startsWith(`/${lang}`)
      ? pathname.slice(`/${lang}`.length) || "/"
      : pathname;

    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
    router.push(`/${next}${rest}`);
  };

  return (
    <div className="fixed end-4 top-4 z-[70]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t.languageSwitcher.label}
        className="flex h-9 items-center gap-1.5 rounded-full border border-zinc-300/70 bg-white/90 px-3 text-sm font-semibold text-zinc-700 shadow-sm backdrop-blur transition hover:bg-white"
      >
        <svg
          className="h-4 w-4 text-zinc-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18 15 15 0 010-18z"
          />
        </svg>
        <span className="uppercase">{lang}</span>
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-40 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg">
          {locales.map((locale) => (
            <button
              key={locale}
              type="button"
              onClick={() => switchTo(locale)}
              className={`flex w-full items-center justify-between px-4 py-2 text-sm transition hover:bg-zinc-50 ${
                locale === lang ? "font-semibold text-indigo-600" : "text-zinc-600"
              }`}
            >
              <span>{LOCALE_LABELS[locale]}</span>
              {locale === lang && (
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
