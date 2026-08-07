'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import {
  apiFetch,
  getAccessToken,
  refreshAccessToken,
} from '@/lib/api'
import { useLocale } from '@/lib/i18n/locale-provider'

const WS = 'http://localhost:3002'

type Notification = {
  id: number
  type: string
  title: string
  message: string
  data: Record<string, unknown>
  read: boolean
  createdAt: string
}

export default function NotificationsClient() {
  const { t } = useLocale()
  const [socket, setSocket] = useState<Socket | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState<string | null>(() => getAccessToken())
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (token) return
    refreshAccessToken().then((newToken) => {
      if (newToken) setToken(newToken)
    })
  }, [token])

  useEffect(() => {
    if (!token) return

    const s = io(`${WS}/notifications`, { auth: { token } })
    setSocket(s)

    s.on('notification', (n: Notification) => {
      setNotifications((prev) => [n, ...prev])
      setUnreadCount((c) => c + 1)
    })

    s.on('notifications:count', (count: number) => {
      setUnreadCount(count)
    })

    s.on('error', (err: string) => {
      if (typeof err === 'string' && /token|authenticated|auth/i.test(err)) {
        refreshAccessToken().then((newToken) => {
          if (newToken) setToken(newToken)
        })
      }
    })

    return () => { s.disconnect() }
  }, [token])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const fetchNotifications = useCallback(async () => {
    if (!token) return
    try {
      setNotifications(await apiFetch<Notification[]>('/notifications'))
    } catch {
      // ignore refresh failures; WS still provides live updates
    }
  }, [token])

  const handleToggle = async () => {
    if (!open) {
      await fetchNotifications()
    }
    setOpen(!open)
  }

  const handleMarkRead = async (id: number) => {
    if (!token) return
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'PATCH' })
    } catch {
      // ignore
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    )
    setUnreadCount((c) => Math.max(0, c - 1))
  }

  const handleMarkAllRead = async () => {
    if (!token) return
    try {
      await apiFetch('/notifications/read-all', { method: 'POST' })
    } catch {
      // ignore
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  if (!token) return null

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={handleToggle}
        className="relative rounded-full p-2 text-zinc-600 hover:bg-zinc-100"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-zinc-200 bg-white shadow-lg z-50">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-zinc-800">{t.notifications.title}</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:underline"
              >
                {t.notifications.markAllRead}
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-zinc-400">{t.notifications.empty}</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`cursor-pointer border-b border-zinc-50 px-4 py-3 transition-colors hover:bg-zinc-50 ${
                    !n.read ? 'bg-blue-50/50' : ''
                  }`}
                  onClick={() => !n.read && handleMarkRead(n.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-medium text-zinc-800">{n.title}</h4>
                    {!n.read && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 line-clamp-2">{n.message}</p>
                  <p className="mt-1 text-[10px] text-zinc-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
