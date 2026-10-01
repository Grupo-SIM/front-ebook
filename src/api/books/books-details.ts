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

export type DownloadProgressCallback = (progress: number) => void;

export async function downloadBook(bookId: number, onProgress?: DownloadProgressCallback): Promise<Blob> {
  return (await downloadBookFile(bookId, onProgress)).blob;
}

/** Baixa o PDF e devolve também o nome do arquivo enviado (sem extensão), quando disponível. */
export async function downloadBookFile(
  bookId: number,
  onProgress?: DownloadProgressCallback
): Promise<{ blob: Blob; fileName: string | null }> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token de autenticação não encontrado');
    }
    
    const response = await fetch(`/api/books/${bookId}/download`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/pdf',
      },
    });
    
    if (!response.ok) {
      let errorMessage = 'Erro ao baixar o arquivo do livro';
      
      if (response.status === 401) {
        errorMessage = 'Sessão expirada. Faça login novamente.';
      } else if (response.status === 403) {
        errorMessage = 'Você não tem permissão para baixar este livro.';
      } else if (response.status === 404) {
        errorMessage = 'Arquivo do livro não encontrado. Verifique se a API está configurada corretamente.';
      } else if (response.status === 500) {
        errorMessage = 'Erro interno do servidor. Tente novamente mais tarde.';
      } else {
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = `Erro HTTP ${response.status}: ${response.statusText}`;
        }
      }
      
      throw new Error(errorMessage);
    }
    
    let blob: Blob;
    const totalBytes = Number(response.headers.get('content-length')) || 0;

    if (response.body) {
      const reader = response.body.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      let receivedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(Uint8Array.from(value));
          receivedBytes += value.byteLength;
          if (totalBytes > 0) {
            onProgress?.(Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
          } else {
            onProgress?.(Math.min(95, Math.max(5, Math.round(receivedBytes / 1024 / 1024) * 5)));
          }
        }
      }

      blob = new Blob(chunks, { type: response.headers.get('content-type') || 'application/pdf' });
    } else {
      blob = await response.blob();
    }

    onProgress?.(100);
    
    if (!blob || blob.size === 0) {
      throw new Error('Arquivo recebido está vazio ou corrompido');
    }
    
    // Validação específica para PDFs
    if (blob.type === 'application/pdf' || blob.type === '') {
      // Verificar se o arquivo começa com a assinatura PDF válida
      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // PDF deve começar com "%PDF-"
      const pdfSignature = [0x25, 0x50, 0x44, 0x46, 0x2D]; // %PDF-
      const isValidPdf = pdfSignature.every((byte, index) => uint8Array[index] === byte);
      
      if (!isValidPdf) {
        throw new Error('Arquivo PDF inválido ou corrompido');
      }
      
    }
    
    const rawName = response.headers.get('x-file-name');
    return { blob, fileName: rawName ? decodeURIComponent(rawName) : null };

  } catch (error) {
    console.error('Erro ao baixar o livro:', error);
    
    if (error instanceof Error) {
      throw error;
    } else if (typeof error === 'string') {
      throw new Error(error);
    } else {
      throw new Error('Erro inesperado ao baixar o livro');
    }
  }
}
