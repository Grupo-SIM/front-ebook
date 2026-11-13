export interface PurchasedBookDTO {
  id: number
  title: string
  author: string
  price: number
  originalPrice: number | null
  rating: number
  reviewCount: number
  categoryId: number
  categoryName: string
  cover: string
  description: string
  sales: number
  createdAt: string
  updatedAt: string
  favoritesCount: number
  cartCount: number
  isFavorite?: boolean
  cartQuantity?: number
  type?: 'SINGLE' | 'COMBO'
}

export interface PaginatedPurchasedBooksResponse {
  data: PurchasedBookDTO[]
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface LibraryQueryDTO {
  page?: number
  limit?: number
  sortOption?: 'default' | 'bestsellers' | 'toprated' | 'price-low' | 'price-high'
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface ApiError {
  message: string
  status: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function getPurchasedBooks(query: LibraryQueryDTO = {}): Promise<PaginatedPurchasedBooksResponse> {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError
    }

    const searchParams = new URLSearchParams()
    if (query.page) searchParams.append('page', query.page.toString())
    if (query.limit) searchParams.append('limit', query.limit.toString())
    if (query.sortOption) searchParams.append('sortOption', query.sortOption)
    if (query.sortBy) searchParams.append('sortBy', query.sortBy)
    if (query.sortOrder) searchParams.append('sortOrder', query.sortOrder)

    const url = `${API_BASE_URL}/books/purchased${searchParams.toString() ? `?${searchParams.toString()}` : ''}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar livros comprados'
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorMessage
      } catch {
        errorMessage = `Erro HTTP ${response.status}`
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError
    }

    const responseData = await response.json()
    return responseData
  } catch (error) {
    console.error('Erro na API de livros comprados:', error)
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError
    }
    throw {
      message: 'Erro inesperado ao buscar livros comprados',
      status: 500,
    } as ApiError
  }
}
