// src/api/books/paid-books.ts
export interface BookQueryDTO {
  page?: number;
  limit?: number;
  categoryId?: number;
  author?: string;
  minRating?: number;
  maxPrice?: number;
  minPrice?: number;
  sortOption?: 'default' | 'bestsellers' | 'toprated' | 'price-low' | 'price-high';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BookResponseDTO {
  id: number;
  title: string;
  author: string;
  publisher?: string | null;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviewCount: number;
  categoryId: number;
  categoryName: string;
  cover: string;
  description: string;
  sales: number;
  createdAt: Date;
  updatedAt: Date;
  favoritesCount: number;
  cartCount: number;
  isFavorite?: boolean;
  cartQuantity?: number;
  type?: 'SINGLE' | 'COMBO';
  comboBooks?: Array<{ id: number; title: string; author: string; cover: string; price: number }>;
}

export interface PaginatedBookResponseDTO {
  data: BookResponseDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getPaidBooks(query: BookQueryDTO = {}): Promise<PaginatedBookResponseDTO> {
  try {
    const params = new URLSearchParams();
    if (query.page) params.append('page', query.page.toString());
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.categoryId) params.append('categoryId', query.categoryId.toString());
    if (query.author) params.append('author', query.author);
    if (query.minRating) params.append('minRating', query.minRating.toString());
    if (query.maxPrice) params.append('maxPrice', query.maxPrice.toString());
    if (query.minPrice !== undefined) params.append('minPrice', query.minPrice.toString());
    if (query.sortOption) params.append('sortOption', query.sortOption);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);

    const token = localStorage.getItem('token');
    
    // Criar headers base
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Só adicionar Authorization se houver token
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/books/paid?${params.toString()}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar livros pagos';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        errorMessage = `Erro HTTP ${response.status}`;
      }
      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError;
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    console.error('Erro na API de livros pagos:', error);
    if (error && typeof error === 'object' && 'message' in error && 'status' in error) {
      throw error;
    }
    if (error instanceof TypeError) {
      throw {
        message: 'Erro de conexão com o servidor',
        status: 500,
      } as ApiError;
    }
    throw {
      message: 'Erro inesperado ao buscar livros pagos',
      status: 500,
    } as ApiError;
  }
}
