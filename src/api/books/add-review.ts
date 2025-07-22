export interface AddReviewRequest {
  bookId: number; // Mudança: number em vez de string
  rating: number;
  comment: string;
}

export interface AddReviewResponse {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
  userAvatar?: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function addBookReview(data: AddReviewRequest): Promise<AddReviewResponse> {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/books/${data.bookId}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        rating: data.rating,
        comment: data.comment,
      }),
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao adicionar avaliação';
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

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Erro na API de adicionar avaliação:', error);
    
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
      message: 'Erro inesperado ao adicionar avaliação',
      status: 500,
    } as ApiError;
  }
}
