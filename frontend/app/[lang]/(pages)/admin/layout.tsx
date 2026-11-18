"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lang, t } = useLocale();
  const router = useRouter();
  const pathname = usePathname() ?? "";

  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      router.replace(`/${lang}/login`);
    }
  }, [isLoading, isAuthenticated, isAdmin, lang, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">{t.admin.loading}</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const items = [
    {
      href: `/${lang}/admin`,
      label: t.admin.nav.overview,
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: `/${lang}/admin/users`,
      label: t.admin.nav.users,
      icon: Users,
    },
    {
      href: `/${lang}/admin/projects`,
      label: t.admin.nav.projects,
      icon: FolderKanban,
    },
    {
      href: `/${lang}/admin/events`,
      label: t.admin.nav.events,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center gap-2 px-2 py-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
                <ShieldCheck className="size-4" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-zinc-900">
                  {t.admin.title}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {t.admin.nav.overview}
                </p>
              </div>
            </div>

            <nav className="mt-2 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 border-t border-zinc-100 pt-3">
              <Link
                href={`/${lang}`}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                <ArrowLeft className="size-4" />
                {t.admin.nav.backToSite}
              </Link>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
