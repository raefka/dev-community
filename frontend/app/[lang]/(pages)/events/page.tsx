'use client'

import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { useLocale } from '@/lib/i18n/locale-provider'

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

type Event = {
  id: number
  title: string
  description: string
  category: EventCategory
  format: EventFormat
  startDate: string
  endDate: string
  location: string
  price: number
  attendees: number
  capacity: number
  tags: string[]
  featured?: boolean
  organizer: { name: string }
}

// ---------------------------------------------------------------------------
// Static mock data — swap this out for a real fetch() to your API later.
// ---------------------------------------------------------------------------

const EVENTS: Event[] = [
  {
    id: 1,
    title: 'Global Hackathon: Build with AI',
    description:
      '48-hour build sprint with $50k in prizes. Build anything using AI APIs — open categories, no restrictions. Teams of 1–4.',
    category: 'hackathon',
    format: 'hybrid',
    startDate: '2026-08-23',
    endDate: '2026-08-25',
    location: 'Multiple Hubs Worldwide',
    price: 0,
    attendees: 1240,
    capacity: 1500,
    tags: ['AI', 'LLM', 'Open Source', '48h', 'APIs', 'Prizes'],
    featured: true,
    organizer: { name: 'Build Collective' },
  },
  {
    id: 2,
    title: 'DevCon 2026: The Future of Full-Stack',
    description:
      'Two days of talks and workshops on the frameworks, tooling, and architecture shaping full-stack development.',
    category: 'conference',
    format: 'in-person',
    startDate: '2026-09-10',
    endDate: '2026-09-11',
    location: 'San Francisco, CA',
    price: 299,
    attendees: 860,
    capacity: 1000,
    tags: ['Full-Stack', 'Architecture', 'Tooling'],
    organizer: { name: 'DevCon' },
  },
  {
    id: 3,
    title: 'Frontend Craft Meetup — August Edition',
    description:
      'Monthly gathering for frontend engineers — lightning talks on modern CSS, design token pipelines, and accessible components.',
    category: 'meetup',
    format: 'in-person',
    startDate: '2026-08-15',
    endDate: '2026-08-15',
    location: 'New York, NY',
    price: 0,
    attendees: 87,
    capacity: 120,
    tags: ['CSS', 'Design Systems', 'Accessibility'],
    organizer: { name: 'Stack Overflow NYC' },
  },
  {
    id: 4,
    title: 'TypeScript Deep Dive — Advanced Patterns',
    description:
      'Dive into conditional types, mapped types, template literal types, and real-world patterns for large TypeScript codebases.',
    category: 'webinar',
    format: 'virtual',
    startDate: '2026-08-20',
    endDate: '2026-08-20',
    location: 'Online',
    price: 0,
    attendees: 520,
    capacity: 5000,
    tags: ['TypeScript', 'Generics', 'Type Safety'],
    organizer: { name: 'TS Weekly' },
  },
  {
    id: 5,
    title: 'Platform Engineering Summit',
    description:
      'Two-day virtual summit on platform engineering, internal developer portals, and taming Kubernetes at scale.',
    category: 'conference',
    format: 'virtual',
    startDate: '2026-09-03',
    endDate: '2026-09-04',
    location: 'Online',
    price: 199,
    attendees: 2100,
    capacity: 10000,
    tags: ['DevOps', 'Kubernetes', 'IDP'],
    organizer: { name: 'Platform Weekly' },
  },
  {
    id: 6,
    title: 'AI Builders Workshop: RAG From Scratch',
    description:
      'Hands-on, laptop-required workshop building a retrieval-augmented generation pipeline from first principles.',
    category: 'workshop',
    format: 'in-person',
    startDate: '2026-08-29',
    endDate: '2026-08-29',
    location: 'Berlin, Germany',
    price: 149,
    attendees: 44,
    capacity: 60,
    tags: ['RAG', 'Embeddings', 'AI'],
    organizer: { name: 'AI Builders' },
  },
  {
    id: 7,
    title: 'DB Hackers Night: Postgres Internals',
    description:
      'A community hack night digging into the Postgres storage engine, indexing strategies, and query planning.',
    category: 'hackathon',
    format: 'in-person',
    startDate: '2026-09-05',
    endDate: '2026-09-05',
    location: 'Austin, TX',
    price: 0,
    attendees: 96,
    capacity: 150,
    tags: ['Postgres', 'Databases', 'Internals'],
    organizer: { name: 'DB Hackers' },
  },
  {
    id: 8,
    title: 'React Server Components Workshop',
    description:
      'A practical, code-along workshop covering server components, streaming, and the App Router mental model.',
    category: 'workshop',
    format: 'virtual',
    startDate: '2026-08-27',
    endDate: '2026-08-27',
    location: 'Online',
    price: 0,
    attendees: 310,
    capacity: 800,
    tags: ['React', 'Next.js', 'RSC'],
    organizer: { name: 'React Weekly' },
  },
]

// ---------------------------------------------------------------------------
// Presentation helpers
// ---------------------------------------------------------------------------

const CATEGORY_META: Record<
  EventCategory,
  { badge: string; icon: ReactElement }
> = {
  hackathon: {
    badge: 'bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/30',
    icon: (
      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M11 3a1 1 0 10-2 0v6H4a1 1 0 000 2h5v6a1 1 0 102 0v-6h5a1 1 0 100-2h-5V3z" />
      </svg>
    ),
  },
  conference: {
    badge: 'bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30',
    icon: (
      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M7 4a3 3 0 116 0v4a3 3 0 11-6 0V4zM5 10a1 1 0 011 1 4 4 0 008 0 1 1 0 112 0 6 6 0 01-5 5.917V19h2a1 1 0 110 2H7a1 1 0 110-2h2v-2.083A6 6 0 014 11a1 1 0 011-1z" />
      </svg>
    ),
  },
  workshop: {
    badge: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30',
    icon: (
      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3m8-6l3 3-3 3M14 4l-4 16" />
      </svg>
    ),
  },
  meetup: {
    badge: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30',
    icon: (
      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M5 3a1 1 0 000 2h10a1 1 0 100-2H5zM4 7a1 1 0 011-1h9a2 2 0 012 2v1a3 3 0 01-3 3h-.5a3.5 3.5 0 01-3.163 2H9.663A3.5 3.5 0 016.5 12H6a3 3 0 01-3-3V7a1 1 0 011-1z" />
      </svg>
    ),
  },
  webinar: {
    badge: 'bg-purple-500/15 text-purple-300 ring-1 ring-purple-400/30',
    icon: (
      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18 15 15 0 010-18z" />
      </svg>
    ),
  },
}

const FORMAT_META: Record<EventFormat, { dot: string }> = {
  'in-person': { dot: 'bg-emerald-400' },
  virtual: { dot: 'bg-purple-400' },
  hybrid: { dot: 'bg-orange-400' },
}

const CARD_GRADIENTS: Record<EventCategory, string> = {
  hackathon: 'from-orange-950 via-zinc-900 to-black',
  conference: 'from-indigo-950 via-zinc-900 to-black',
  workshop: 'from-emerald-950 via-zinc-900 to-black',
  meetup: 'from-amber-950 via-zinc-900 to-black',
  webinar: 'from-purple-950 via-zinc-900 to-black',
}

function formatDateRange(start: string, end: string, locale: string) {
  const s = new Date(start)
  const e = new Date(end)
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  if (start === end) {
    return s.toLocaleDateString(locale, { ...opts, year: 'numeric' })
  }
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()
  const startStr = s.toLocaleDateString(locale, opts)
  const endStr = sameMonth
    ? e.toLocaleDateString(locale, { day: 'numeric', year: 'numeric' })
    : e.toLocaleDateString(locale, { ...opts, year: 'numeric' })
  return `${startStr} - ${endStr}`
}

type CategoryFilter = 'all' | EventCategory
type FormatFilter = 'all' | EventFormat
type PriceFilter = 'all' | 'free' | 'paid'
type SortOption = 'earliest' | 'latest' | 'price-asc' | 'price-desc' | 'title-asc'

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function EventsPage() {
  const { lang, t } = useLocale()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [format, setFormat] = useState<FormatFilter>('all')
  const [price, setPrice] = useState<PriceFilter>('all')
  const [sort, setSort] = useState<SortOption>('earliest')

  const CATEGORY_FILTERS: { value: CategoryFilter; label: string }[] = [
    { value: 'all', label: t.events.filters.all },
    { value: 'conference', label: t.events.filters.conference },
    { value: 'hackathon', label: t.events.filters.hackathon },
    { value: 'workshop', label: t.events.filters.workshop },
    { value: 'meetup', label: t.events.filters.meetup },
    { value: 'webinar', label: t.events.filters.webinar },
  ]

  const FORMAT_FILTERS: { value: FormatFilter; label: string }[] = [
    { value: 'all', label: t.events.filters.allFormats },
    { value: 'in-person', label: t.events.filters.inPerson },
    { value: 'virtual', label: t.events.filters.virtual },
    { value: 'hybrid', label: t.events.filters.hybrid },
  ]

  const PRICE_FILTERS: { value: PriceFilter; label: string }[] = [
    { value: 'all', label: t.events.filters.anyPrice },
    { value: 'free', label: t.events.filters.free },
    { value: 'paid', label: t.events.filters.paid },
  ]

  const stats = useMemo(() => {
    const conferences = EVENTS.filter((e) => e.category === 'conference').length
    const hackathons = EVENTS.filter((e) => e.category === 'hackathon').length
    const workshops = EVENTS.filter((e) => e.category === 'workshop').length
    const freeEvents = EVENTS.filter((e) => e.price === 0).length
    const cities = new Set(
      EVENTS.filter((e) => e.location.toLowerCase() !== 'online').map((e) => e.location),
    ).size
    return {
      upcoming: EVENTS.length,
      conferences,
      hackathons,
      workshops,
      freeEvents,
      cities,
    }
  }, [])

  const filtered = useMemo(() => {
    let list = EVENTS.filter((e) => {
      if (category !== 'all' && e.category !== category) return false
      if (format !== 'all' && e.format !== format) return false
      if (price === 'free' && e.price !== 0) return false
      if (price === 'paid' && e.price === 0) return false
      return true
    })

    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'earliest':
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        case 'latest':
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        case 'price-asc':
          return a.price - b.price
        case 'price-desc':
          return b.price - a.price
        case 'title-asc':
          return a.title.localeCompare(b.title, lang)
        default:
          return 0
      }
    })

    return list
  }, [category, format, price, sort, lang])

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Stats bar */}
      <div className="border-b border-zinc-800 bg-black px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2">
          <StatItem value={stats.upcoming} label={t.events.stats.upcoming} color="text-white" />
          <StatItem value={stats.conferences} label={t.events.stats.conferences} color="text-indigo-400" />
          <StatItem value={stats.hackathons} label={t.events.stats.hackathons} color="text-orange-400" />
          <StatItem value={stats.workshops} label={t.events.stats.workshops} color="text-blue-400" />
          <StatItem value={stats.freeEvents} label={t.events.stats.freeEvents} color="text-emerald-400" />
          <StatItem value={stats.cities} label={t.events.stats.cities} color="text-pink-400" />
        </div>
      </div>

      {/* Filter bar */}
      <div className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setCategory(f.value)}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                category === f.value
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              {f.value !== 'all' && CATEGORY_META[f.value].icon}
              {f.label}
            </button>
          ))}

          <div className="mx-1 h-6 w-px bg-zinc-200" />

          {FORMAT_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFormat(f.value)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                format === f.value
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              {f.label}
            </button>
          ))}

          <div className="mx-1 h-6 w-px bg-zinc-200" />

          {PRICE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setPrice(f.value)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                price === f.value
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              {f.label}
            </button>
          ))}

          <div className="ml-auto">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="earliest">{t.events.sort.earliest}</option>
              <option value="latest">{t.events.sort.latest}</option>
              <option value="price-asc">{t.events.sort.priceAsc}</option>
              <option value="price-desc">{t.events.sort.priceDesc}</option>
              <option value="title-asc">{t.events.sort.titleAsc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Events */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-20 shadow-sm ring-1 ring-zinc-100">
            <h3 className="text-lg font-medium text-zinc-600">{t.events.emptyTitle}</h3>
            <p className="mt-1 text-sm text-zinc-400">{t.events.emptySubtitle}</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => (
              <EventCard key={event.id} event={event} t={t} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatItem({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className={`text-lg font-bold ${color}`}>{value}</span>
      <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</span>
    </div>
  )
}

function EventCard({
  event,
  t,
  lang,
}: {
  event: Event
  t: ReturnType<typeof useLocale>['t']
  lang: string
}) {
  const cat = CATEGORY_META[event.category]
  const fmt = FORMAT_META[event.format]
  const pct = Math.min(100, Math.round((event.attendees / event.capacity) * 100))
  const isFeatured = event.featured

  const catLabel = t.events.filters[event.category]
  const fmtLabel = t.events.filters[formatLabelKey(event.format)]

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100 transition-all hover:shadow-lg hover:ring-indigo-200 ${
        isFeatured ? 'sm:col-span-2 lg:col-span-3' : ''
      }`}
    >
      <div
        className={`relative flex ${
          isFeatured ? 'flex-col sm:flex-row' : 'flex-col'
        }`}
      >
        {/* Image / gradient header */}
        <div
          className={`relative flex shrink-0 items-end overflow-hidden bg-gradient-to-br ${
            CARD_GRADIENTS[event.category]
          } ${isFeatured ? 'h-56 sm:h-auto sm:w-2/5' : 'h-40'}`}
        >
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:20px_20px]" />

          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${cat.badge}`}
            >
              {cat.icon}
              {catLabel}
            </span>
            {isFeatured && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 ring-1 ring-emerald-400/30">
                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.363 1.118l1.287 3.958c.3.922-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.783.57-1.838-1.118-1.538-1.118l1.287-3.958a1 1 0 00-.363-1.118L2.063 9.385c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.285-3.958z" />
                </svg>
                {t.events.featured}
              </span>
            )}
          </div>

          <button
            aria-label={t.events.bookmark}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <span className={`h-1.5 w-1.5 rounded-full ${fmt.dot}`} />
            {fmtLabel}
          </div>

          <h3 className="mb-2 text-lg font-semibold leading-6 text-zinc-900">{event.title}</h3>

          <p className="mb-4 line-clamp-2 text-sm leading-5 text-zinc-500">{event.description}</p>

          <div className="mb-3 space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-zinc-600">
              <svg className="h-4 w-4 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-600">
              <svg className="h-4 w-4 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="truncate">{event.location}</span>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {event.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-500">
                #{tag}
              </span>
            ))}
          </div>

          <div className="mt-auto space-y-3 border-t border-zinc-100 pt-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>
                  {event.attendees.toLocaleString(lang)} / {event.capacity.toLocaleString(lang)}{' '}
                  {t.events.attending}
                </span>
                <span>{pct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-zinc-900">
                {event.price === 0 ? t.events.filters.free : `$${event.price}`}
              </span>
              <div className="flex items-center gap-2">
                {isFeatured && (
                  <button className="flex items-center gap-1 rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50">
                    {t.events.details}
                  </button>
                )}
                <button className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700">
                  {isFeatured ? t.events.registerNow : t.events.viewDetails}
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
