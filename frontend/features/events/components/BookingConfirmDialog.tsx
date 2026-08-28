"use client";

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
import { useLocale } from "@/lib/i18n/locale-provider";

interface BookingConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isBooking: boolean;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  error: string | null;
}

function formatDateTime(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BookingConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isBooking,
  eventTitle,
  eventDate,
  eventLocation,
  error,
}: BookingConfirmDialogProps) {
  const { lang, t } = useLocale();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t.eventDetail.booking.confirmTitle}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t.eventDetail.booking.confirmDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2 text-sm text-zinc-600">
          <p className="font-medium text-zinc-900">{eventTitle}</p>
          <p>{formatDateTime(eventDate, lang)}</p>
          <p>{eventLocation}</p>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBooking}>
            {t.eventDetail.booking.cancelButton}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isBooking}
          >
            {isBooking
              ? t.eventDetail.booking.bookingButton
              : t.eventDetail.booking.confirmButton}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
