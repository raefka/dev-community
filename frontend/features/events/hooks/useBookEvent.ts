"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

import { bookingService } from "../services/booking.service";
import { emailService } from "../services/email.service";

type BookingState = "idle" | "booked" | "unknown";

interface UseBookEventOptions {
  eventId: number;
  eventTitle?: string;
  eventDate?: string;
  eventLocation?: string;
}

export function useBookEvent({
  eventId,
  eventTitle,
  eventDate,
  eventLocation,
}: UseBookEventOptions) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuthStore();
  const { user } = useUserStore();

  const [bookingState, setBookingState] = useState<BookingState>("unknown");
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const hasCheckedBooking = useRef(false);

  // ── Check existing booking on mount ──────────────────────────────────
  useEffect(() => {
    if (hasCheckedBooking.current || !user) return;
    hasCheckedBooking.current = true;

    let cancelled = false;

    (async () => {
      try {
        const bookings = await bookingService.getAllBookings();
        if (cancelled) return;

        const existing = bookings.find(
          (b) => b.eventId === eventId && b.userId === user.id,
        );

        if (existing) {
          setBookingId(existing.id);
          if (existing.status === "CONFIRMED") {
            setBookingState("booked");
          } else {
            setBookingState("idle");
          }
        } else {
          setBookingState("idle");
        }
      } catch {
        if (!cancelled) setBookingState("idle");
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, user]);

  // ── Book event ───────────────────────────────────────────────────────
  const bookEvent = useCallback(async () => {
    if (!isAuthenticated || !user) {
      showToast(t.eventDetail.booking.signInRequired);
      return;
    }

    if (isBooking) return;

    setIsBooking(true);
    setBookingError(null);

    try {
      const response = await bookingService.createBooking({
        userId: user.id,
        eventId,
      });

      setBookingState("booked");
      setBookingId(response.id);
      showToast(t.eventDetail.booking.bookingSuccess, "success");

      if (user?.email && user?.name && eventDate && eventLocation) {
        emailService
          .sendBookingConfirmation({
            userEmail: user.email,
            userName: user.name,
            eventName: eventTitle ?? "",
            eventDate,
            eventLocation,
          })
          .catch(() => {});
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t.eventDetail.booking.error;
      setBookingError(message);
      showToast(message);
    } finally {
      setIsBooking(false);
    }
  }, [eventId, eventTitle, eventDate, eventLocation, isAuthenticated, user, isBooking, t, showToast]);

  const isFree = true;
  const isFull = false;
  const canBook =
    bookingState === "idle" && !isBooking && !isFull;

  return {
    bookingState,
    bookingId,
    isBooking,
    bookingError,
    isFree,
    canBook,
    bookEvent,
    t,
  };
}
