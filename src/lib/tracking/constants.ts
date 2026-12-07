export const CONSENT_COOKIE = 'ebk_consent'
export const ATTRIBUTION_COOKIE = 'ebk_trk'
export const ATTRIBUTION_MAX_AGE = 90 * 24 * 60 * 60 // 90 dias
export const CONSENT_MAX_AGE = 365 * 24 * 60 * 60 // 1 ano
export const STORAGE_PREFIX = 'ebk_trk:'
export const CONSENT_CHANGE_EVENT = 'ebk:consent-change'
export const CONSENT_OPEN_EVENT = 'ebk:consent-open'

// Cookies de rastreamento preservados no logout/auto-logout (nunca inclui token).
export const PRESERVED_COOKIE_NAMES = [CONSENT_COOKIE, ATTRIBUTION_COOKIE, '_fbp', '_fbc', '_ga']
export const PRESERVED_COOKIE_PREFIXES = ['_ga_']

export function isPreservedCookie(name: string): boolean {
  return (
    PRESERVED_COOKIE_NAMES.includes(name) ||
    PRESERVED_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))
  )
}

export function isPreservedStorageKey(key: string): boolean {
  return key.startsWith(STORAGE_PREFIX)
}
