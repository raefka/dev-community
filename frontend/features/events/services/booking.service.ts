import { apiFetch, ApiError } from "@/lib/api";

import type { FreeBookingResponse, Booking } from "../types/events.types";

export interface CreateBookingPayload {
  userId: number;
  eventId: number;
}

export const bookingService = {
  async createBooking(
    payload: CreateBookingPayload,
  ): Promise<FreeBookingResponse> {
    return apiFetch<FreeBookingResponse>("/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  },

  async getAllBookings(): Promise<Booking[]> {
    return apiFetch<Booking[]>("/booking");
  },
};

export { ApiError };
