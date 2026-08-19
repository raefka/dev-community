import { apiFetch } from "@/lib/api";

import type {
  BackendEvent,
  Event,
  EventsResponse,
} from "../types/events.types";

function deriveCategory(tags: string[]): Event["category"] {
  const text = tags.join(" ").toLowerCase();

  const categories: Event["category"][] = [
    "hackathon",
    "conference",
    "workshop",
    "meetup",
    "webinar",
  ];

  for (const category of categories) {
    if (text.includes(category)) {
      return category;
    }
  }

  return "conference";
}

function mapBackendEvent(
  event: BackendEvent,
): Event {
  return {
    id: event.id,
    title: event.title,
    description: event.description ?? "",
    category: deriveCategory(event.tags),
    format: event.isOnline
      ? "virtual"
      : "in-person",
    startDate: event.startTime,
    endDate: event.endTime,
    location: event.location,
    price: event.price,
    attendees: event._count?.Bookings ?? 0,
    capacity: event.nbrOfParticipants,
    tags: event.tags,
    featured: false,
    organizer: {
      name: event.organization ?? "—",
    },
  };
}

export const eventsService = {
  async getEvents(): Promise<Event[]> {
    const response = await apiFetch<EventsResponse>(
      "/events?limit=100",
    );

    return response.data.map(mapBackendEvent);
  },
};