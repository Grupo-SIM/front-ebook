// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'
import { captureAttribution, mergeAttribution, parseAttribution, serializeAttribution } from '@/lib/tracking/attribution'
import { ATTRIBUTION_COOKIE, ATTRIBUTION_MAX_AGE } from '@/lib/tracking/constants'
import { consentFromCookieHeader } from '@/lib/tracking/consent'

const AFFILIATE_COOKIE = 'affiliate_ref'
const AFFILIATE_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 dias

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rotas que requerem autenticação obrigatória
  const protectedRoutes = [
    '/checkout',
    '/orders',
    '/settings',
    '/admin'
  ]

  // Verificar se é uma rota protegida
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  )

  let response: NextResponse

  if (isProtectedRoute) {
    const token = request.cookies.get('token')?.value

    if (!token) {
      response = NextResponse.redirect(new URL('/auth/login', request.url))
      applyAffiliateCookie(request, response)
      applyTrackingCookie(request, response)
      return response
    }
  }

  // Redirecionar root para dashboard
  if (pathname === '/') {
    response = NextResponse.redirect(new URL('/dashboard', request.url))
    applyAffiliateCookie(request, response)
    applyTrackingCookie(request, response)
    return response
  }

  response = NextResponse.next()
  applyAffiliateCookie(request, response)
  applyTrackingCookie(request, response)
  return response
}

// Captura ?ref=CODE em qualquer rota e grava cookie de atribuição de afiliado por 30 dias
function applyAffiliateCookie(request: NextRequest, response: NextResponse) {
  const ref = request.nextUrl.searchParams.get('ref')
  if (ref && ref.trim().length > 0) {
    response.cookies.set(AFFILIATE_COOKIE, ref.trim().toUpperCase(), {
      maxAge: AFFILIATE_COOKIE_MAX_AGE,
      path: '/',
      sameSite: 'lax',
    })
    // Impede que CDN/Next sirvam uma resposta cacheada sem o Set-Cookie desta request
    response.headers.set('Cache-Control', 'private, no-store')
  }
}

// Grava o cookie first-party ebk_trk (utm_*, fbclid, gclid, referrer externo, landing sem PII)
// somente quando o consentimento (cookie ebk_consent) permite. Sem consentimento nada é gravado.
function applyTrackingCookie(request: NextRequest, response: NextResponse) {
  try {
    if (request.method !== 'GET') return
    if (request.headers.get('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') return
    const consent = consentFromCookieHeader(request.headers.get('cookie'))
    if (!consent) return
    const next = captureAttribution({
      search: request.nextUrl.searchParams,
      pathname: request.nextUrl.pathname,
      referrer: request.headers.get('referer'),
      host: request.nextUrl.host,
      now: Date.now(),
      consent,
    })
    if (!next) return
    const prev = parseAttribution(request.cookies.get(ATTRIBUTION_COOKIE)?.value)
    const merged = mergeAttribution(prev, next)
    if (!merged || merged === prev) return
    response.cookies.set(ATTRIBUTION_COOKIE, serializeAttribution(merged), {
      maxAge: ATTRIBUTION_MAX_AGE,
      path: '/',
      sameSite: 'lax',
    })
    response.headers.set('Cache-Control', 'private, no-store')
  } catch {
    // rastreamento nunca pode quebrar a navegação
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
