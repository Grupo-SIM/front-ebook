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
      publishedDate: bookData.publishedDate,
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

export async function downloadBook(bookId: number): Promise<Blob> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token de autenticação não encontrado');
    }
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/books/${bookId}/download`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': '*/*',
      },
    });
    if (!response.ok) {
      throw new Error('Erro ao baixar o arquivo do livro');
    }
    return await response.blob();
  } catch (error) {
    console.error('Erro ao baixar o livro:', error);
    throw error;
  }
}
