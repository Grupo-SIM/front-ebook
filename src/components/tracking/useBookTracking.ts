'use client'
import { useEffect } from 'react'
import { CONSENT_CHANGE_EVENT } from '@/lib/tracking/constants'
import { track } from '@/lib/tracking/client'

// ViewContent: uma vez por livro por sessão (o PageView é do PageViewTracker).
export function useBookTracking(bookId: number | null | undefined) {
  useEffect(() => {
    if (!bookId) return
    const fire = () => {
      track('ViewContent', { bookId, dedupeKey: `book:${bookId}` })
    }
    fire()
    window.addEventListener(CONSENT_CHANGE_EVENT, fire)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, fire)
  }, [bookId])
}
