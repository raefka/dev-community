"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { useLocale } from "@/lib/i18n/locale-provider";

import { eventsService } from "../services/events.service";
import {
  DETAIL_CATEGORY_META,
  DETAIL_FORMAT_META,
  formatDateRangeWithDays,
  formatTime,
  formatLabelKey,
} from "../utils/events.utils";

import type {
  EventDetail,
  EventDetailTab,
  ScheduleItem,
} from "../types/events.types";

export function useEventDetail() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useLocale();
  const eventId = Number(params?.id);
  const invalidId = !eventId || Number.isNaN(eventId);

  const [event, setEvent] = useState<EventDetail | null>(
    null,
  );
  const [status, setStatus] = useState<
    "loading" | "error" | "ready"
  >(invalidId ? "error" : "loading");
  const [tab, setTab] = useState<EventDetailTab>("about");

  useEffect(() => {
    if (invalidId) return;
    let cancelled = false;

    eventsService
      .getEventById(eventId)
      .then((ev) => {
        if (cancelled) return;
        setEvent(ev);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const cat = event
    ? DETAIL_CATEGORY_META[event.category]
    : null;
  const fmt = event
    ? DETAIL_FORMAT_META[event.format]
    : null;

  const dateInfo = event
    ? formatDateRangeWithDays(
        event.startDate,
        event.endDate,
        lang,
      )
    : null;

  const pct = event
    ? Math.min(
        100,
        Math.round(
          (event.registered / event.capacity) * 100,
        ),
      )
    : 0;

  const schedule: ScheduleItem[] = event
    ? [
        {
          id: 1,
          time: formatTime(event.startDate, lang),
          title: t.eventDetail.scheduleStart,
        },
        {
          id: 2,
          time: formatTime(event.endDate, lang),
          title: t.eventDetail.scheduleEnd,
        },
      ]
    : [];

  const catLabel = event
    ? t.events.filters[event.category]
    : "";
  const fmtLabel = event
    ? t.events.filters[formatLabelKey(event.format)]
    : "";

  return {
    event,
    status,
    tab,
    setTab,
    cat,
    fmt,
    dateInfo,
    pct,
    schedule,
    catLabel,
    fmtLabel,
    lang,
    t,
  };
}
