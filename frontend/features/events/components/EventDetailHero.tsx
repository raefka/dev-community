import type { Dictionary } from "@/lib/i18n/dictionaries";

import type {
  EventCategory,
  EventFormat,
  ScheduleItem,
} from "../types/events.types";

type EventDetailHeroProps = {
  category: EventCategory;
  format: EventFormat;
  catBadge: string;
  fmtDot: string;
  isPast: boolean;
  catLabel: string;
  fmtLabel: string;
  t: Dictionary;
};

export function EventDetailHero({
  category,
  isPast,
  catBadge,
  fmtDot,
  catLabel,
  fmtLabel,
  t,
}: EventDetailHeroProps) {
  return (
    <div className="relative h-[420px] w-full overflow-hidden bg-gradient-to-br from-orange-950 via-zinc-900 to-black">
      <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-50 via-transparent to-black/20" />

      <div className="relative flex items-center justify-between p-5">
        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${catBadge}`}
          >
            <svg
              className="h-3 w-3"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M11 3a1 1 0 10-2 0v6H4a1 1 0 000 2h5v6a1 1 0 102 0v-6h5a1 1 0 100-2h-5V3z" />
            </svg>
            {catLabel}
          </span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-white/90">
            <span
              className={`h-1.5 w-1.5 rounded-full ${fmtDot}`}
            />
            {fmtLabel}
          </span>
        </div>

        {isPast && (
          <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-zinc-700 backdrop-blur-sm">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {t.eventDetail.pastEvent}
          </span>
        )}
      </div>
    </div>
  );
}
