import { buildFbc } from './cookies'

export interface Attribution {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  fbclid?: string
  gclid?: string
  fbclidAt?: number
  ref?: string // referrer externo (origem + caminho, sem query)
  landing?: string // caminho + apenas parâmetros de campanha permitidos
  at?: number
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const CLICK_KEYS = ['fbclid', 'gclid'] as const
const MAX_LEN = 200
const SAFE = /^[\w\-.~:%+ ]{1,200}$/

function clean(v: string | null | undefined): string | undefined {
  if (!v) return undefined
  const t = v.trim().slice(0, MAX_LEN)
  // descarta qualquer coisa parecida com e-mail ou fora do padrão seguro
  if (!SAFE.test(t) || t.includes('@')) return undefined
  return t
}

export interface CaptureInput {
  search: URLSearchParams
  pathname: string
  referrer?: string | null
  host: string
  now: number
  consent: { analytics: boolean; advertising: boolean }
}

// Retorna null quando não há nada novo a gravar (mantém o primeiro/último toque existente).
export function captureAttribution(input: CaptureInput): Attribution | null {
  const { search, pathname, referrer, host, now, consent } = input
  if (!consent.analytics && !consent.advertising) return null
  const out: Attribution = {}
  let hasCampaign = false

  if (consent.analytics) {
    for (const k of UTM_KEYS) {
      const v = clean(search.get(k))
      if (v) {
        out[k] = v
        hasCampaign = true
      }
    }
  }
  if (consent.advertising) {
    for (const k of CLICK_KEYS) {
      const v = search.get(k)?.trim()
      if (v && /^[\w-]{4,512}$/.test(v)) {
        out[k] = v
        hasCampaign = true
      }
    }
    if (out.fbclid) out.fbclidAt = now
  }

  if (!hasCampaign) {
    // Sem campanha: só registra referrer externo se ainda não houver atribuição (decidido por quem chama).
    const ext = externalReferrer(referrer, host)
    if (!ext || !consent.analytics) return null
    out.ref = ext
  } else if (consent.analytics) {
    const ext = externalReferrer(referrer, host)
    if (ext) out.ref = ext
  }

  const kept = new URLSearchParams()
  for (const k of [...UTM_KEYS, ...CLICK_KEYS]) {
    if (out[k]) kept.set(k, out[k] as string)
  }
  const q = kept.toString()
  out.landing = `${pathname.slice(0, 200)}${q ? `?${q}` : ''}`
  out.at = now
  return out
}

export function externalReferrer(referrer: string | null | undefined, host: string): string | undefined {
  if (!referrer) return undefined
  try {
    const u = new URL(referrer)
    if (u.host === host) return undefined
    return `${u.origin}${u.pathname}`.slice(0, 300)
  } catch {
    return undefined
  }
}

export function serializeAttribution(a: Attribution): string {
  return JSON.stringify(a)
}

export function parseAttribution(raw: string | undefined | null): Attribution | null {
  if (!raw) return null
  try {
    const v = JSON.parse(raw)
    if (!v || typeof v !== 'object') return null
    const out: Attribution = {}
    for (const k of [...UTM_KEYS, ...CLICK_KEYS, 'ref', 'landing'] as const) {
      if (typeof v[k] === 'string') out[k] = v[k].slice(0, 512)
    }
    if (typeof v.fbclidAt === 'number') out.fbclidAt = v.fbclidAt
    if (typeof v.at === 'number') out.at = v.at
    return out
  } catch {
    return null
  }
}

// Campanha nova substitui a anterior; sem campanha nova mantém a existente.
export function mergeAttribution(prev: Attribution | null, next: Attribution | null): Attribution | null {
  if (!next) return prev
  const newCampaign = [...UTM_KEYS, ...CLICK_KEYS].some((k) => next[k])
  if (!prev) return next
  return newCampaign ? next : prev
}

export function fbcFromAttribution(a: Attribution | null, fallbackNow: number): string | undefined {
  return buildFbc(a?.fbclid, a?.fbclidAt ?? fallbackNow)
}
