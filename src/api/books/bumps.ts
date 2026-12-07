export interface OrderBump {
  bookId: number
  title: string
  cover: string | null
  price: number
  originalPrice: number | null
  selected: boolean
}

export type BumpEventKind = 'VIEWED' | 'SELECTED' | 'REMOVED'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Nunca lança: sem bumps (ou erro) a tela simplesmente não mostra o bloco.
export async function getBookBumps(bookId: number): Promise<OrderBump[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/books/${bookId}/bumps`)
    if (!response.ok) return []
    const data = await response.json()
    if (!Array.isArray(data)) return []
    return data
      .filter((b) => b && typeof b.bookId === 'number' && typeof b.price === 'number')
      .slice(0, 2)
      .map((b) => ({ ...b, selected: false }))
  } catch {
    return []
  }
}

export function sendBumpEvent(
  bookId: number,
  payload: { attemptKey: string; bumpBookId: number; kind: BumpEventKind },
): void {
  try {
    void fetch(`${API_BASE_URL}/books/${bookId}/bumps/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}
