"use client";

import {
  CalendarDays,
  FileText,
  FolderKanban,
  MessageSquare,
  MessagesSquare,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale-provider";
import { GrowthChart } from "@/features/admin/components/GrowthChart";
import { StatCard } from "@/features/admin/components/StatCard";
import { useAdminStats } from "@/features/admin/hooks/useAdminStats";

function initials(value: string): string {
  return value
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminOverviewPage() {
  const { lang, t } = useLocale();
  const { stats, loading, error, refetch } = useAdminStats();

  const number = new Intl.NumberFormat(lang);
  const date = (value: string) =>
    new Date(value).toLocaleDateString(lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-zinc-500">{t.admin.loading}</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <p className="text-sm font-medium text-zinc-700">
          {t.admin.failedLoad}
        </p>
        {error && <p className="text-xs text-zinc-400">{error}</p>}
        <Button onClick={() => void refetch()}>{t.admin.retry}</Button>
      </div>
    );
  }

  const { totals, new: newItems, growth, topTechnologies, recent } = stats;

  const cards = [
    {
      label: t.admin.stats.users,
      value: totals.users,
      icon: Users,
      accent: "text-indigo-500",
      hint: `+${number.format(newItems.users7d)} ${t.admin.stats.newUsers7d}`,
    },
    {
      label: t.admin.stats.admins,
      value: totals.admins,
      icon: ShieldCheck,
      accent: "text-violet-500",
    },
    {
      label: t.admin.stats.projects,
      value: totals.projects,
      icon: FolderKanban,
      accent: "text-emerald-500",
      hint: `+${number.format(newItems.projects30d)} ${t.admin.stats.newProjects30d}`,
    },
    {
      label: t.admin.stats.comments,
      value: totals.comments,
      icon: MessageSquare,
      accent: "text-sky-500",
    },
    {
      label: t.admin.stats.events,
      value: totals.events,
      icon: CalendarDays,
      accent: "text-amber-500",
      hint: `${number.format(totals.upcomingEvents)} ${t.admin.stats.upcomingEvents}`,
    },
    {
      label: t.admin.stats.bookings,
      value: totals.bookings,
      icon: Ticket,
      accent: "text-rose-500",
      hint: `${number.format(totals.confirmedBookings)} ${t.admin.stats.confirmedBookings}`,
    },
    {
      label: t.admin.stats.channels,
      value: totals.channels,
      icon: MessagesSquare,
      accent: "text-cyan-500",
      hint: `${number.format(totals.messages)} ${t.admin.stats.messages}`,
    },
    {
      label: t.admin.stats.analyses,
      value: totals.analyses,
      icon: FileText,
      accent: "text-orange-500",
      hint: `${number.format(totals.cvs)} ${t.admin.stats.cvs}`,
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-indigo-500">
          {t.admin.eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900">
          {t.admin.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          {t.admin.subtitle}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-900">
            {t.admin.sections.growth}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {t.admin.sections.growthHint}
          </p>

          <div className="mt-4">
            <GrowthChart
              data={growth}
              labels={{
                users: t.admin.stats.users,
                projects: t.admin.stats.projects,
                events: t.admin.stats.events,
              }}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-900">
            {t.admin.sections.topTechnologies}
          </h2>

          {topTechnologies.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-400">{t.admin.empty}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {topTechnologies.map((technology) => {
                const max = topTechnologies[0]?.count || 1;
                return (
                  <li key={technology.name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-700">
                        {technology.name}
                      </span>
                      <span className="text-zinc-400">
                        {number.format(technology.count)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500"
                        style={{
                          width: `${(technology.count / max) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-100 px-5 py-3">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.admin.sections.recentUsers}
            </h2>
          </div>

          <ul className="divide-y divide-zinc-100">
            {recent.users.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 px-5 py-3"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                  {initials(entry.name || entry.email)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-800">
                    {entry.name || entry.email}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {entry.email}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-zinc-400">
                  {date(entry.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-100 px-5 py-3">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.admin.sections.recentProjects}
            </h2>
          </div>

          <ul className="divide-y divide-zinc-100">
            {recent.projects.map((project) => (
              <li key={project.id} className="px-5 py-3">
                <p className="truncate text-sm font-medium text-zinc-800">
                  {project.title}
                </p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-400">
                  <span className="truncate">
                    {project.user.name || project.user.email}
                  </span>
                  <span aria-hidden>·</span>
                  <span>
                    {number.format(project._count.comments)}{" "}
                    {t.admin.stats.comments}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-zinc-100 px-5 py-3">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.admin.sections.recentEvents}
            </h2>
          </div>

          <ul className="divide-y divide-zinc-100">
            {recent.events.map((event) => (
              <li
                key={event.id}
                className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-800">
                    {event.title}
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    {event.location} · {date(event.startTime)}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-zinc-400">
                  {number.format(event._count.Bookings)}{" "}
                  {t.admin.stats.bookings}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
