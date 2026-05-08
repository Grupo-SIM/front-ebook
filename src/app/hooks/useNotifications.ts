'use client'
import { useState, useEffect, useCallback } from 'react'
import type { Notification } from '@/types/notifications/notifications.types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('token') : null
}

export function useNotifications(isAuthenticated: boolean) {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const fetchNotifications = useCallback(async () => {
    const token = getToken()
    if (!token) return
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/state`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) return
      const data = await res.json()
      setNotifications(
        (data.items || []).map((n: any) => ({
          ...n,
          createdAt: new Date(n.createdAt),
          action: n.action ? { label: n.action.label, onClick: () => {} } : undefined,
        }))
      )
    } catch {}
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    fetchNotifications()
    const id = setInterval(fetchNotifications, 30_000)
    return () => clearInterval(id)
  }, [isAuthenticated, fetchNotifications])

  const markAsRead = useCallback(async (notificationId: string) => {
    const token = getToken()
    if (!token) return
    try {
      await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n))
    } catch {}
  }, [])

  const markAllAsRead = useCallback(async () => {
    const token = getToken()
    if (!token) return
    try {
      await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch {}
  }, [])

  const clearAll = useCallback(async () => {
    const token = getToken()
    if (!token) return
    try {
      await fetch(`${API_BASE_URL}/notifications`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      setNotifications([])
    } catch {}
  }, [])

  return { notifications, markAsRead, markAllAsRead, clearAll }
}
