const PRODUCT_AFFILIATE_COOKIE = 'affiliate_product_refs'
const PRODUCT_AFFILIATE_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 // 30 dias

type ProductRefMap = Record<string, string>

function readMap(): ProductRefMap {
  if (typeof document === 'undefined') return {}
  const match = document.cookie.match(new RegExp(`(?:^|; )${PRODUCT_AFFILIATE_COOKIE}=([^;]*)`))
  if (!match) return {}
  try {
    return JSON.parse(decodeURIComponent(match[1]))
  } catch {
    return {}
  }
}

function writeMap(map: ProductRefMap) {
  if (typeof document === 'undefined') return
  const value = encodeURIComponent(JSON.stringify(map))
  document.cookie = `${PRODUCT_AFFILIATE_COOKIE}=${value}; path=/; max-age=${PRODUCT_AFFILIATE_COOKIE_MAX_AGE}; SameSite=Lax`
}

// Associa o code de afiliado-por-produto (?refp=CODE) a um livro específico
export function setProductAffiliateRef(bookId: number, code: string) {
  const map = readMap()
  map[String(bookId)] = code.trim().toUpperCase()
  writeMap(map)
  console.log('[affiliate-product-ref] set', { bookId, code: map[String(bookId)], map })
}

export function getProductAffiliateRef(bookId: number): string | undefined {
  const map = readMap()
  const code = map[String(bookId)]
  console.log('[affiliate-product-ref] get', { bookId, code, map })
  return code
}

export function getAllProductAffiliateRefs(): Record<number, string> {
  const map = readMap()
  const result: Record<number, string> = {}
  for (const [bookId, code] of Object.entries(map)) {
    result[Number(bookId)] = code
  }
  return result
}
