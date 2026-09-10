"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { EventForm } from "@/features/events/components/EventForm";
import { useEventForm } from "@/features/events/hooks/useEventForm";

export default function AddEventPage() {
  const router = useRouter();
  const { lang } = useLocale();
  const { showToast } = useToast();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const { form, saving, serverError, onSubmit } = useEventForm({
    mode: "create",
    userId: user?.id ?? 0,
  });

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            You must be signed in to create an event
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

  const handleSubmit = async () => {
    const success = await onSubmit();
    if (success) {
      showToast("Event created successfully!", "success");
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
            New Event
          </span>
          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        <EventForm
          form={form}
          onSubmit={handleSubmit}
          saving={saving}
          serverError={serverError}
          mode="create"
        />
      </div>
    </main>
  );
}
