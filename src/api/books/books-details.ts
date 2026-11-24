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

async function getDownloadErrorMessage(response: Response): Promise<string> {
  if (response.status === 401) return 'Sessão expirada. Faça login novamente.';
  if (response.status === 403) return 'Você não tem permissão para baixar este livro.';
  if (response.status === 404) return 'Arquivo do livro não encontrado. Verifique se a API está configurada corretamente.';
  if (response.status === 500) return 'Erro interno do servidor. Tente novamente mais tarde.';
  try {
    const errorData = await response.json();
    return errorData.message || 'Erro ao baixar o arquivo do livro';
  } catch {
    return `Erro HTTP ${response.status}: ${response.statusText}`;
  }
}

async function readBodyWithProgress(response: Response, onProgress?: DownloadProgressCallback): Promise<Blob> {
  const contentType = response.headers.get('content-type') || 'application/pdf';
  if (!response.body) return response.blob();

  const totalBytes = Number(response.headers.get('content-length')) || 0;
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

  return new Blob(chunks, { type: contentType });
}

export interface BookExtraFile {
  id: number;
  name: string;
}

/** Arquivos adicionais do ebook (só para quem comprou ou ebook gratuito). */
export async function getBookExtraFiles(bookId: number): Promise<BookExtraFile[]> {
  const token = localStorage.getItem('token');
  if (!token) return [];

  const response = await fetch(`${API_BASE_URL}/books/${bookId}/files`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await getDownloadErrorMessage(response));
  return (await response.json()) as BookExtraFile[];
}

function saveBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Baixa o arquivo principal e todos os arquivos adicionais do ebook, um após o outro.
 * O progresso (0-100) considera o conjunto inteiro.
 */
export async function downloadAllBookFiles(
  bookId: number,
  fallbackName: string,
  onProgress?: DownloadProgressCallback
): Promise<void> {
  const extras = await getBookExtraFiles(bookId).catch((error) => {
    console.warn('Não foi possível listar os arquivos adicionais:', error);
    return [] as BookExtraFile[];
  });
  const total = extras.length + 1;
  const stepProgress = (index: number): DownloadProgressCallback => (progress) =>
    onProgress?.(Math.round(((index + progress / 100) / total) * 100));

  const main = await downloadBookFile(bookId, stepProgress(0));
  saveBlob(main.blob, main.fileName || fallbackName);

  for (const [index, extra] of extras.entries()) {
    const file = await downloadBookFile(bookId, stepProgress(index + 1), extra.id);
    saveBlob(file.blob, file.fileName || `${fallbackName} - ${extra.name}`);
  }
}

export async function downloadBook(bookId: number, onProgress?: DownloadProgressCallback): Promise<Blob> {
  return (await downloadBookFile(bookId, onProgress)).blob;
}

/** Baixa o PDF e devolve também o nome do arquivo enviado (sem extensão), quando disponível. */
export async function downloadBookFile(
  bookId: number,
  onProgress?: DownloadProgressCallback,
  fileId?: number
): Promise<{ blob: Blob; fileName: string | null }> {
  try {
    const fileQuery = fileId !== undefined ? `fileId=${fileId}` : '';
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token de autenticação não encontrado');
    }
    
    const authHeaders = { 'Authorization': `Bearer ${token}` };

    // 1) Autoriza e obtém a URL do arquivo (resposta pequena e rápida)
    const authResponse = await fetch(`/api/books/${bookId}/download?mode=url${fileQuery ? `&${fileQuery}` : ''}`, {
      method: 'GET',
      headers: { ...authHeaders, 'Accept': 'application/json' },
    });

    if (!authResponse.ok) {
      throw new Error(await getDownloadErrorMessage(authResponse));
    }

    const { url: directUrl, fileName } = (await authResponse.json()) as { url?: string; fileName?: string | null };

    // 2) Baixa direto do Storj; se falhar (rede/CORS), usa o proxy do Next como fallback
    let blob: Blob | null = null;
    if (directUrl) {
      try {
        const directResponse = await fetch(directUrl, { headers: { 'Accept': 'application/pdf' } });
        if (directResponse.ok) blob = await readBodyWithProgress(directResponse, onProgress);
      } catch (directError) {
        console.warn('Download direto falhou, usando proxy:', directError);
      }
    }

    if (!blob) {
      const response = await fetch(`/api/books/${bookId}/download${fileQuery ? `?${fileQuery}` : ''}`, {
        method: 'GET',
        headers: { ...authHeaders, 'Accept': 'application/pdf' },
      });
      if (!response.ok) {
        throw new Error(await getDownloadErrorMessage(response));
      }
      blob = await readBodyWithProgress(response, onProgress);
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
    
    return { blob, fileName: fileName ?? null };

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
