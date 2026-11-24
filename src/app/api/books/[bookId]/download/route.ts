import { NextRequest, NextResponse } from 'next/server'

const DOWNLOAD_HOSTS = (process.env.STORJ_DOWNLOAD_HOSTS ?? 'gateway.storjshare.io,link.storjshare.io')
  .split(',')
  .map(host => host.trim())
  .filter(Boolean)
const API_BASE_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function downloadError(status: number, message: string) {
  return NextResponse.json({ message }, { status })
}

function isTrustedDownloadUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && DOWNLOAD_HOSTS.includes(url.hostname)
  } catch {
    return false
  }
}

// Key do upload: uploads/{timestamp}-{8 hex}-{nome-original}.pdf (arquivos antigos não têm o nome)
function extractFileName(value: string) {
  try {
    const last = decodeURIComponent(new URL(value).pathname.split('/').pop() ?? '')
    const match = last.match(/^\d+-[0-9a-f]{8}-(.+)\.pdf$/i)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params
  const authorization = request.headers.get('authorization')

  if (!/^\d+$/.test(bookId)) return downloadError(400, 'Identificador de livro inválido.')
  if (!authorization?.startsWith('Bearer ')) {
    return downloadError(401, 'Autenticação necessária para baixar este livro.')
  }

  let authorizationResponse: Response
  try {
    const fileId = request.nextUrl.searchParams.get('fileId')
    if (fileId !== null && !/^\d+$/.test(fileId)) return downloadError(400, 'Identificador de arquivo inválido.')
    const fileQuery = fileId !== null ? `?fileId=${fileId}` : ''
    authorizationResponse = await fetch(`${API_BASE_URL}/books/${bookId}/download${fileQuery}`, {
      headers: { authorization, accept: 'application/pdf' },
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    return downloadError(502, 'Não foi possível preparar o download.')
  }

  if (!authorizationResponse.ok && ![301, 302, 303, 307, 308].includes(authorizationResponse.status)) {
    const contentType = authorizationResponse.headers.get('content-type')
    const body = contentType?.includes('application/json')
      ? await authorizationResponse.text()
      : JSON.stringify({ message: 'Não foi possível preparar o download.' })
    return new NextResponse(body, {
      status: authorizationResponse.status,
      headers: { 'content-type': contentType ?? 'application/json' },
    })
  }

  const location = authorizationResponse.headers.get('location')
  if (!location || !isTrustedDownloadUrl(location)) {
    return downloadError(502, 'Origem de download inválida.')
  }

  const fileName = extractFileName(location)

  // mode=url: só autoriza e devolve a URL; o navegador baixa direto do Storj (CORS liberado),
  // evitando que o PDF inteiro passe pelo servidor Next.
  if (request.nextUrl.searchParams.get('mode') === 'url') {
    return NextResponse.json(
      { url: location, fileName },
      { headers: { 'cache-control': 'no-store' } },
    )
  }

  // Timeout só até a resposta começar; AbortSignal.timeout abortaria o stream do corpo
  // no meio de downloads grandes/lentos.
  const controller = new AbortController()
  const connectTimeout = setTimeout(() => controller.abort(), 30_000)
  let fileResponse: Response
  try {
    fileResponse = await fetch(location, {
      headers: { accept: 'application/pdf' },
      signal: controller.signal,
    })
  } catch {
    return downloadError(502, 'Não foi possível baixar o arquivo.')
  } finally {
    clearTimeout(connectTimeout)
  }

  if (!fileResponse.ok || !fileResponse.body) return downloadError(502, 'Não foi possível baixar o arquivo.')

  const headers = new Headers({
    'content-type': fileResponse.headers.get('content-type') ?? 'application/pdf',
    'content-disposition': `attachment; filename="${fileName ?? `ebook-${bookId}`}.pdf"; filename*=UTF-8''${encodeURIComponent(`${fileName ?? `ebook-${bookId}`}.pdf`)}`,
    'x-content-type-options': 'nosniff',
    'access-control-expose-headers': 'x-file-name',
  })
  if (fileName) headers.set('x-file-name', encodeURIComponent(fileName))
  const contentLength = fileResponse.headers.get('content-length')
  if (contentLength) headers.set('content-length', contentLength)

  return new NextResponse(fileResponse.body, { headers })
}
