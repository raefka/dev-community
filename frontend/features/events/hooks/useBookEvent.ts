"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";

import {
  bookingService,
  isPaidResponse,
} from "../services/booking.service";

type BookingState = "idle" | "booked" | "pending" | "unknown";

interface UseBookEventOptions {
  eventId: number;
  eventTitle?: string;
  eventPrice: number;
  eventDate?: string;
  eventLocation?: string;
  currency?: string;
}

export function useBookEvent({
  eventId,
  eventPrice,
}: UseBookEventOptions) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuthStore();
  const { user } = useUserStore();

  const [bookingState, setBookingState] = useState<BookingState>("unknown");
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  const hasCheckedBooking = useRef(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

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
          } else if (existing.status === "PENDING") {
            setBookingState("pending");
            startPolling(existing.id);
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

  // ── Handle post-payment return ───────────────────────────────────────
  useEffect(() => {
    const payment = searchParams.get("payment");

    if (!payment) return;

    if (payment === "success") {
      showToast(t.eventDetail.booking.processingPayment, "success");

      // Find the PENDING booking for this event and poll it
      (async () => {
        setPaymentStatus("processing");
        try {
          const bookings = await bookingService.getAllBookings();
          const pending = bookings.find(
            (b) =>
              b.eventId === eventId &&
              b.userId === user?.id &&
              b.status === "PENDING",
          );

          if (pending) {
            setBookingId(pending.id);
            startPolling(pending.id);
          } else {
            // Might already be confirmed via webhook
            const confirmed = bookings.find(
              (b) =>
                b.eventId === eventId &&
                b.userId === user?.id &&
                b.status === "CONFIRMED",
            );
            if (confirmed) {
              setBookingState("booked");
              setPaymentStatus("confirmed");
              showToast(t.eventDetail.booking.paymentConfirmed, "success");
            }
          }
        } catch {
          // Silent — polling will pick it up
        }
      })();
    } else if (payment === "cancelled") {
      showToast(t.eventDetail.booking.bookingCancelled);
    }

    // Clean up query params
    const url = new URL(window.location.href);
    url.searchParams.delete("payment");
    router.replace(url.pathname + url.search, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ── Polling for booking status ───────────────────────────────────────
  function startPolling(id: number) {
    if (pollingRef.current) clearInterval(pollingRef.current);

    let attempts = 0;
    const maxAttempts = 8; // ~16 seconds at 2s intervals

    pollingRef.current = setInterval(async () => {
      attempts++;
      try {
        const status = await bookingService.getBookingStatus(id);
        if (status.status === "CONFIRMED") {
          stopPolling();
          setBookingState("booked");
          setPaymentStatus("confirmed");
          showToast(t.eventDetail.booking.paymentConfirmed, "success");
        } else if (
          status.status === "EXPIRED" ||
          status.status === "CANCELLED"
        ) {
          stopPolling();
          setBookingState("idle");
          setPaymentStatus(null);
          showToast(t.eventDetail.booking.bookingCancelled);
        } else if (attempts >= maxAttempts) {
          stopPolling();
          setPaymentStatus("checkBack");
        }
      } catch {
        if (attempts >= maxAttempts) stopPolling();
      }
    }, 2000);
  }

  function stopPolling() {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }

  useEffect(() => {
    return () => stopPolling();
  }, []);

  // ── Book event ───────────────────────────────────────────────────────
  const bookEvent = useCallback(async () => {
    if (!isAuthenticated || !user) {
      showToast(t.eventDetail.booking.signInRequired);
      return;
    }

    if (isBooking) return; // prevent double-click

    setIsBooking(true);
    setBookingError(null);

    try {
      const response = await bookingService.createBooking({
        userId: user.id,
        eventId,
      });

      if (isPaidResponse(response)) {
        // Paid event — redirect to Stripe
        setBookingState("pending");
        setBookingId(response.booking.id);
        window.location.href = response.checkoutUrl;
        return;
      }

      // Free event — confirmed immediately
      setBookingState("booked");
      setBookingId(response.id);
      showToast(t.eventDetail.booking.bookingSuccess, "success");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t.eventDetail.booking.error;
      setBookingError(message);
      showToast(message);
    } finally {
      setIsBooking(false);
    }
  }, [eventId, isAuthenticated, user, isBooking, t, showToast]);

  const isFree = eventPrice === 0;
  const isFull = false; // Would need capacity info — left as placeholder
  const canBook =
    bookingState === "idle" && !isBooking && !isFull;

  return {
    bookingState,
    bookingId,
    isBooking,
    bookingError,
    paymentStatus,
    isFree,
    canBook,
    bookEvent,
    t,
  };
}
