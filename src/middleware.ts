// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'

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
      return response
    }
  }

  // Redirecionar root para dashboard
  if (pathname === '/') {
    response = NextResponse.redirect(new URL('/dashboard', request.url))
    applyAffiliateCookie(request, response)
    return response
  }

  response = NextResponse.next()
  applyAffiliateCookie(request, response)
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

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
