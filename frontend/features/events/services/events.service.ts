import { apiFetch } from "@/lib/api";

import type {
  BackendEvent,
  Event,
  EventDetail,
  EventFormValues,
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
    image: event.image ?? undefined,
    userId: event.userId,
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

  async getEventById(id: number): Promise<EventDetail> {
    const ev = await apiFetch<BackendEvent>(`/events/${id}`);

    return {
      id: ev.id,
      title: ev.title,
      category: deriveCategory(ev.tags),
      format: ev.isOnline ? "virtual" : "in-person",
      isPast: new Date(ev.endTime).getTime() < Date.now(),
      organizer: { name: ev.organization ?? "—" },
      registered: ev._count?.Bookings ?? 0,
      capacity: ev.nbrOfParticipants,
      tags: ev.tags,
      description: ev.description ?? "",
      whatYouGet: ev.gains,
      schedule: [],
      speakers: ev.speakers.map((name, i) => ({
        id: i + 1,
        name,
      })),
      price: ev.price,
      startDate: ev.startTime,
      endDate: ev.endTime,
      location: ev.location,
      url: ev.url,
    };
  },

  async getEventRaw(id: number): Promise<BackendEvent> {
    return apiFetch<BackendEvent>(`/events/${id}`);
  },

  async createEvent(
    values: EventFormValues,
    userId: number,
  ): Promise<BackendEvent> {
    return apiFetch<BackendEvent>("/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: values.title,
        description: values.description || null,
        organization: values.organization || null,
        location: values.location,
        url: values.url || null,
        image: values.image || null,
        price: values.price,
        isOnline: values.isOnline,
        nbrOfParticipants: values.nbrOfParticipants,
        startTime: values.startTime,
        endTime: values.endTime,
        tags: values.tags.map((t) => t.value.trim()).filter(Boolean),
        gains: values.gains.map((g) => g.value.trim()).filter(Boolean),
        speakers: values.speakers.map((s) => s.value.trim()).filter(Boolean),
        userId,
      }),
    });
  },

  async updateEvent(
    id: number,
    values: EventFormValues,
  ): Promise<BackendEvent> {
    return apiFetch<BackendEvent>(`/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: values.title,
        description: values.description || null,
        organization: values.organization || null,
        location: values.location,
        url: values.url || null,
        image: values.image || null,
        price: values.price,
        isOnline: values.isOnline,
        nbrOfParticipants: values.nbrOfParticipants,
        startTime: values.startTime,
        endTime: values.endTime,
        tags: values.tags.map((t) => t.value.trim()).filter(Boolean),
        gains: values.gains.map((g) => g.value.trim()).filter(Boolean),
        speakers: values.speakers.map((s) => s.value.trim()).filter(Boolean),
      }),
    });
  },

  async deleteEvent(id: number): Promise<void> {
    await apiFetch(`/events/${id}`, { method: "DELETE" });
  },
};