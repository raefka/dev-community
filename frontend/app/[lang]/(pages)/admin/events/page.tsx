"use client";

import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import { Pagination } from "@/features/admin/components/Pagination";
import { useAdminEvents } from "@/features/admin/hooks/useAdminEvents";
import type { AdminEvent } from "@/features/admin/types/admin.types";

export default function AdminEventsPage() {
  const { lang, t } = useLocale();
  const { showToast } = useToast();

  const {
    events,
    meta,
    page,
    setPage,
    search,
    setSearch,
    loading,
    error,
    remove,
  } = useAdminEvents();

  const date = (value: string) =>
    new Date(value).toLocaleDateString(lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleDelete = async (event: AdminEvent) => {
    const confirmed = window.confirm(
      t.admin.events.deleteDescription.replace("{title}", event.title),
    );

    if (!confirmed) return;

    try {
      await remove(event.id);
      showToast(t.admin.events.deleted);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.admin.events.failedDelete,
      );
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-900">
          {t.admin.events.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          {t.admin.events.subtitle}
        </p>
      </header>

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t.admin.events.searchPlaceholder}
        className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-medium">
                  {t.admin.events.event}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.events.organizer}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.events.start}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.events.attendees}
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.admin.events.actions}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-zinc-400"
                  >
                    {t.admin.loading}
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-zinc-400"
                  >
                    {t.admin.events.empty}
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <p className="max-w-[280px] truncate font-medium text-zinc-800">
                        {event.title}
                      </p>
                      <p className="max-w-[280px] truncate text-xs text-zinc-400">
                        {event.location} ·{" "}
                        {event.isOnline
                          ? t.admin.events.online
                          : t.admin.events.inPerson}
                      </p>
                    </td>

                    <td className="px-5 py-3">
                      <p className="truncate text-zinc-700">
                        {event.user.name || event.user.email}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {event.user.email}
                      </p>
                    </td>

                    <td className="px-5 py-3 text-xs text-zinc-500">
                      {date(event.startTime)}
                    </td>

                    <td className="px-5 py-3 text-xs text-zinc-500">
                      {event._count.Bookings} / {event.nbrOfParticipants}
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/${lang}/event/${event.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
                        >
                          <ExternalLink className="size-3.5" />
                          {t.admin.events.view}
                        </Link>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => void handleDelete(event)}
                        >
                          <Trash2 className="size-3.5" />
                          {t.admin.events.delete}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          meta={meta}
          setPage={setPage}
          labels={t.admin.pagination}
        />
      </div>
    </div>
  );
}
