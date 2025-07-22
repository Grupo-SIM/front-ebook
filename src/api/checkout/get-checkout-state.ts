export interface CheckoutItemDTO {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookPrice: number;
  bookOriginalPrice: number | null;
  bookCover: string;
  quantity: number;
  totalPrice: number;
  selected: boolean;
}

export interface CheckoutStateDTO {
  items: CheckoutItemDTO[];
  selectedItem: CheckoutItemDTO | null;
  step: 'selection' | 'payment' | 'confirmation';
}

export interface ApiError {
  message: string;
  status: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getCheckoutState(): Promise<CheckoutStateDTO> {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw {
        message: 'Token de autenticação não encontrado',
        status: 401,
      } as ApiError;
    }

    const response = await fetch(`${API_BASE_URL}/checkout/state`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let errorMessage = 'Erro ao buscar estado do checkout';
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
    console.error('Erro na API de checkout:', error);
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
      message: 'Erro inesperado ao buscar checkout',
      status: 500,
    } as ApiError;
  }
}
