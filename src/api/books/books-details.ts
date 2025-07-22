import { BookDetail } from '@/types/book/book-detail.types';

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getBookDetail(bookId: string): Promise<BookDetail> {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar detalhes do livro';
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

    const bookData = await response.json();

    const mappedBook: BookDetail = {
      ...bookData,
      reviews: bookData.reviewCount,
      isFree: bookData.isFree || bookData.price === 0,
    }
    return mappedBook;
  } catch (error) {
    console.error('Erro na API de detalhes do livro:', error);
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
      message: 'Erro inesperado ao buscar detalhes do livro',
      status: 500,
    } as ApiError;
  }
}
