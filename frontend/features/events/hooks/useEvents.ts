"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useLocale } from "@/lib/i18n/locale-provider";

import { eventsService } from "../services/events.service";

import type {
  CategoryFilter,
  Event,
  EventsStats,
  FormatFilter,
  PriceFilter,
  SortOption,
} from "../types/events.types";

export function useEvents() {
  const { lang, t } = useLocale();

  const [events, setEvents] = useState<Event[]>(
    [],
  );

  const [category, setCategory] =
    useState<CategoryFilter>("all");

  const [format, setFormat] =
    useState<FormatFilter>("all");

  const [price, setPrice] =
    useState<PriceFilter>("all");

  const [sort, setSort] =
    useState<SortOption>("earliest");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data =
        await eventsService.getEvents();

      setEvents(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : t.events.failedLoad,
      );
    } finally {
      setLoading(false);
    }
  }, [t.events.failedLoad]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const stats = useMemo<EventsStats>(() => {
    const conferences = events.filter(
      (event) =>
        event.category === "conference",
    ).length;

    const hackathons = events.filter(
      (event) =>
        event.category === "hackathon",
    ).length;

    const workshops = events.filter(
      (event) =>
        event.category === "workshop",
    ).length;

    const freeEvents = events.filter(
      (event) => event.price === 0,
    ).length;

    const cities = new Set(
      events
        .filter(
          (event) =>
            event.location.toLowerCase() !==
            "online",
        )
        .map((event) => event.location),
    ).size;

    return {
      upcoming: events.length,
      conferences,
      hackathons,
      workshops,
      freeEvents,
      cities,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const filtered = events.filter((event) => {
      if (
        category !== "all" &&
        event.category !== category
      ) {
        return false;
      }

      if (
        format !== "all" &&
        event.format !== format
      ) {
        return false;
      }

      if (
        price === "free" &&
        event.price !== 0
      ) {
        return false;
      }

      if (
        price === "paid" &&
        event.price === 0
      ) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "earliest":
          return (
            new Date(a.startDate).getTime() -
            new Date(b.startDate).getTime()
          );

        case "latest":
          return (
            new Date(b.startDate).getTime() -
            new Date(a.startDate).getTime()
          );

        case "price-asc":
          return a.price - b.price;

        case "price-desc":
          return b.price - a.price;

        case "title-asc":
          return a.title.localeCompare(
            b.title,
            lang,
          );

        default:
          return 0;
      }
    });
  }, [
    events,
    category,
    format,
    price,
    sort,
    lang,
  ]);

  return {
    events,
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

    refetch: fetchEvents,

    lang,
    t,

    setFilteredEvents: setEvents,
  };
}