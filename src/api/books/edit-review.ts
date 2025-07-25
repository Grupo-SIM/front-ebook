export interface EditReviewRequest {
  bookId: number; // ✅ Usar bookId em vez de reviewId
  rating: number;
  comment: string;
}

export interface EditReviewResponse {
  id: string;
  rating: number;
  comment: string;
  updatedAt: string;
  userName: string;
  userAvatar?: string;
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function editBookReview(data: EditReviewRequest): Promise<EditReviewResponse> {
  console.log('🔧 editBookReview chamado com:', data);
  
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    // ✅ URL correta: /books/{bookId}/reviews
    const url = `${API_BASE_URL}/books/${data.bookId}/reviews`;
    console.log('🌐 URL da requisição:', url);
    
    const requestBody = {
      rating: data.rating,
      comment: data.comment,
    };
    console.log('📤 Body da requisição:', requestBody);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    console.log('📥 Status da resposta:', response.status);

    if (!response.ok) {
      let errorMessage = 'Erro ao editar avaliação';
      try {
        const responseText = await response.text();
        console.log('📥 Texto da resposta de erro:', responseText);
        if (responseText) {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        }
      } catch {
        // ✅ Removido parseError não usado
        console.log('⚠️ Erro ao fazer parse da resposta');
        errorMessage = `Erro HTTP ${response.status}`;
      }

      throw {
        message: errorMessage,
        status: response.status,
      } as ApiError;
    }

    const result = await response.json();
    console.log('✅ Resultado:', result);
    return result;

  } catch (error) {
    console.log('🚨 Erro capturado:', error);
    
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
      message: `Erro inesperado: ${error?.toString() || 'Erro desconhecido'}`,
      status: 500,
    } as ApiError;
  }
}
