'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { CONSENT_CHANGE_EVENT } from '@/lib/tracking/constants'
import { captureFromLocation, track } from '@/lib/tracking/client'

let lastPageViewPath: string | null = null

// PageView uma vez por navegação real (mudança de rota ou reload). Re-render/atualização de dados não repete.
// Em /book/<id> o bookId vai junto; nas demais páginas (vitrine geral) vai sem bookId e o backend decide o destino.
export default function PageViewTracker() {
  const pathname = usePathname()

  useEffect(() => {
    const m = /^\/book\/(\d+)(?:\/|$)/.exec(pathname)
    const bookId = m ? Number(m[1]) : undefined
    const fire = () => {
      if (lastPageViewPath === pathname) return
      if (track('PageView', { bookId })) lastPageViewPath = pathname
    }
    captureFromLocation()
    fire()
    // consentimento dado depois do pouso: registra o PageView da página atual
    window.addEventListener(CONSENT_CHANGE_EVENT, fire)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, fire)
  }, [pathname])

  return null
}
