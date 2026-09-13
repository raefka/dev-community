import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";

interface BookingConfirmationEmailProps {
  userName: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function BookingConfirmationEmail({
  userName,
  eventName,
  eventDate,
  eventLocation,
}: BookingConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        Your booking for {eventName} is confirmed!
      </Preview>
      <Body style={body}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={headerHeading}>🎉 Booking Confirmed</Heading>
          </Section>

          {/* Greeting */}
          <Section style={content}>
            <Text style={greeting}>Hi {userName},</Text>
            <Text style={paragraph}>
              Your spot has been reserved. Here are your booking details:
            </Text>
          </Section>

          {/* Event Card */}
          <Section style={eventCard}>
            <Text style={eventLabel}>EVENT</Text>
            <Heading as="h2" style={eventNameStyle}>
              {eventName}
            </Heading>

            <Hr style={divider} />

            <Section style={detailRow}>
              <Text style={detailLabel}>📅 Date & Time</Text>
              <Text style={detailValue}>{eventDate}</Text>
            </Section>

            <Section style={detailRow}>
              <Text style={detailLabel}>📍 Location</Text>
              <Text style={detailValue}>{eventLocation}</Text>
            </Section>

            <Section style={detailRow}>
              <Text style={detailLabel}>✅ Status</Text>
              <Text style={statusBadge}>CONFIRMED</Text>
            </Section>
          </Section>

          {/* CTA */}
          <Section style={ctaSection}>
            <Link href={`${baseUrl}/events`} style={ctaButton}>
              View More Events
            </Link>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Hr style={footerDivider} />
            <Text style={footerText}>
              This email was sent to you because you booked an event on{" "}
              <Link href={baseUrl} style={footerLink}>
                DevCommunity
              </Link>
              .
            </Text>
            <Text style={footerText}>
              If you didn&apos;t make this booking, please ignore this email.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: "#f4f4f5",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  margin: 0,
  padding: 0,
};

const container = {
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  margin: "40px auto",
  maxWidth: "560px",
  overflow: "hidden" as const,
};

const header = {
  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  padding: "40px 32px",
  textAlign: "center" as const,
};

const headerHeading = {
  color: "#ffffff",
  fontSize: "26px",
  fontWeight: "700" as const,
  margin: 0,
  letterSpacing: "-0.5px",
};

const content = {
  padding: "32px 32px 0",
};

const greeting = {
  color: "#18181b",
  fontSize: "18px",
  fontWeight: "600" as const,
  margin: "0 0 12px",
};

const paragraph = {
  color: "#52525b",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 24px",
};

const eventCard = {
  backgroundColor: "#fafafa",
  borderRadius: "10px",
  border: "1px solid #e4e4e7",
  margin: "0 32px",
  padding: "24px",
};

const eventLabel = {
  color: "#6366f1",
  fontSize: "11px",
  fontWeight: "700" as const,
  letterSpacing: "1.5px",
  margin: "0 0 8px",
  textTransform: "uppercase" as const,
};

const eventNameStyle = {
  color: "#18181b",
  fontSize: "22px",
  fontWeight: "700" as const,
  margin: "0 0 16px",
  lineHeight: "1.3",
};

const divider = {
  borderColor: "#e4e4e7",
  margin: "16px 0",
};

const detailRow = {
  marginBottom: "14px",
};

const detailLabel = {
  color: "#71717a",
  fontSize: "12px",
  fontWeight: "600" as const,
  margin: "0 0 4px",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
};

const detailValue = {
  color: "#18181b",
  fontSize: "15px",
  fontWeight: "500" as const,
  margin: 0,
  lineHeight: "1.5",
};

const statusBadge = {
  backgroundColor: "#dcfce7",
  color: "#16a34a",
  fontSize: "13px",
  fontWeight: "700" as const,
  padding: "4px 12px",
  borderRadius: "6px",
  display: "inline-block" as const,
  margin: 0,
};

const ctaSection = {
  padding: "28px 32px",
  textAlign: "center" as const,
};

const ctaButton = {
  backgroundColor: "#6366f1",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600" as const,
  textDecoration: "none",
  padding: "12px 28px",
  borderRadius: "8px",
  display: "inline-block" as const,
};

const footer = {
  padding: "0 32px 32px",
};

const footerDivider = {
  borderColor: "#e4e4e7",
  margin: "0 0 20px",
};

const footerText = {
  color: "#a1a1aa",
  fontSize: "13px",
  lineHeight: "1.5",
  margin: "0 0 8px",
  textAlign: "center" as const,
};

const footerLink = {
  color: "#6366f1",
  textDecoration: "underline",
};
