import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildFbc, parseCookieHeader, parseGaClientId, parseGaSessionId } from '../src/lib/tracking/cookies'
import { captureAttribution, mergeAttribution } from '../src/lib/tracking/attribution'
import { buildContext, dedupeEventId, sanitizeContext } from '../src/lib/tracking/payload'
import { parseConsent, serializeConsent } from '../src/lib/tracking/consent'

const base = { pathname: '/book/3', host: 'ebooksim.com', now: 1700000000000 }

test('buildFbc monta fb.1.<ts>.<fbclid> e rejeita lixo', () => {
  assert.equal(buildFbc('AbC123_x', 1700000000000), 'fb.1.1700000000000.AbC123_x')
  assert.equal(buildFbc('a b', 1), undefined)
  assert.equal(buildFbc(undefined, 1), undefined)
})

test('parseCookieHeader decodifica e ignora inválidos', () => {
  assert.deepEqual(parseCookieHeader('a=1; b=%7B%22x%22%3A1%7D; =x; c'), { a: '1', b: '{"x":1}' })
})

test('GA client/session id', () => {
  assert.equal(parseGaClientId('GA1.1.123456.789012'), '123456.789012')
  assert.equal(parseGaClientId('lixo'), undefined)
  assert.equal(parseGaSessionId({ _ga_ABC: 'GS1.1.1700000000.1.1.1700000001.0.0.0' }), '1700000000')
})

test('captura respeita consentimento', () => {
  const search = new URLSearchParams('utm_source=fb&fbclid=abcd1234&email=a@b.com')
  assert.equal(captureAttribution({ ...base, search, consent: { analytics: false, advertising: false } }), null)
  const a = captureAttribution({ ...base, search, consent: { analytics: true, advertising: false } })!
  assert.equal(a.utm_source, 'fb')
  assert.equal(a.fbclid, undefined)
  assert.ok(!a.landing!.includes('email'))
  const b = captureAttribution({ ...base, search, consent: { analytics: false, advertising: true } })!
  assert.equal(b.fbclid, 'abcd1234')
  assert.equal(b.utm_source, undefined)
})

test('referrer externo só quando externo; campanha nova substitui, sem campanha mantém', () => {
  const c = { analytics: true, advertising: false }
  const ext = captureAttribution({ ...base, search: new URLSearchParams(), referrer: 'https://google.com/search?q=x', consent: c })!
  assert.equal(ext.ref, 'https://google.com/search')
  assert.equal(captureAttribution({ ...base, search: new URLSearchParams(), referrer: 'https://ebooksim.com/a', consent: c }), null)
  const prev = captureAttribution({ ...base, search: new URLSearchParams('utm_source=a'), consent: c })!
  assert.equal(mergeAttribution(prev, ext), prev)
  const next = captureAttribution({ ...base, search: new URLSearchParams('utm_source=b'), consent: c })!
  assert.equal(mergeAttribution(prev, next), next)
})

test('sanitizeContext remove chaves fora da allowlist e PII', () => {
  const out = sanitizeContext({ utm_source: 'x', email: 'a@b.com', utm_medium: 'joao@x.com', utm_term: '123.456.789-09', foo: 'bar' })
  assert.deepEqual(out, { utm_source: 'x' })
})

test('buildContext sem consentimento é vazio; com publicidade deriva fbc', () => {
  const input = { attribution: { fbclid: 'abcd1234', fbclidAt: 5 }, cookies: { _fbp: 'fb.1.2.3' }, origin: 'https://x.com', currentPath: '/', now: 9 }
  assert.deepEqual(buildContext({ ...input, consent: null }), {})
  const ctx = buildContext({ ...input, consent: { analytics: false, advertising: true, recordedAt: 't' } })
  assert.equal(ctx.fbc, 'fb.1.5.abcd1234')
  assert.equal(ctx.fbp, 'fb.1.2.3')
  assert.equal(ctx.gaClientId, undefined)
})

test('dedupeEventId mantém o eventId e marca duplicado', () => {
  const store = new Map<string, string>()
  const a = dedupeEventId(store, 'k', () => 'id1')
  const b = dedupeEventId(store, 'k', () => 'id2')
  assert.deepEqual([a.duplicate, a.eventId, b.duplicate, b.eventId], [false, 'id1', true, 'id1'])
})

test('consentimento serializa e parseia', () => {
  const c = { analytics: true, advertising: false, recordedAt: '2026-01-01T00:00:00.000Z' }
  assert.deepEqual(parseConsent(serializeConsent(c)), c)
  assert.equal(parseConsent('x'), null)
})
