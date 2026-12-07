export function parseCookieHeader(header: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx < 1) continue
    const name = part.slice(0, idx).trim()
    const raw = part.slice(idx + 1).trim()
    if (!name || name in out) continue
    try {
      out[name] = decodeURIComponent(raw)
    } catch {
      out[name] = raw
    }
  }
  return out
}

// Formato Meta: fb.<subdomainIndex>.<creationTimeMs>.<fbclid>
export function buildFbc(fbclid: string | undefined | null, timestampMs: number): string | undefined {
  if (!fbclid || !/^[\w-]{4,512}$/.test(fbclid)) return undefined
  return `fb.1.${Math.trunc(timestampMs)}.${fbclid}`
}

// _ga = GA1.<n>.<clientIdPart1>.<clientIdPart2> -> "part1.part2"
export function parseGaClientId(ga: string | undefined): string | undefined {
  if (!ga) return undefined
  const parts = ga.split('.')
  if (parts.length < 4) return undefined
  const id = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`
  return /^\d+\.\d+$/.test(id) ? id : undefined
}

// _ga_<container> = GS1.1.<sessionId>.<n>... ; GS2.1.s<sessionId>$o...
export function parseGaSessionId(cookies: Record<string, string>): string | undefined {
  const name = Object.keys(cookies).find((n) => n.startsWith('_ga_'))
  if (!name) return undefined
  const value = cookies[name]
  const m = /^GS1\.\d+\.(\d+)\./.exec(value) ?? /^GS2\.\d+\.s(\d+)\$/.exec(value)
  return m?.[1]
}
