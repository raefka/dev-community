'use client'

import { useState } from 'react'
import { useLocale } from '@/lib/i18n/locale-provider'
import { useBookEvent } from '@/features/events/hooks/useBookEvent'
import { useEventDetail } from '@/features/events/hooks/useEventDetail'
import { EventDetailHero } from '@/features/events/components/EventDetailHero'
import { EventDetailContent } from '@/features/events/components/EventDetailContent'
import { EventDetailSidebar } from '@/features/events/components/EventDetailSidebar'
import { BookingConfirmDialog } from '@/features/events/components/BookingConfirmDialog'

export default function EventDetailPage() {
  const { t: bt } = useLocale()
  const {
    event,
    status,
    tab,
    setTab,
    cat,
    fmt,
    dateInfo,
    pct,
    schedule,
    catLabel,
    fmtLabel,
    lang,
    t,
  } = useEventDetail()

  const [dialogOpen, setDialogOpen] = useState(false)

  const {
    bookingState,
    isBooking,
    bookingError,
    paymentStatus,
    isFree,
    canBook,
    bookEvent,
    t: bookingT,
  } = useBookEvent({
    eventId: event?.id ?? 0,
    eventTitle: event?.title ?? '',
    eventPrice: event?.price ?? 0,
    eventDate: event?.startDate ?? '',
    eventLocation: event?.location ?? '',
  })

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">{t.eventDetail.loading}</p>
      </div>
    )
  }

  if (status === 'error' || !event || !cat || !fmt || !dateInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm font-medium text-zinc-700">{t.eventDetail.notFound}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <EventDetailHero
        category={event.category}
        format={event.format}
        catBadge={cat.badge}
        fmtDot={fmt.dot}
        isPast={event.isPast}
        catLabel={catLabel}
        fmtLabel={fmtLabel}
        t={t}
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          <EventDetailContent
            event={event}
            tab={tab}
            setTab={setTab}
            schedule={schedule}
            t={t}
            lang={lang}
          />

          <EventDetailSidebar
            event={event}
            pct={pct}
            range={dateInfo.range}
            days={dateInfo.days}
            fmtLabel={fmtLabel}
            isFree={isFree}
            bookingState={bookingState}
            isBooking={isBooking}
            bookingError={bookingError}
            onBook={bookEvent}
            onDialogOpen={() => setDialogOpen(true)}
            t={t}
            bt={bookingT}
            lang={lang}
          />
        </div>
      </div>

      {event && (
        <BookingConfirmDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onConfirm={() => {
            bookEvent()
            setTimeout(() => setDialogOpen(false), 100)
          }}
          isBooking={isBooking}
          eventTitle={event.title}
          eventDate={event.startDate}
          eventLocation={event.location}
          error={bookingError}
        />
      )}

      {paymentStatus === 'processing' && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg">
          <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          {bookingT.eventDetail.booking.processingPayment}
        </div>
      )}
      {paymentStatus === 'checkBack' && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-medium text-white shadow-lg">
          {bookingT.eventDetail.booking.checkBack}
        </div>
      )}
    </div>
  )
}
