import en from "./dictionaries/en.json";
import fr from "./dictionaries/fr.json";
import ar from "./dictionaries/ar.json";

export const locales = ["en", "fr", "ar"] as const;

export type Locale = (typeof locales)[number];

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en, fr, ar };

export const defaultLocale: Locale = "en";

export const rtlLocales: readonly Locale[] = ["ar"];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function isRtl(locale: Locale): boolean {
  return rtlLocales.includes(locale);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
