import { apiFetch, ApiError } from "@/lib/api";

import type {
  Booking,
  BookingStatusResponse,
  FreeBookingResponse,
  PaidBookingResponse,
} from "../types/events.types";

export interface CreateBookingPayload {
  userId: number;
  eventId: number;
}

export const bookingService = {
  async createBooking(
    payload: CreateBookingPayload,
  ): Promise<FreeBookingResponse | PaidBookingResponse> {
    return apiFetch<FreeBookingResponse | PaidBookingResponse>("/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  async getBookingStatus(
    bookingId: number,
  ): Promise<BookingStatusResponse> {
    return apiFetch<BookingStatusResponse>(
      `/booking/status/${bookingId}`,
    );
  },

  async getAllBookings(): Promise<Booking[]> {
    return apiFetch<Booking[]>("/booking");
  },
};

export function isPaidResponse(
  res: FreeBookingResponse | PaidBookingResponse,
): res is PaidBookingResponse {
  return "checkoutUrl" in res;
}

export { ApiError };
