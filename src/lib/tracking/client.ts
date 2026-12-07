'use client'
import { ATTRIBUTION_COOKIE, ATTRIBUTION_MAX_AGE, STORAGE_PREFIX } from './constants'
import {
  captureAttribution, mergeAttribution, parseAttribution, serializeAttribution, type Attribution,
} from './attribution'
import { readConsent, type ConsentState } from './consent'
import { parseCookieHeader } from './cookies'
import { buildContext, consentPayload, dedupeEventId, type TrackingContext, type WebEventName } from './payload'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  } catch {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

// ---- atribuição (cookie ebk_trk) ----
export function readAttribution(): Attribution | null {
  if (typeof document === 'undefined') return null
  return parseAttribution(parseCookieHeader(document.cookie)[ATTRIBUTION_COOKIE])
}

// Captura da URL atual quando o consentimento permite (cobre o caso do consentimento dado depois do pouso).
export function captureFromLocation(): void {
  try {
    const consent = readConsent()
    if (!consent) return
    const next = captureAttribution({
      search: new URLSearchParams(window.location.search),
      pathname: window.location.pathname,
      referrer: document.referrer,
      host: window.location.host,
      now: Date.now(),
      consent,
    })
    if (!next) return
    const merged = mergeAttribution(readAttribution(), next)
    if (!merged) return
    document.cookie = `${ATTRIBUTION_COOKIE}=${encodeURIComponent(serializeAttribution(merged))}; path=/; max-age=${ATTRIBUTION_MAX_AGE}; SameSite=Lax`
  } catch {}
}

// ---- contexto/consentimento para envio ----
export function getTrackingContext(consent: ConsentState | null = readConsent()): TrackingContext {
  try {
    return buildContext({
      consent,
      attribution: readAttribution(),
      cookies: parseCookieHeader(document.cookie),
      origin: window.location.origin,
      currentPath: window.location.pathname,
      userAgent: navigator.userAgent,
      now: Date.now(),
    })
  } catch {
    return {}
  }
}

// Trecho anexado à criação de pedido (consent sempre; trackingContext só com consentimento).
export function getOrderTrackingFields(): { trackingContext?: TrackingContext; consent: ReturnType<typeof consentPayload> } {
  const consent = readConsent()
  const ctx = getTrackingContext(consent)
  return {
    consent: consentPayload(consent),
    trackingContext: Object.keys(ctx).length ? ctx : undefined,
  }
}

// ---- dedupe persistido por sessão ----
const memory = new Map<string, string>()

function storageGet(key: string): string | null {
  try { return sessionStorage.getItem(STORAGE_PREFIX + key) } catch { return null }
}
function storageSet(key: string, v: string) {
  try { sessionStorage.setItem(STORAGE_PREFIX + key, v) } catch {}
}

export interface TrackParams {
  bookId?: number
  // Quando informado, o evento só é enviado uma vez por chave durante a sessão e o eventId é estável.
  dedupeKey?: string
  // Dedupe só em memória (ex.: PageView, que deve repetir após um reload real).
  memoryOnly?: boolean
  // eventId determinístico (ex.: derivado de attemptKey) quando necessário.
  eventId?: string
}

export function hasTrackingConsent(): boolean {
  const c = readConsent()
  return !!c && (c.analytics || c.advertising)
}

// Nunca lança. Retorna true se o evento foi despachado.
export function track(eventName: WebEventName, params: TrackParams = {}): boolean {
  try {
    if (typeof window === 'undefined') return false
    const consent = readConsent()
    if (!consent || (!consent.analytics && !consent.advertising)) return false

    let eventId = params.eventId ?? newId()
    if (params.dedupeKey) {
      const key = `${eventName}:${params.dedupeKey}`
      if (!params.memoryOnly && storageGet(key)) return false
      const r = dedupeEventId(memory, key, () => eventId)
      if (r.duplicate) return false
      if (!params.memoryOnly) storageSet(key, r.eventId)
    }

    const body = JSON.stringify({
      eventName,
      eventId,
      ...(typeof params.bookId === 'number' && Number.isFinite(params.bookId) ? { bookId: params.bookId } : {}),
      occurredAt: new Date().toISOString(),
      context: getTrackingContext(consent),
      consent: consentPayload(consent),
    })
    send('/tracking/events', body)
    return true
  } catch {
    return false
  }
}

export function sendConsentRevocation(orderNumber: string, consent: ConsentState): void {
  try {
    send('/tracking/consent', JSON.stringify({ orderNumber, consent: consentPayload(consent) }))
  } catch {}
}

function send(path: string, body: string) {
  const url = `${API_BASE_URL}${path}`
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }))) return
    }
  } catch {}
  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {})
  } catch {}
}

// InitiateCheckout: o front só abre a checkoutUrl; disparado logo antes do window.open, após pedido criado.
// Dedupe por orderNumber (reabrir/atualizar a mesma sessão não conta outro). O backend também registra a abertura real.
export function trackInitiateCheckout(orderNumber: string | undefined, bookId: number | undefined): boolean {
  if (!orderNumber) return false
  return track('InitiateCheckout', { bookId, dedupeKey: `order:${orderNumber}` })
}
