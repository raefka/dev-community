"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { EventForm } from "@/features/events/components/EventForm";
import { useEventForm } from "@/features/events/hooks/useEventForm";
import { eventsService } from "@/features/events/services/events.service";
import type { EventFormValues } from "@/features/events/types/events.types";

export default function UpdateEventPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { lang } = useLocale();
  const { showToast } = useToast();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const eventId = Number(params?.id);
  const [initialData, setInitialData] = useState<EventFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId || Number.isNaN(eventId)) {
      setError("Invalid event ID");
      setLoading(false);
      return;
    }

    let cancelled = false;

    eventsService
      .getEventRaw(eventId)
      .then((ev) => {
        if (cancelled) return;

        if (ev.userId !== user?.id) {
          setError("You are not authorized to edit this event");
          setLoading(false);
          return;
        }

        const formatDateForInput = (dateStr: string) => {
          const d = new Date(dateStr);
          return d.toISOString().slice(0, 16);
        };

        setInitialData({
          title: ev.title,
          description: ev.description ?? "",
          organization: ev.organization ?? "",
          location: ev.location,
          url: ev.url ?? "",
          image: ev.image ?? "",
          price: ev.price,
          isOnline: ev.isOnline,
          nbrOfParticipants: ev.nbrOfParticipants,
          startTime: formatDateForInput(ev.startTime),
          endTime: formatDateForInput(ev.endTime),
          tags: ev.tags.map((t) => ({ value: t })),
          gains: ev.gains.map((g) => ({ value: g })),
          speakers: ev.speakers.map((s) => ({ value: s })),
        });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load event");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [eventId, user?.id]);

  const { form, saving, serverError, onSubmit } = useEventForm({
    mode: "update",
    eventId,
    initialData: initialData ?? undefined,
  });

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            You must be signed in to edit an event
          </p>
          <button
            onClick={() => router.push(`/${lang}/login`)}
            className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {error ?? "Event not found"}
          </p>
          <button
            onClick={() => router.push(`/${lang}/events`)}
            className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Back to events
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    const success = await onSubmit();
    if (success) {
      showToast("Event updated successfully!", "success");
      router.push(`/${lang}/events`);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl">
        {/* Eyebrow */}
        <div className="mb-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
            Edit Event
          </span>
          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        <EventForm
          form={form}
          onSubmit={handleSubmit}
          saving={saving}
          serverError={serverError}
          mode="update"
        />
      </div>
    </main>
  );
}
