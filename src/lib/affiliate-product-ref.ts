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

// Associa o código do afiliado (?refp=CODE) a este livro. Maiúsculas e minúsculas fazem parte do código.
export function setProductAffiliateRef(bookId: number, code: string) {
  const map = readMap()
  map[String(bookId)] = code.trim()
  writeMap(map)
}

export function getProductAffiliateRef(bookId: number): string | undefined {
  const map = readMap()
  const code = map[String(bookId)]
  return code
}
