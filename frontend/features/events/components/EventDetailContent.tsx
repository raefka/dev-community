import { TabButton } from "./TabButton";

import type { Dictionary } from "@/lib/i18n/dictionaries";

import type {
  EventDetail,
  EventDetailTab,
  ScheduleItem,
  Speaker,
} from "../types/events.types";

type EventDetailContentProps = {
  event: EventDetail;
  tab: EventDetailTab;
  setTab: (tab: EventDetailTab) => void;
  schedule: ScheduleItem[];
  t: Dictionary;
  lang: string;
};

export function EventDetailContent({
  event,
  tab,
  setTab,
  schedule,
  t,
  lang,
}: EventDetailContentProps) {
  return (
    <div className="lg:col-span-2">
      <h1 className="mb-3 text-2xl font-bold text-zinc-900 sm:text-3xl">
        {event.title}
      </h1>

      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-zinc-600">
        <span className="flex items-center gap-1.5">
          <svg
            className="h-4 w-4 text-indigo-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2M5 21H3m4-14h6m-6 4h6m-6 4h4"
            />
          </svg>
          {t.eventDetail.by}{" "}
          <span className="font-semibold text-zinc-800">
            {event.organizer.name}
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-indigo-600">
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          {event.registered.toLocaleString(lang)}{" "}
          {t.eventDetail.registered}
        </span>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {event.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-zinc-500 ring-1 ring-zinc-200"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Tabs */}
      <div className="mb-6 flex items-center gap-6 border-b border-zinc-200">
        <TabButton
          active={tab === "about"}
          onClick={() => setTab("about")}
        >
          {t.eventDetail.tabs.about}
        </TabButton>
        <TabButton
          active={tab === "schedule"}
          onClick={() => setTab("schedule")}
          count={schedule.length}
        >
          {t.eventDetail.tabs.schedule}
        </TabButton>
        <TabButton
          active={tab === "speakers"}
          onClick={() => setTab("speakers")}
          count={event.speakers.length}
        >
          {t.eventDetail.tabs.speakers}
        </TabButton>
      </div>

      {tab === "about" && (
        <AboutTab event={event} t={t} />
      )}

      {tab === "schedule" && (
        <ScheduleTab schedule={schedule} />
      )}

      {tab === "speakers" && (
        <SpeakersTab speakers={event.speakers} />
      )}
    </div>
  );
}

function AboutTab({
  event,
  t,
}: {
  event: EventDetail;
  t: Dictionary;
}) {
  return (
    <div>
      <div className="space-y-4 text-[15px] leading-7 text-zinc-600">
        <p>{event.description}</p>
      </div>

      <h2 className="mb-4 mt-8 text-lg font-bold text-zinc-900">
        {t.eventDetail.whatYouGet}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {event.whatYouGet.map((item, i) => (
          <div
            key={i}
            className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700"
          >
            <svg
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScheduleTab({
  schedule,
}: {
  schedule: ScheduleItem[];
}) {
  return (
    <ol className="space-y-4">
      {schedule.map((item) => (
        <li
          key={item.id}
          className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-4"
        >
          <span className="w-24 shrink-0 text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {item.time}
          </span>
          <div>
            <p className="text-sm font-medium text-zinc-900">
              {item.title}
            </p>
            {item.speaker && (
              <p className="mt-0.5 text-xs text-zinc-500">
                {item.speaker}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function SpeakersTab({
  speakers,
}: {
  speakers: Speaker[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {speakers.map((speaker) => (
        <div
          key={speaker.id}
          className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
            {speaker.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              {speaker.name}
            </p>
            {speaker.role && (
              <p className="text-xs text-zinc-500">
                {speaker.role}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
