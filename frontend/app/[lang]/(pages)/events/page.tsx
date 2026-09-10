"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { EventCard } from "@/features/events/components/EventCard";
import { EventsEmptyState } from "@/features/events/components/EventsEmptyState";
import { EventsFilters } from "@/features/events/components/EventsFilters";
import { EventsStats } from "@/features/events/components/EventsStats";
import { useEvents } from "@/features/events/hooks/useEvents";
import { CategoryFilter, FormatFilter, PriceFilter } from "@/features/events/types/events.types";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { Button } from "@/components/ui/button";



export default function EventsPage() {
  const { t, lang } = useLocale();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const {
    filteredEvents,
    stats,

    category,
    setCategory,

    format,
    setFormat,

    price,
    setPrice,

    sort,
    setSort,

    loading,
    error,

    setFilteredEvents,
  } = useEvents();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">
          {t.events.loading}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {t.events.failedLoad}
          </p>

          <p className="mt-1 text-xs text-zinc-400">
            {error}
          </p>
        </div>
      </div>
    );
  }

  const categoryFilters: {
    value: CategoryFilter;
    label: string;
  }[] = [
    {
      value: "all",
      label: t.events.filters.all,
    },
    {
      value: "conference",
      label: t.events.filters.conference,
    },
    {
      value: "hackathon",
      label: t.events.filters.hackathon,
    },
    {
      value: "workshop",
      label: t.events.filters.workshop,
    },
    {
      value: "meetup",
      label: t.events.filters.meetup,
    },
    {
      value: "webinar",
      label: t.events.filters.webinar,
    },
  ];

  const formatFilters: {
    value: FormatFilter;
    label: string;
  }[] = [
    {
      value: "all",
      label: t.events.filters.allFormats,
    },
    {
      value: "in-person",
      label: t.events.filters.inPerson,
    },
    {
      value: "virtual",
      label: t.events.filters.virtual,
    },
    {
      value: "hybrid",
      label: t.events.filters.hybrid,
    },
  ];

  const priceFilters: {
    value: PriceFilter;
    label: string;
  }[] = [
    {
      value: "all",
      label: t.events.filters.anyPrice,
    },
    {
      value: "free",
      label: t.events.filters.free,
    },
    {
      value: "paid",
      label: t.events.filters.paid,
    },
  ];

  const handleDeleteEvent = (eventId: number) => {
    setFilteredEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Statistics */}
      <EventsStats
        stats={stats}
        labels={{
          upcoming: t.events.stats.upcoming,
          conferences:
            t.events.stats.conferences,
          hackathons:
            t.events.stats.hackathons,
          workshops:
            t.events.stats.workshops,
          freeEvents:
            t.events.stats.freeEvents,
          cities: t.events.stats.cities,
        }}
      />

      {/* Filters */}
      <EventsFilters
        category={category}
        setCategory={setCategory}
        format={format}
        setFormat={setFormat}
        price={price}
        setPrice={setPrice}
        sort={sort}
        setSort={setSort}
        labels={{
          categories: categoryFilters,
          formats: formatFilters,
          prices: priceFilters,
          sort: {
            earliest: t.events.sort.earliest,
            latest: t.events.sort.latest,
            priceAsc: t.events.sort.priceAsc,
            priceDesc: t.events.sort.priceDesc,
            titleAsc: t.events.sort.titleAsc,
          },
        }}
      />

      {/* Events */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Create Event Button */}
        {isAuthenticated && user && (
          <div className="mb-6 flex justify-end">
            <Link href={`/${lang}/addevent`}>
              <Button>
                <Plus className="size-4" />
                Create Event
              </Button>
            </Link>
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <EventsEmptyState
            title={t.events.emptyTitle}
            subtitle={t.events.emptySubtitle}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                lang={lang}
                currentUserId={user?.id}
                onDelete={handleDeleteEvent}
                labels={{
                  category:
                    t.events.filters[
                      event.category
                    ],

                  format:
                    t.events.filters[
                      event.format ===
                      "in-person"
                        ? "inPerson"
                        : event.format
                    ],

                  featured: t.events.featured,
                  bookmark: t.events.bookmark,
                  attending: t.events.attending,
                  free: t.events.filters.free,
                  details: t.events.details,
                  registerNow:
                    t.events.registerNow,
                  viewDetails:
                    t.events.viewDetails,
                }}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}