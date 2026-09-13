export interface SendBookingEmailPayload {
  userEmail: string;
  userName: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
}

export const emailService = {
  async sendBookingConfirmation(
    payload: SendBookingEmailPayload,
  ): Promise<void> {
    const res = await fetch("/api/send-booking-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error || "Failed to send booking email");
    }
  },
};
