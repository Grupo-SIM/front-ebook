export interface PurchasedComboItemDTO {
  id: number
  title: string
  author: string
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  categoryName: string
  cover: string
  description: string
  publisher?: string
  type?: 'SINGLE' | 'COMBO'
}

export interface PurchasedComboDTO {
  combo: {
    id: number
    title: string
    cover: string
    description: string
    author?: string
    purchasedAt: string
    /** Arquivos enviados no próprio combo, além dos ebooks selecionados. */
    hasMainFile?: boolean
    files?: Array<{ id: number; name: string }>
  }
  items: PurchasedComboItemDTO[]
}

export interface ApiError {
  message: string
  status: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function getPurchasedCombo(comboId: number | string): Promise<PurchasedComboDTO> {
  const token = localStorage.getItem('token')
  if (!token) {
    throw { message: 'Token de autenticação não encontrado', status: 401 } as ApiError
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/books/purchased/${comboId}/combo`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })
  } catch {
    throw { message: 'Erro de conexão com o servidor', status: 500 } as ApiError
  }

  if (!response.ok) {
    let message = 'Erro ao buscar o combo'
    try {
      const errorData = await response.json()
      message = errorData.message || message
    } catch {
      message = `Erro HTTP ${response.status}`
    }
    throw { message, status: response.status } as ApiError
  }

  return response.json()
}
