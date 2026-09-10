"use client";

import { useCallback, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import type { EventFormValues } from "../types/events.types";
import { eventsService } from "../services/events.service";

const eventSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    description: z.string(),
    organization: z.string(),
    location: z.string().min(1, "Location is required"),
    url: z.string(),
    image: z.string(),
    price: z.number().min(0, "Price must be at least 0"),
    isOnline: z.boolean(),
    nbrOfParticipants: z
      .number()
      .min(1, "At least 1 participant required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    tags: z.array(z.object({ value: z.string() })),
    gains: z.array(z.object({ value: z.string() })),
    speakers: z.array(z.object({ value: z.string() })),
  })
  .superRefine((data, ctx) => {
    if (data.endTime && data.startTime && data.endTime < data.startTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End time must be after start time",
        path: ["endTime"],
      });
    }
  });

type UseEventFormOptions =
  | { mode: "create"; userId: number }
  | { mode: "update"; eventId: number; initialData?: EventFormValues };

export function useEventForm(options: UseEventFormOptions) {
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema) as never,
    defaultValues: {
      title: "",
      description: "",
      organization: "",
      location: "",
      url: "",
      image: "",
      price: 0,
      isOnline: false,
      nbrOfParticipants: 50,
      startTime: "",
      endTime: "",
      tags: [],
      gains: [],
      speakers: [],
      ...(options.mode === "update" && options.initialData
        ? options.initialData
        : {}),
    },
  });

  const onSubmit = useCallback(
    async (values: EventFormValues) => {
      setSaving(true);
      setServerError(null);

      try {
        if (options.mode === "create") {
          await eventsService.createEvent(values, options.userId);
        } else {
          await eventsService.updateEvent(options.eventId, values);
        }
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        setServerError(message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [options],
  );

  const handleSubmit = form.handleSubmit(onSubmit as never);

  return {
    form: form as UseFormReturn<EventFormValues>,
    saving,
    serverError,
    onSubmit: handleSubmit,
  };
}

export { eventSchema };
