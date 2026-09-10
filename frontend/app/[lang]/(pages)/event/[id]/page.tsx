'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Trash2 } from 'lucide-react'
import { useLocale } from '@/lib/i18n/locale-provider'
import { useToast } from '@/app/components/toast'
import { useUserStore } from '@/store/userStore'
import { useBookEvent } from '@/features/events/hooks/useBookEvent'
import { useEventDetail } from '@/features/events/hooks/useEventDetail'
import { eventsService } from '@/features/events/services/events.service'
import { EventDetailHero } from '@/features/events/components/EventDetailHero'
import { EventDetailContent } from '@/features/events/components/EventDetailContent'
import { EventDetailSidebar } from '@/features/events/components/EventDetailSidebar'
import { BookingConfirmDialog } from '@/features/events/components/BookingConfirmDialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function EventDetailPage() {
  const router = useRouter()
  const { t: bt, lang } = useLocale()
  const { showToast } = useToast()
  const currentUser = useUserStore((s) => s.user)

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
    t,
  } = useEventDetail()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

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

  const isOwner = currentUser && event && currentUser.id === (event as unknown as { userId?: number }).userId

  const handleDelete = async () => {
    if (!event) return
    setDeleting(true)
    try {
      await eventsService.deleteEvent(event.id)
      showToast('Event deleted successfully!', 'success')
      router.push(`/${lang}/events`)
    } catch {
      showToast('Failed to delete event', 'error')
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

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

      {/* Owner Actions */}
      {isOwner && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Link
              href={`/${lang}/updateevent/${event.id}`}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <Pencil className="h-4 w-4" />
              Edit Event
            </Link>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(true)}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete Event
            </Button>
          </div>
        </div>
      )}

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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{event?.title}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
