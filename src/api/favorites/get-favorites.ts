export interface FavoriteQueryDTO {
  page?: number;
  limit?: number;
  sortBy?: 'recent' | 'alphabetical' | 'price-low' | 'price-high' | 'rating';
  filterCategory?: string;
}

export interface FavoriteItemDTO {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookPrice: number;
  bookOriginalPrice: number | null;
  bookRating: number;
  bookReviewCount: number;
  bookCategoryId: number;
  bookCategoryName: string;
  bookCover: string;
  bookDescription: string;
  bookSales: number;
  bookCreatedAt: Date;
  bookUpdatedAt: Date;
  addedAt: Date;
}

export interface FavoritesResponseDTO {
  items: FavoriteItemDTO[];
  count: number;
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

export async function getFavorites(query: FavoriteQueryDTO = {}): Promise<FavoritesResponseDTO> {
  try {
    const params = new URLSearchParams();
    
    if (query.page) params.append('page', query.page.toString());
    if (query.limit) params.append('limit', query.limit.toString());
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.filterCategory) params.append('filterCategory', query.filterCategory);

    const token = localStorage.getItem('token');
    
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/favorites?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar favoritos';
      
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
    console.error('Erro na API de favoritos:', error);
    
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
      message: 'Erro inesperado ao buscar favoritos',
      status: 500,
    } as ApiError;
  }
}
