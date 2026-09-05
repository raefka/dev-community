import type {
  EventCategory,
  EventFormat,
  FormatFilterKey,
} from "../types/events.types";

export function formatLabelKey(
  format: EventFormat,
): FormatFilterKey {
  switch (format) {
    case "in-person":
      return "inPerson";

    case "virtual":
      return "virtual";

    case "hybrid":
      return "hybrid";
  }
}

export function formatDateRange(
  start: string,
  end: string,
  locale: string,
): string {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
  };

  if (start === end) {
    return startDate.toLocaleDateString(
      locale,
      {
        ...options,
        year: "numeric",
      },
    );
  }

  const sameMonth =
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() ===
      endDate.getFullYear();

  const startString =
    startDate.toLocaleDateString(
      locale,
      options,
    );

  const endString = sameMonth
    ? endDate.toLocaleDateString(locale, {
        day: "numeric",
        year: "numeric",
      })
    : endDate.toLocaleDateString(locale, {
        ...options,
        year: "numeric",
      });

  return `${startString} - ${endString}`;
}

export const CATEGORY_META: Record<
  EventCategory,
  {
    badge: string;
    icon: React.ReactNode;
  }
> = {
  hackathon: {
    badge:
      "bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/30",
    icon: (
      <svg
        className="h-3 w-3"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M11 3a1 1 0 10-2 0v6H4a1 1 0 000 2h5v6a1 1 0 102 0v-6h5a1 1 0 100-2h-5V3z" />
      </svg>
    ),
  },

  conference: {
    badge:
      "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
    icon: (
      <svg
        className="h-3 w-3"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M7 4a3 3 0 116 0v4a3 3 0 11-6 0V4zM5 10a1 1 0 011 1 4 4 0 008 0 1 1 0 112 0 6 6 0 01-5 5.917V19h2a1 1 0 110 2H7a1 1 0 110-2h2v-2.083A6 6 0 014 11a1 1 0 011-1z" />
      </svg>
    ),
  },

  workshop: {
    badge:
      "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
    icon: (
      <svg
        className="h-3 w-3"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 9l-3 3 3 3m8-6l3 3-3 3M14 4l-4 16"
        />
      </svg>
    ),
  },

  meetup: {
    badge:
      "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
    icon: (
      <svg
        className="h-3 w-3"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M5 3a1 1 0 000 2h10a1 1 0 100-2H5zM4 7a1 1 0 011-1h9a2 2 0 012 2v1a3 3 0 01-3 3h-.5a3.5 3.5 0 01-3.163 2H9.663A3.5 3.5 0 016.5 12H6a3 3 0 01-3-3V7a1 1 0 011-1z" />
      </svg>
    ),
  },

  webinar: {
    badge:
      "bg-purple-500/15 text-purple-300 ring-1 ring-purple-400/30",
    icon: (
      <svg
        className="h-3 w-3"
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
    ),
  },
};

export const FORMAT_META: Record<
  EventFormat,
  {
    dot: string;
  }
> = {
  "in-person": {
    dot: "bg-emerald-400",
  },

  virtual: {
    dot: "bg-purple-400",
  },

  hybrid: {
    dot: "bg-orange-400",
  },
};

export const CARD_GRADIENTS: Record<
  EventCategory,
  string
> = {
  hackathon:
    "from-orange-950 via-zinc-900 to-black",

  conference:
    "from-indigo-950 via-zinc-900 to-black",

  workshop:
    "from-emerald-950 via-zinc-900 to-black",

  meetup:
    "from-amber-950 via-zinc-900 to-black",

  webinar:
    "from-purple-950 via-zinc-900 to-black",
};

export const DETAIL_CATEGORY_META: Record<
  EventCategory,
  { badge: string }
> = {
  hackathon: { badge: "bg-orange-500/90 text-white" },
  conference: { badge: "bg-indigo-500/90 text-white" },
  workshop: { badge: "bg-emerald-500/90 text-white" },
  meetup: { badge: "bg-amber-500/90 text-white" },
  webinar: { badge: "bg-purple-500/90 text-white" },
};

export const DETAIL_FORMAT_META: Record<
  EventFormat,
  { dot: string }
> = {
  "in-person": { dot: "bg-emerald-400" },
  virtual: { dot: "bg-purple-400" },
  hybrid: { dot: "bg-orange-400" },
};

export function formatDateRangeWithDays(
  start: string,
  end: string,
  locale: string,
): { range: string; days: number } {
  const s = new Date(start);
  const e = new Date(end);
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
  };
  const sameMonth =
    s.getMonth() === e.getMonth() &&
    s.getFullYear() === e.getFullYear();
  const startStr = s.toLocaleDateString(locale, opts);
  const endStr = sameMonth
    ? e.toLocaleDateString(locale, {
        day: "numeric",
        year: "numeric",
      })
    : e.toLocaleDateString(locale, {
        ...opts,
        year: "numeric",
      });
  const days =
    Math.round(
      (e.getTime() - s.getTime()) / 86400000,
    ) + 1;
  return {
    range: `${startStr} \u2013 ${endStr}`,
    days,
  };
}

export function formatTime(
  iso: string,
  locale: string,
): string {
  return new Date(iso).toLocaleString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}