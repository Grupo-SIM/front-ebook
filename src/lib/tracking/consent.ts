import { CONSENT_CHANGE_EVENT, CONSENT_COOKIE, CONSENT_MAX_AGE } from './constants'
import { parseCookieHeader } from './cookies'

export interface ConsentState {
  analytics: boolean
  advertising: boolean
  recordedAt: string
}

export const NO_CONSENT = { analytics: false, advertising: false } as const

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null
  try {
    const v = JSON.parse(raw)
    if (!v || typeof v !== 'object') return null
    return {
      analytics: v.a === true || v.analytics === true,
      advertising: v.d === true || v.advertising === true,
      recordedAt: typeof v.t === 'string' ? v.t : new Date(0).toISOString(),
    }
  } catch {
    return null
  }
}

export function serializeConsent(c: ConsentState): string {
  return JSON.stringify({ a: c.analytics, d: c.advertising, t: c.recordedAt })
}

export function consentFromCookieHeader(header: string | null | undefined): ConsentState | null {
  return parseConsent(parseCookieHeader(header)[CONSENT_COOKIE])
}

// ---- navegador ----
export function readConsent(): ConsentState | null {
  if (typeof document === 'undefined') return null
  return consentFromCookieHeader(document.cookie)
}

export function writeConsent(choice: { analytics: boolean; advertising: boolean }): ConsentState {
  const state: ConsentState = { ...choice, recordedAt: new Date().toISOString() }
  if (typeof document !== 'undefined') {
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serializeConsent(state))}; path=/; max-age=${CONSENT_MAX_AGE}; SameSite=Lax`
    if (!state.advertising) clearAdvertisingCookies()
    if (!state.analytics) clearAnalyticsCookies()
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: state }))
  }
  return state
}

function expire(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

// Revogação: apaga identificadores já gravados pelo próprio site.
function clearAdvertisingCookies() {
  for (const n of Object.keys(parseCookieHeader(document.cookie))) {
    if (n === '_fbp' || n === '_fbc') expire(n)
  }
  expire('ebk_trk')
}
function clearAnalyticsCookies() {
  expire('ebk_trk')
}

export function subscribeConsent(cb: (c: ConsentState | null) => void): () => void {
  const handler = () => cb(readConsent())
  window.addEventListener(CONSENT_CHANGE_EVENT, handler)
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, handler)
}
