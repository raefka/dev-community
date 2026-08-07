"use client";

import { createContext, useContext } from "react";
import {
  getDictionary,
  isLocale,
  isRtl,
  type Dictionary,
  type Locale,
} from "./dictionaries";

type LocaleContextValue = {
  lang: Locale;
  dir: "ltr" | "rtl";
  t: Dictionary;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  lang,
  children,
}: {
  lang: string;
  children: React.ReactNode;
}) {
  const locale: Locale = isLocale(lang) ? lang : "en";
  const value: LocaleContextValue = {
    lang: locale,
    dir: isRtl(locale) ? "rtl" : "ltr",
    t: getDictionary(locale),
  };

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}
