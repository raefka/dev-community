import Link from "next/link";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import {
  CARD_GRADIENTS,
  CATEGORY_META,
  FORMAT_META,
  formatDateRange,
} from "../utils/events.utils";
import { eventsService } from "../services/events.service";

import type { Event } from "../types/events.types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface EventCardProps {
  event: Event;
  lang: string;
  currentUserId?: number;
  onDelete?: (eventId: number) => void;

  labels: {
    category: string;
    format: string;
    featured: string;
    bookmark: string;
    attending: string;
    free: string;
    details: string;
    registerNow: string;
    viewDetails: string;
  };
}

export function EventCard({
  event,
  lang,
  currentUserId,
  onDelete,
  labels,
}: EventCardProps) {
  const [deleting, setDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const category =
    CATEGORY_META[event.category];

  const format =
    FORMAT_META[event.format];

  const percentage =
    event.capacity > 0
      ? Math.min(
          100,
          Math.round(
            (event.attendees / event.capacity) *
              100,
          ),
        )
      : 0;

  const isFeatured = event.featured;
  const isOwner = currentUserId === event.userId;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await eventsService.deleteEvent(event.id);
      onDelete?.(event.id);
    } catch {
      // Error handled silently
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <article
        className={`group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100 transition-all hover:shadow-lg hover:ring-indigo-200 ${
          isFeatured
            ? "sm:col-span-2 lg:col-span-3"
            : ""
        }`}
      >
        <div
          className={`relative flex ${
            isFeatured
              ? "flex-col sm:flex-row"
              : "flex-col"
          }`}
        >
          {/* Header */}
          <div
            className={`relative flex shrink-0 items-end overflow-hidden bg-gradient-to-br ${
              CARD_GRADIENTS[event.category]
            } ${
              isFeatured
                ? "h-56 sm:h-auto sm:w-2/5"
                : "h-40"
            }`}
          >
            {event.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.image}
                alt={event.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:20px_20px]" />

            {/* Category */}
            <div className="absolute left-3 top-3 flex items-center gap-2">
              <span
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${category.badge}`}
              >
                {category.icon}

                {labels.category}
              </span>

              {isFeatured && (
                <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 ring-1 ring-emerald-400/30">
                  <svg
                    className="h-3 w-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.363 1.118l1.287 3.958c.3.922-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.783.57-1.838-.196-1.538-1.118l1.287-3.958a1 1 0 00-.363-1.118L2.063 9.385c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.285-3.958z" />
                  </svg>

                  {labels.featured}
                </span>
              )}
            </div>

            {/* Owner Actions */}
            {isOwner && (
              <div className="absolute right-3 top-3 flex items-center gap-1">
                <Link
                  href={`/${lang}/updateevent/${event.id}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-sm transition hover:bg-red-500/80"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Bookmark */}
            {!isOwner && (
              <button
                type="button"
                aria-label={labels.bookmark}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
              >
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
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col p-5">
            {/* Format */}
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <span
                className={`h-1.5 w-1.5 rounded-full ${format.dot}`}
              />

              {labels.format}
            </div>

            {/* Title */}
            <h3 className="mb-2 text-lg font-semibold leading-6 text-zinc-900">
              {event.title}
            </h3>

            {/* Description */}
            <p className="mb-4 line-clamp-2 text-sm leading-5 text-zinc-500">
              {event.description}
            </p>

            {/* Metadata */}
            <div className="mb-3 space-y-1.5">
              <div className="flex items-center gap-2 text-sm text-zinc-600">
                <svg
                  className="h-4 w-4 shrink-0 text-zinc-400"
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

                <span>
                  {formatDateRange(
                    event.startDate,
                    event.endDate,
                    lang,
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-zinc-600">
                <svg
                  className="h-4 w-4 shrink-0 text-zinc-400"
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

                <span className="truncate">
                  {event.location}
                </span>
              </div>
            </div>

            {/* Tags */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              {event.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-500"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-auto space-y-3 border-t border-zinc-100 pt-4">
              {/* Capacity */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-500">
                  <span>
                    {event.attendees.toLocaleString(
                      lang,
                    )}{" "}
                    /{" "}
                    {event.capacity.toLocaleString(
                      lang,
                    )}{" "}
                    {labels.attending}
                  </span>

                  <span>{percentage}%</span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-zinc-900">
                  {event.price === 0
                    ? labels.free
                    : `$${event.price}`}
                </span>

                <div className="flex items-center gap-2">
                  {isFeatured && (
                    <Link
                      href={`/event/${event.id}`}
                      className="flex items-center gap-1 rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50"
                    >
                      {labels.details}
                    </Link>
                  )}

                  <Link
                    href={`/event/${event.id}`}
                    className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    {isFeatured
                      ? labels.registerNow
                      : labels.viewDetails}

                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{event.title}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}