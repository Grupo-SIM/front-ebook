import { fbcFromAttribution, type Attribution } from './attribution'
import { parseGaClientId, parseGaSessionId } from './cookies'
import type { ConsentState } from './consent'

export const WEB_EVENT_NAMES = [
  'PageView',
  'ViewContent',
  'EbookBuyClick',
  'InitiateCheckout',
  'OrderBumpViewed',
  'OrderBumpSelected',
  'OrderBumpRemoved',
] as const
export type WebEventName = (typeof WEB_EVENT_NAMES)[number]

export interface TrackingContext {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  fbclid?: string
  gclid?: string
  fbp?: string
  fbc?: string
  gaClientId?: string
  gaSessionId?: string
  landingUrl?: string
  userAgent?: string
}

export interface ConsentPayload {
  analytics: boolean
  advertising: boolean
  recordedAt: string
}

const CONTEXT_KEYS: (keyof TrackingContext)[] = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'fbclid', 'gclid', 'fbp', 'fbc', 'gaClientId', 'gaSessionId', 'landingUrl', 'userAgent',
]

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/
const CPF = /(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/

// Remove tudo que não está na allowlist e qualquer valor com cara de PII (e-mail/CPF).
export function sanitizeContext(input: Record<string, unknown> | null | undefined): TrackingContext {
  const out: Record<string, string> = {}
  if (!input) return out
  for (const k of CONTEXT_KEYS) {
    const v = input[k]
    if (typeof v !== 'string') continue
    const t = v.trim().slice(0, 512)
    if (!t || EMAIL.test(t) || CPF.test(t)) continue
    out[k] = t
  }
  return out
}

export interface BuildContextInput {
  consent: ConsentState | null
  attribution: Attribution | null
  cookies: Record<string, string>
  origin: string
  currentPath: string
  userAgent?: string
  now: number
}

export function buildContext(i: BuildContextInput): TrackingContext {
  const c = i.consent
  if (!c || (!c.analytics && !c.advertising)) return {}
  const a = i.attribution
  const ctx: Record<string, unknown> = {}
  if (c.analytics) {
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const) ctx[k] = a?.[k]
    ctx.gaClientId = parseGaClientId(i.cookies._ga)
    ctx.gaSessionId = parseGaSessionId(i.cookies)
    ctx.userAgent = i.userAgent
  }
  if (c.advertising) {
    ctx.fbclid = a?.fbclid
    ctx.gclid = a?.gclid
    ctx.fbp = i.cookies._fbp
    ctx.fbc = i.cookies._fbc || fbcFromAttribution(a, i.now)
    ctx.userAgent = i.userAgent
  }
  ctx.landingUrl = `${i.origin}${a?.landing ?? i.currentPath}`
  return sanitizeContext(ctx)
}

export function consentPayload(c: ConsentState | null): ConsentPayload {
  return {
    analytics: !!c?.analytics,
    advertising: !!c?.advertising,
    recordedAt: c?.recordedAt ?? new Date().toISOString(),
  }
}

// Dedupe puro: devolve o eventId existente (duplicado) ou registra um novo.
export function dedupeEventId(
  store: Map<string, string>,
  key: string,
  gen: () => string,
): { eventId: string; duplicate: boolean } {
  const existing = store.get(key)
  if (existing) return { eventId: existing, duplicate: true }
  const eventId = gen()
  store.set(key, eventId)
  return { eventId, duplicate: false }
}
