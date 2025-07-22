export interface RemoveFavoriteDTO {
  bookId: number;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function removeFromFavorites(data: RemoveFavoriteDTO): Promise<void> {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao remover dos favoritos';
      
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
    
  } catch (error) {
    console.error('Erro na API de remover favoritos:', error);
    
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
      message: 'Erro inesperado ao remover favorito',
      status: 500,
    } as ApiError;
  }
}
