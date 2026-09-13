import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { render } from "@react-email/render";
import BookingConfirmationEmail from "@/features/events/emails/booking-confirmation";

const resend = new Resend(process.env.RESEND_API_KEY);

const fromEmail =
  process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { userEmail, userName, eventName, eventDate, eventLocation } = body;

    if (!userEmail || !userName || !eventName || !eventDate || !eventLocation) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const html = await render(
      BookingConfirmationEmail({
        userName,
        eventName,
        eventDate,
        eventLocation,
      }),
    );

    await resend.emails.send({
      from: fromEmail,
      to: userEmail,
      subject: `Booking Confirmed: ${eventName}`,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to send booking email:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 },
    );
  }
}
