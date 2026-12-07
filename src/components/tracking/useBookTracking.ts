'use client'
import { useEffect } from 'react'
import { CONSENT_CHANGE_EVENT } from '@/lib/tracking/constants'
import { track } from '@/lib/tracking/client'

// PageView (uma vez por navegação real, em memória) e ViewContent (uma vez por livro por sessão).
export function useBookTracking(bookId: number | null | undefined) {
  useEffect(() => {
    if (!bookId) return
    const fire = () => {
      track('PageView', { bookId, dedupeKey: `book:${bookId}`, memoryOnly: true })
      track('ViewContent', { bookId, dedupeKey: `book:${bookId}` })
    }
    fire()
    window.addEventListener(CONSENT_CHANGE_EVENT, fire)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, fire)
  }, [bookId])
}
