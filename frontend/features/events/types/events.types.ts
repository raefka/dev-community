export type EventCategory =
  | "conference"
  | "hackathon"
  | "workshop"
  | "meetup"
  | "webinar";

export type EventFormat =
  | "in-person"
  | "virtual"
  | "hybrid";

export type FormatFilterKey =
  | "inPerson"
  | "virtual"
  | "hybrid";

export type CategoryFilter =
  | "all"
  | EventCategory;

export type FormatFilter =
  | "all"
  | EventFormat;

export type PriceFilter =
  | "all"
  | "free"
  | "paid";

export type SortOption =
  | "earliest"
  | "latest"
  | "price-asc"
  | "price-desc"
  | "title-asc";

export interface Event {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  format: EventFormat;
  startDate: string;
  endDate: string;
  location: string;
  price: number;
  attendees: number;
  capacity: number;
  tags: string[];
  featured?: boolean;
  organizer: {
    name: string;
  };
}


export interface BackendEvent {
  id: number;
  title: string;
  description: string | null;
  organization: string | null;
  gains: string[];
  tags: string[];
  speakers: string[];
  startTime: string;
  endTime: string;
  location: string;
  url: string | null;
  price: number;
  isOnline: boolean;
  nbrOfParticipants: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    email: string;
    name: string | null;
  };
  _count: {
    Bookings: number;
  };
}

export interface EventsResponse {
  data: BackendEvent[];
}

export interface EventsStats {
  upcoming: number;
  conferences: number;
  hackathons: number;
  workshops: number;
  freeEvents: number;
  cities: number;
}

// ---------------------------------------------------------------------------
// Booking types
// ---------------------------------------------------------------------------

export type BookingStatus = "CONFIRMED" | "PENDING" | "CANCELLED" | "EXPIRED";

export type PaymentStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "REFUNDED"
  | "CANCELED"
  | null;

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusResponse {
  bookingId: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  checkoutSessionId: string | null;
}

export interface FreeBookingResponse {
  id: number;
  userId: number;
  eventId: number;
  status: "CONFIRMED";
  createdAt: string;
  updatedAt: string;
}

export interface PaidBookingResponse {
  booking: Booking;
  checkoutUrl: string;
}