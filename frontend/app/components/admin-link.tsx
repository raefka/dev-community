"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useUserStore } from "@/store/userStore";

export default function AdminLink({ lang }: { lang: string }) {
  const { t } = useLocale();
  const user = useUserStore((state) => state.user);

  if (user?.role !== "ADMIN") return null;

  return (
    <Link
      href={`/${lang}/admin`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
    >
      <ShieldCheck className="size-4" />
      {t.nav.admin}
    </Link>
  );
}
