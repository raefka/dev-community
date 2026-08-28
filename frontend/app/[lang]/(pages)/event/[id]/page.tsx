'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useLocale } from '@/lib/i18n/locale-provider'
import { apiFetch } from '@/lib/api'
import { useBookEvent } from '@/features/events/hooks/useBookEvent'
import { BookingConfirmDialog } from '@/features/events/components/BookingConfirmDialog'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type EventCategory = 'conference' | 'hackathon' | 'workshop' | 'meetup' | 'webinar'
type EventFormat = 'in-person' | 'virtual' | 'hybrid'
type FormatFilterKey = 'inPerson' | 'virtual' | 'hybrid'

function formatLabelKey(format: EventFormat): FormatFilterKey {
  switch (format) {
    case 'in-person':
      return 'inPerson'
    case 'virtual':
      return 'virtual'
    case 'hybrid':
      return 'hybrid'
  }
}

type ScheduleItem = {
  id: number
  time: string
  title: string
  speaker?: string
}

type Speaker = {
  id: number
  name: string
  role?: string
}

type EventDetail = {
  id: number
  title: string
  category: EventCategory
  format: EventFormat
  isPast: boolean
  organizer: { name: string }
  registered: number
  capacity: number
  tags: string[]
  description: string
  whatYouGet: string[]
  schedule: ScheduleItem[]
  speakers: Speaker[]
  price: number
  startDate: string
  endDate: string
  location: string
  url: string | null
}

// ---------------------------------------------------------------------------
// Backend shape — matches the Prisma `Events` model (GET /events/:id response)
// ---------------------------------------------------------------------------

type BackendEvent = {
  id: number
  title: string
  description: string | null
  organization: string | null
  gains: string[]
  tags: string[]
  speakers: string[]
  startTime: string
  endTime: string
  location: string
  url: string | null
  price: number
  isOnline: boolean
  nbrOfParticipants: number
  userId: number
  createdAt: string
  updatedAt: string
  user: { id: number; email: string; name: string | null }
  _count: { Bookings: number }
}

function deriveCategory(tags: string[]): EventCategory {
  const text = tags.join(' ').toLowerCase()
  const categories: EventCategory[] = ['hackathon', 'conference', 'workshop', 'meetup', 'webinar']
  for (const cat of categories) {
    if (text.includes(cat)) return cat
  }
  return 'conference'
}

function mapBackendEvent(ev: BackendEvent): EventDetail {
  return {
    id: ev.id,
    title: ev.title,
    category: deriveCategory(ev.tags),
    format: ev.isOnline ? 'virtual' : 'in-person',
    isPast: new Date(ev.endTime).getTime() < Date.now(),
    organizer: { name: ev.organization ?? '—' },
    registered: ev._count?.Bookings ?? 0,
    capacity: ev.nbrOfParticipants,
    tags: ev.tags,
    description: ev.description ?? '',
    whatYouGet: ev.gains,
    schedule: [],
    speakers: ev.speakers.map((name, i) => ({ id: i + 1, name })),
    price: ev.price,
    startDate: ev.startTime,
    endDate: ev.endTime,
    location: ev.location,
    url: ev.url,
  }
}

// ---------------------------------------------------------------------------
// Presentation helpers
// ---------------------------------------------------------------------------

const CATEGORY_META: Record<EventCategory, { badge: string }> = {
  hackathon: { badge: 'bg-orange-500/90 text-white' },
  conference: { badge: 'bg-indigo-500/90 text-white' },
  workshop: { badge: 'bg-emerald-500/90 text-white' },
  meetup: { badge: 'bg-amber-500/90 text-white' },
  webinar: { badge: 'bg-purple-500/90 text-white' },
}

const FORMAT_META: Record<EventFormat, { dot: string }> = {
  'in-person': { dot: 'bg-emerald-400' },
  virtual: { dot: 'bg-purple-400' },
  hybrid: { dot: 'bg-orange-400' },
}

function formatDateRange(start: string, end: string, locale: string) {
  const s = new Date(start)
  const e = new Date(end)
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()
  const startStr = s.toLocaleDateString(locale, opts)
  const endStr = sameMonth
    ? e.toLocaleDateString(locale, { day: 'numeric', year: 'numeric' })
    : e.toLocaleDateString(locale, { ...opts, year: 'numeric' })
  const days = Math.round((e.getTime() - s.getTime()) / 86400000) + 1
  return { range: `${startStr} \u2013 ${endStr}`, days }
}

function formatTime(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

type Tab = 'about' | 'schedule' | 'speakers'

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function EventDetailPage() {
  const params = useParams<{ id: string }>()
  const { lang, t } = useLocale()
  const eventId = Number(params?.id)
  const invalidId = !eventId || Number.isNaN(eventId)

  const [event, setEvent] = useState<EventDetail | null>(null)
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>(invalidId ? 'error' : 'loading')
  const [tab, setTab] = useState<Tab>('about')
  const [dialogOpen, setDialogOpen] = useState(false)

  const {
    bookingState,
    isBooking,
    bookingError,
    paymentStatus,
    isFree,
    canBook,
    bookEvent,
    t: bt,
  } = useBookEvent({
    eventId,
    eventTitle: event?.title ?? '',
    eventPrice: event?.price ?? 0,
    eventDate: event?.startDate ?? '',
    eventLocation: event?.location ?? '',
  })

  useEffect(() => {
    if (invalidId) return
    let cancelled = false
    apiFetch<BackendEvent>(`/events/${eventId}`)
      .then((ev) => {
        if (cancelled) return
        setEvent(mapBackendEvent(ev))
        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">{t.eventDetail.loading}</p>
      </div>
    )
  }

  if (status === 'error' || !event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm font-medium text-zinc-700">{t.eventDetail.notFound}</p>
      </div>
    )
  }

  const cat = CATEGORY_META[event.category]
  const fmt = FORMAT_META[event.format]
  const { range, days } = formatDateRange(event.startDate, event.endDate, lang)
  const pct = Math.min(100, Math.round((event.registered / event.capacity) * 100))
  const schedule: ScheduleItem[] = [
    { id: 1, time: formatTime(event.startDate, lang), title: t.eventDetail.scheduleStart },
    { id: 2, time: formatTime(event.endDate, lang), title: t.eventDetail.scheduleEnd },
  ]

  const catLabel = t.events.filters[event.category]
  const fmtLabel = t.events.filters[formatLabelKey(event.format)]

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Hero */}
      <div className="relative h-[420px] w-full overflow-hidden bg-gradient-to-br from-orange-950 via-zinc-900 to-black">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-50 via-transparent to-black/20" />

        <div className="relative flex items-center justify-between p-5">
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${cat.badge}`}
            >
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v6H4a1 1 0 000 2h5v6a1 1 0 102 0v-6h5a1 1 0 100-2h-5V3z" />
              </svg>
              {catLabel}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-white/90">
              <span className={`h-1.5 w-1.5 rounded-full ${fmt.dot}`} />
              {fmtLabel}
            </span>
          </div>

          {event.isPast && (
            <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-zinc-700 backdrop-blur-sm">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t.eventDetail.pastEvent}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Left column */}
          <div className="lg:col-span-2">
            <h1 className="mb-3 text-2xl font-bold text-zinc-900 sm:text-3xl">{event.title}</h1>

            <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-zinc-600">
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2M5 21H3m4-14h6m-6 4h6m-6 4h4" />
                </svg>
                {t.eventDetail.by}{' '}
                <span className="font-semibold text-zinc-800">{event.organizer.name}</span>
              </span>
              <span className="flex items-center gap-1.5 text-indigo-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                {event.registered.toLocaleString(lang)} {t.eventDetail.registered}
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
              <TabButton active={tab === 'about'} onClick={() => setTab('about')}>
                {t.eventDetail.tabs.about}
              </TabButton>
              <TabButton active={tab === 'schedule'} onClick={() => setTab('schedule')} count={schedule.length}>
                {t.eventDetail.tabs.schedule}
              </TabButton>
              <TabButton active={tab === 'speakers'} onClick={() => setTab('speakers')} count={event.speakers.length}>
                {t.eventDetail.tabs.speakers}
              </TabButton>
            </div>

            {tab === 'about' && (
              <div>
                <div className="space-y-4 text-[15px] leading-7 text-zinc-600">
                  <p>{event.description}</p>
                </div>

                <h2 className="mb-4 mt-8 text-lg font-bold text-zinc-900">{t.eventDetail.whatYouGet}</h2>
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
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'schedule' && (
              <ol className="space-y-4">
                {schedule.map((item) => (
                  <li key={item.id} className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                    <span className="w-24 shrink-0 text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      {item.time}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{item.title}</p>
                      {item.speaker && <p className="mt-0.5 text-xs text-zinc-500">{item.speaker}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {tab === 'speakers' && (
              <div className="grid gap-4 sm:grid-cols-2">
                {event.speakers.map((speaker) => (
                  <div key={speaker.id} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
                      {speaker.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{speaker.name}</p>
                      {speaker.role && <p className="text-xs text-zinc-500">{speaker.role}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column / sidebar */}
          <div className="space-y-6 lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">{t.eventDetail.ticketPrice}</p>
                <p className="mb-1 text-3xl font-bold text-zinc-900">
                  {event.price === 0 ? t.eventDetail.free : `$${event.price}`}
                </p>
                {event.price === 0 && (
                  <p className="mb-4 text-sm font-medium text-emerald-600">{t.eventDetail.noCreditCard}</p>
                )}

                <div className="mb-4">
                  <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500">
                    {event.registered.toLocaleString(lang)} / {event.capacity.toLocaleString(lang)}{' '}
                    {t.eventDetail.attending}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <button
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  onClick={() => {
                    if (event.isPast) return
                    if (bookingState === 'booked' || bookingState === 'pending') return
                    if (isFree) {
                      setDialogOpen(true)
                    } else {
                      bookEvent()
                    }
                  }}
                  disabled={event.isPast || bookingState === 'booked' || bookingState === 'pending' || isBooking || (!isFree && !canBook)}
                >
                  {isBooking ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      {isFree ? bt.eventDetail.booking.bookingButton : bt.eventDetail.booking.redirecting}
                    </>
                  ) : bookingState === 'booked' ? (
                    <>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {bt.eventDetail.booking.booked}
                    </>
                  ) : bookingState === 'pending' ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      {bt.eventDetail.booking.pendingPayment}
                    </>
                  ) : event.isPast ? (
                    t.eventDetail.pastEvent
                  ) : (
                    <>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6M5 5h14a1 1 0 011 1v3a2 2 0 000 4v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3a2 2 0 000-4V6a1 1 0 011-1z" />
                      </svg>
                      {t.eventDetail.registerNow}
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">{t.eventDetail.eventDetails}</p>
                <ul className="space-y-4">
                  <DetailRow
                    icon={
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    }
                    label={range}
                    sublabel={`${days} ${t.eventDetail.days}`}
                  />
                  <DetailRow
                    icon={
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    }
                    label={event.location}
                    sublabel={event.url ?? ''}
                  />
                  <DetailRow
                    icon={
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    }
                    label={`${event.registered.toLocaleString(lang)} ${t.eventDetail.attending}`}
                    sublabel={`${event.capacity.toLocaleString(lang)} ${t.eventDetail.capacity}`}
                  />
                  <DetailRow
                    icon={
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18 15 15 0 010-18z" />
                      </svg>
                    }
                    label={fmtLabel}
                    sublabel={t.eventDetail.eventFormat}
                  />
                  <DetailRow
                    icon={
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2M5 21H3m4-14h6m-6 4h6m-6 4h4" />
                      </svg>
                    }
                    label={event.organizer.name}
                    sublabel={t.eventDetail.organizer}
                  />
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking confirmation dialog for free events */}
      {event && (
        <BookingConfirmDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onConfirm={() => {
            bookEvent()
            // Close dialog on success (bookEvent will handle state)
            setTimeout(() => setDialogOpen(false), 100)
          }}
          isBooking={isBooking}
          eventTitle={event.title}
          eventDate={event.startDate}
          eventLocation={event.location}
          error={bookingError}
        />
      )}

      {/* Payment status banner after Stripe redirect */}
      {paymentStatus === 'processing' && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg">
          <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          {bt.eventDetail.booking.processingPayment}
        </div>
      )}
      {paymentStatus === 'checkBack' && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-medium text-white shadow-lg">
          {bt.eventDetail.booking.checkBack}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function TabButton({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean
  onClick: () => void
  count?: number
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium transition ${
        active ? 'border-indigo-600 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-700'
      }`}
    >
      {children}
      {typeof count === 'number' && (
        <span className={`text-xs ${active ? 'text-indigo-600' : 'text-zinc-400'}`}>{count}</span>
      )}
    </button>
  )
}

function DetailRow({ icon, label, sublabel }: { icon: React.ReactNode; label: string; sublabel: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 text-indigo-500">{icon}</span>
      <div>
        <p className="text-sm font-medium text-zinc-800">{label}</p>
        {sublabel && <p className="text-xs text-zinc-500">{sublabel}</p>}
      </div>
    </li>
  )
}
