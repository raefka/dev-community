import { DetailRow } from "./DetailRow";

import type { Dictionary } from "@/lib/i18n/dictionaries";

import type { EventDetail } from "../types/events.types";

type EventDetailSidebarProps = {
  event: EventDetail;
  pct: number;
  range: string;
  days: number;
  fmtLabel: string;
  isFree: boolean;
  bookingState: string;
  isBooking: boolean;
  bookingError: string | null;
  onBook: () => void;
  onDialogOpen: () => void;
  t: Dictionary;
  bt: Dictionary;
  lang: string;
};

export function EventDetailSidebar({
  event,
  pct,
  range,
  days,
  fmtLabel,
  isFree,
  bookingState,
  isBooking,
  bookingError,
  onBook,
  onDialogOpen,
  t,
  bt,
  lang,
}: EventDetailSidebarProps) {
  const isDisabled =
    event.isPast ||
    bookingState === "booked" ||
    bookingState === "pending" ||
    isBooking;

  const handleBook = () => {
    if (event.isPast) return;
    if (bookingState === "booked" || bookingState === "pending") return;
    if (isFree) {
      onDialogOpen();
    } else {
      onBook();
    }
  };

  return (
    <div className="space-y-6 lg:col-span-1">
      <div className="sticky top-6 space-y-6">
        {/* Ticket & booking */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {t.eventDetail.ticketPrice}
          </p>
          <p className="mb-1 text-3xl font-bold text-zinc-900">
            {event.price === 0
              ? t.eventDetail.free
              : `$${event.price}`}
          </p>
          {event.price === 0 && (
            <p className="mb-4 text-sm font-medium text-emerald-600">
              {t.eventDetail.noCreditCard}
            </p>
          )}

          <div className="mb-4">
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500">
              {event.registered.toLocaleString(lang)} /{" "}
              {event.capacity.toLocaleString(lang)}{" "}
              {t.eventDetail.attending}
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            onClick={handleBook}
            disabled={isDisabled}
          >
            {isBooking ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                {isFree
                  ? bt.eventDetail.booking.bookingButton
                  : bt.eventDetail.booking.redirecting}
              </>
            ) : bookingState === "booked" ? (
              <>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {bt.eventDetail.booking.booked}
              </>
            ) : bookingState === "pending" ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                {bt.eventDetail.booking.pendingPayment}
              </>
            ) : event.isPast ? (
              t.eventDetail.pastEvent
            ) : (
              <>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6M5 5h14a1 1 0 011 1v3a2 2 0 000 4v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3a2 2 0 000-4V6a1 1 0 011-1z"
                  />
                </svg>
                {t.eventDetail.registerNow}
              </>
            )}
          </button>

          {bookingError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {bookingError}
            </p>
          )}
        </div>

        {/* Event details */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {t.eventDetail.eventDetails}
          </p>
          <ul className="space-y-4">
            <DetailRow
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              }
              label={range}
              sublabel={`${days} ${t.eventDetail.days}`}
            />
            <DetailRow
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              }
              label={event.location}
              sublabel={event.url ?? ""}
            />
            <DetailRow
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              }
              label={`${event.registered.toLocaleString(lang)} ${t.eventDetail.attending}`}
              sublabel={`${event.capacity.toLocaleString(lang)} ${t.eventDetail.capacity}`}
            />
            <DetailRow
              icon={
                <svg
                  className="h-4 w-4"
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
              }
              label={fmtLabel}
              sublabel={t.eventDetail.eventFormat}
            />
            <DetailRow
              icon={
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2M5 21H3m4-14h6m-6 4h6m-6 4h4"
                  />
                </svg>
              }
              label={event.organizer.name}
              sublabel={t.eventDetail.organizer}
            />
          </ul>
        </div>
      </div>
    </div>
  );
}
