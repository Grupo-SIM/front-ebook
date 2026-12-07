'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { CONSENT_CHANGE_EVENT } from '@/lib/tracking/constants'
import { captureFromLocation, track } from '@/lib/tracking/client'

let lastPageViewPath: string | null = null

// PageView uma vez por navegação real (mudança de rota ou reload). Re-render/atualização de dados não repete.
// Páginas de livro enviam PageView pelo próprio componente (com bookId) via useBookTracking.
export default function PageViewTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (pathname.startsWith('/book/')) return // enviado com bookId pela página do livro
    const fire = () => {
      if (lastPageViewPath === pathname) return
      if (track('PageView')) lastPageViewPath = pathname
    }
    captureFromLocation()
    fire()
    // consentimento dado depois do pouso: registra o PageView da página atual
    window.addEventListener(CONSENT_CHANGE_EVENT, fire)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, fire)
  }, [pathname])

  return null
}
