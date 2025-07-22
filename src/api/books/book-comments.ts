import type { RatingDistribution } from '@/types/book/book-detail.types';
import { CommentsResponse } from '@/types/book/comments.types';

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getBookComments(bookId: string): Promise<CommentsResponse & { ratingDistribution?: RatingDistribution }> {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}/books/${bookId}/comments`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar comentários do livro';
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

    const data = await response.json();
    
    // Se a API não retornar comentários, usar dados mock
    if (!data || !data.comments) {
      return {
        comments: [],
        totalCount: 0,
        nextPageToken: undefined,
        ratingDistribution: {
          5: 0,
          4: 0,
          3: 0,
          2: 0,
          1: 0
        }
      };
    }

    return {
      comments: data.comments,
      totalCount: data.totalCount || data.comments.length,
      nextPageToken: data.nextPageToken,
      ratingDistribution: data.ratingDistribution || {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0
      }
    };
  } catch (error) {
    console.error('Erro na API de comentários:', error);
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
      message: 'Erro inesperado ao buscar comentários',
      status: 500,
    } as ApiError;
  }
}
