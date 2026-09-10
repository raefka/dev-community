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
  image?: string;
  userId: number;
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
  image: string | null;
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

// ---------------------------------------------------------------------------
// Event detail types
// ---------------------------------------------------------------------------

export type ScheduleItem = {
  id: number;
  time: string;
  title: string;
  speaker?: string;
};

export type Speaker = {
  id: number;
  name: string;
  role?: string;
};

export type EventDetail = {
  id: number;
  title: string;
  category: EventCategory;
  format: EventFormat;
  isPast: boolean;
  organizer: { name: string };
  registered: number;
  capacity: number;
  tags: string[];
  description: string;
  whatYouGet: string[];
  schedule: ScheduleItem[];
  speakers: Speaker[];
  price: number;
  startDate: string;
  endDate: string;
  location: string;
  url: string | null;
};

export type EventDetailTab = "about" | "schedule" | "speakers";

// ---------------------------------------------------------------------------
// Event form types
// ---------------------------------------------------------------------------

export interface EventFormValues {
  title: string;
  description: string;
  organization: string;
  location: string;
  url: string;
  image: string;
  price: number;
  isOnline: boolean;
  nbrOfParticipants: number;
  startTime: string;
  endTime: string;
  tags: { value: string }[];
  gains: { value: string }[];
  speakers: { value: string }[];
}