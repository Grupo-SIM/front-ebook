'use client'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { CONSENT_OPEN_EVENT } from '@/lib/tracking/constants'
import { readConsent, writeConsent } from '@/lib/tracking/consent'
import { captureFromLocation } from '@/lib/tracking/client'

// Banner de consentimento. Recusar nunca bloqueia navegação ou compra: é um aviso fixo, sem overlay.
export default function ConsentBanner() {
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [advertising, setAdvertising] = useState(false)

  useEffect(() => {
    const current = readConsent()
    if (!current) setOpen(true)
    const reopen = () => {
      const c = readConsent()
      setAnalytics(!!c?.analytics)
      setAdvertising(!!c?.advertising)
      setCustom(true)
      setOpen(true)
    }
    window.addEventListener(CONSENT_OPEN_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen)
  }, [])

  const save = useCallback((a: boolean, d: boolean) => {
    writeConsent({ analytics: a, advertising: d })
    // permite registrar a origem da visita atual, agora que há consentimento
    captureFromLocation()
    setOpen(false)
    setCustom(false)
  }, [])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-label="Preferências de privacidade"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 p-4 shadow-lg backdrop-blur"
    >
      <div className="container mx-auto max-w-3xl space-y-3 text-sm">
        <p className="text-muted-foreground">
          Usamos cookies próprios para medir o uso do site e, se você permitir, para entender de qual
          anúncio você veio. Recusar não impede você de navegar nem de comprar.{' '}
          <a href="/privacy-policy" className="underline">Política de privacidade</a>.
        </p>

        {custom && (
          <div className="space-y-2">
            <label className="flex items-start gap-2">
              <Checkbox checked={analytics} onCheckedChange={(v) => setAnalytics(v === true)} aria-label="Permitir análise de uso" />
              <span><strong>Análise</strong>: origem da visita e métricas de navegação.</span>
            </label>
            <label className="flex items-start gap-2">
              <Checkbox checked={advertising} onCheckedChange={(v) => setAdvertising(v === true)} aria-label="Permitir publicidade" />
              <span><strong>Publicidade</strong>: medir a eficácia dos anúncios que levaram você até aqui.</span>
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {custom ? (
            <Button size="sm" onClick={() => save(analytics, advertising)}>Salvar preferências</Button>
          ) : (
            <Button size="sm" onClick={() => save(true, true)}>Aceitar tudo</Button>
          )}
          <Button size="sm" variant="outline" onClick={() => save(false, false)}>Apenas essencial</Button>
          {!custom && (
            <Button size="sm" variant="ghost" onClick={() => setCustom(true)}>Personalizar</Button>
          )}
        </div>
      </div>
    </div>
  )
}
